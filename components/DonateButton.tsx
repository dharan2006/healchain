// app/components/DonateButton.tsx

'use client'; // This component runs in the browser

import { createClient } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';
import Script from 'next/script';
import { useState } from 'react';

// A simple hashing function (for demonstration)
// In a real app, you'd do this on the server for security.
async function generateHash(dataToHash: string) {
    const encoder = new TextEncoder();
    const data = encoder.encode(dataToHash);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    return hashHex;
}

declare global {
    interface Window {
        Razorpay: any;
    }
}

export default function DonateButton({ campaignId, amount }: { campaignId: number, amount: number }) {
    const [isLoading, setIsLoading] = useState(false);
    const supabase = createClient();
    const router = useRouter();

    const handlePayment = async () => {
        setIsLoading(true);

        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
            alert('Please log in to donate.');
            setIsLoading(false);
            return;
        }

        const options = {
            key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
            amount: amount * 100, // Amount in paise
            currency: 'INR',
            name: 'HealChain Donation',
            description: `Donation for Campaign #${campaignId}`,
            handler: async function (response: any) {
                const { razorpay_payment_id } = response;
                const timestamp = new Date().toISOString();
                
                // 1. Generate the hash
                const dataToHash = `${razorpay_payment_id}|${user.id}|${campaignId}|${amount}|${timestamp}`;
                const transaction_hash = await generateHash(dataToHash);

                // 2. Save the donation to your Supabase table
                const { error } = await supabase.from('donations').insert({
                    donor_profile_id: user.id,
                    campaign_id: campaignId,
                    amount: amount,
                    razorpay_payment_id: razorpay_payment_id,
                    transaction_hash: transaction_hash,
                });

                if (error) {
                    alert('Error saving donation: ' + error.message);
                } else {
                    alert('Donation successful! Thank you for your generosity.');
                    // Optionally, redirect to a thank you page
                    router.push('/thank-you');
                }
            },
            prefill: {
                email: user.email,
            },
            theme: {
                color: '#14B8A6' // A nice teal color
            },
        };

        const rzp = new window.Razorpay(options);
        rzp.open();
        setIsLoading(false);
    };

    return (
        <>
            <Script
                id="razorpay-checkout-js"
                src="https://checkout.razorpay.com/v1/checkout.js"
            />
            <button
                onClick={handlePayment}
                disabled={isLoading}
                className="bg-teal-600 text-white font-bold py-3 px-8 rounded-lg hover:bg-teal-700 disabled:bg-gray-400"
            >
                {isLoading ? 'Processing...' : `Donate ₹${amount}`}
            </button>
        </>
    );
}