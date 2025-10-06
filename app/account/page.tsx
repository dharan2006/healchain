// app/account/page.tsx

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import UpdateProfileForm from "@/components/UpdateProfileForm"; // Import our new component

export default async function AccountPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    redirect('/login');
  }

  // Fetch the user's current profile data to pass to the form
  const { data: profile } = await supabase
    .from('profiles')
    .select('username, full_name')
    .eq('id', user.id)
    .single();

  return (
    <div className="flex flex-col items-center w-full">
      <nav className="w-full flex justify-center border-b h-16">
        <div className="w-full max-w-5xl flex justify-between items-center p-3">
          <Link href="/protected" className="font-semibold hover:underline">
            &larr; Back to Dashboard
          </Link>
        </div>
      </nav>
      <div className="p-8 w-full flex flex-col items-center">
        <h1 className="text-4xl font-bold mb-8">Your Account</h1>
        
        {/* Render the new form component, passing the user data to it */}
        <UpdateProfileForm email={user.email!} profile={profile} />

      </div>
    </div>
  );
}