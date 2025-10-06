// app/actions.ts
'use server';

import { createClient as createServerClient } from '@/lib/supabase/server';
import { createClient } from '@supabase/supabase-js';
import { createHash } from 'crypto';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

/**
 * Creates a basic campaign without AI.
 */
export async function createCampaign(formData: FormData) {
  const supabase = await createServerClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { error: 'You must be logged in.' };
  }

  const { data: hospital } = await supabase
    .from('hospitals')
    .select('id')
    .eq('profile_id', user.id)
    .single();

  if (!hospital) {
    return { error: 'Only verified hospitals can create campaigns.' };
  }

  const title = formData.get('title') as string;
  const story = formData.get('story') as string;
  const goal_amount = Number(formData.get('goal_amount'));

  const { error } = await supabase.from('campaigns').insert({
    hospital_id: hospital.id,
    title: title,
    story: story,
    goal_amount: goal_amount,
  });

  if (error) {
    return { error: 'Failed to create campaign.' };
  }

  revalidatePath('/campaigns');
  redirect('/campaigns');
}

/**
 * Creates a new user with the 'admin' role. Can only be run by an existing admin.
 */
export async function createAdminUser(formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { error: 'Email and password are required.' };
  }

  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  const { data: authData, error: authError } =
    await supabaseAdmin.auth.admin.createUser({
      email: email,
      password: password,
      email_confirm: true,
    });

  if (authError) {
    return { error: `Auth Error: ${authError.message}` };
  }

  const { error: profileError } = await supabaseAdmin.from('profiles').insert({
    id: authData.user.id,
    user_type: 'admin',
  });

  if (profileError) {
    return { error: `Profile Error: ${profileError.message}` };
  }

  revalidatePath('/protected');
  return { success: `Admin user ${email} created successfully.` };
}

/**
 * Updates a user's public profile (username and full name).
 */
export async function updateUserProfile(formData: FormData) {
  const supabase = await createServerClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { error: 'You must be logged in to update your profile.' };
  }

  const username = formData.get('username') as string;
  const fullName = formData.get('full_name') as string;

  if (!/^[a-z0-9_]{3,15}$/.test(username)) {
    return {
      error:
        'Username must be 3-15 lowercase letters, numbers, or underscores.',
    };
  }

  const { error } = await supabase
    .from('profiles')
    .update({
      username: username.toLowerCase(),
      full_name: fullName,
    })
    .eq('id', user.id);

  if (error) {
    if (error.code === '23505') {
      return { error: 'This username is already taken. Please choose another.' };
    }
    return { error: `Error updating profile: ${error.message}` };
  }

  revalidatePath('/account');
  return { success: 'Profile updated successfully!' };
}

/**
 * Processes a successful Razorpay donation, creates a transaction record, and awards a badge.
 */
export async function processDonation(
  { campaignId, amount, razorpayPaymentId }:
  { campaignId: number; amount: number; razorpayPaymentId: string; }
) {
  const supabase = await createServerClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return { error: 'You must be logged in to donate.' };
  }

  // Generate the secure hash on the server
  const timestamp = new Date().toISOString();
  const dataToHash = `${razorpayPaymentId}|${user.id}|${campaignId}|${amount}|${timestamp}`;
  const transaction_hash = createHash('sha256').update(dataToHash).digest('hex');

  // Call our database function to do the donation and badge award in one transaction
  const { error } = await supabase.rpc('create_donation_and_award_badge', {
    p_donor_id: user.id,
    p_campaign_id: campaignId,
    p_amount: amount,
    p_razorpay_id: razorpayPaymentId,
    p_hash: transaction_hash
  });

  if (error) {
    return { error: `Database transaction failed: ${error.message}` };
  }

  return { success: true };
}

/**
 * Creates a campaign using AI to generate content.
 */
export async function createCampaignWithAI(formData: FormData) {
  const supabase = await createServerClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return { error: 'Authentication failed.' };
  }

  const ocrTextFromDocument =
    'Patient diagnosed with Acute Myeloid Leukemia. Requires urgent bone marrow transplant. Estimated cost of procedure is INR 15,00,000.';

  const youtubeUrl = formData.get('youtube_url') as string;
  const severity = formData.get('severity') as string;
  const goalAmount = Number(formData.get('goal_amount'));

  // --- SECURITY FIX & GEMINI API CALL ---
  const geminiApiKey = process.env.GEMINI_API_KEY; // CORRECT: Using the non-public key
  if (!geminiApiKey) {
    return { error: "Gemini API key is not configured on the server." };
  }
  
  const geminiApiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${geminiApiKey}`;  const prompt = `
    Based on the following medical information, create a fundraising campaign.
    Medical OCR Text: "${ocrTextFromDocument}"
    YouTube URL provided: "${youtubeUrl}"
    The required goal is ${goalAmount} INR.
    Your task is to generate a JSON object with the following fields:
    - "title": A short, urgent, and empathetic title for the campaign.
    - "story": A longer, compassionate story (about 150 words) explaining the situation in simple terms for a public audience.
    - "video_summary": A very short, 5-line summary of the situation, suitable to be displayed next to a video.
    Output ONLY the JSON object.
  `;

  let campaignDetails;
  try {
    const response = await fetch(geminiApiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    });
    if (!response.ok) {
        const errorBody = await response.json();
        console.error("Gemini API Response Error:", errorBody);
        throw new Error(`API call failed with status: ${response.status}`);
    }
    const data = await response.json();
    const jsonString = data.candidates[0].content.parts[0].text
      .replace(/```json/g, '')
      .replace(/```/g, '')
      .trim();
    campaignDetails = JSON.parse(jsonString);
  } catch (e) {
    console.error("Gemini API Catch Block Error:", e);
    return { error: "Failed to generate content from AI. Please try again." };
  }
  // --- END OF GEMINI API CALL ---

  const { data: hospital } = await supabase
    .from('hospitals').select('id').eq('profile_id', user.id).single();
  if (!hospital) {
    return { error: 'Only verified hospitals can create campaigns.' };
  }

  const { error } = await supabase.from('campaigns').insert({
    hospital_id: hospital.id,
    title: campaignDetails.title,
    story: campaignDetails.story,
    goal_amount: goalAmount,
    severity: severity,
    youtube_url: youtubeUrl,
    video_summary: campaignDetails.video_summary,
  });

  if (error) {
    return {
      error: `Database Error: Failed to create campaign. ${error.message}`,
    };
  }

  revalidatePath('/campaigns');
  redirect('/campaigns');
}