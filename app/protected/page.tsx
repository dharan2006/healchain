// app/protected/page.tsx

import { AuthButton } from "@/components/auth-button";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

import { AdminDashboard } from "@/components/AdminDashboard";
import { DonorDashboard } from "@/components/DonorDashboard";
import { HospitalDashboard } from "@/components/HospitalDashboard";

export default async function ProtectedPage() {
  const supabase = await createClient();

  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("user_type, full_name") // Fetch full_name as well
    .eq("id", user.id)
    .single();

  const renderDashboard = async () => {
    if (!profile) {
      return <div>Loading user profile...</div>;
    }

    switch (profile.user_type) {
      case "admin":
        // --- NEW CODE FOR ADMINS ---
        // If the user is an admin, fetch all profiles and all donations.
        // This works because of the RLS policies we created.
        const { data: profilesData } = await supabase.from("profiles").select("*");
        const { data: donationsData } = await supabase.from("donations").select("*");
        
        // Pass the fetched data as props to the AdminDashboard
        return <AdminDashboard initialProfiles={profilesData || []} initialDonations={donationsData || []} />;
        // --- END OF NEW CODE ---

      case "hospital":
        return <HospitalDashboard />;
      case "donor":
        return <DonorDashboard />;
      default:
        return <p>Error: Unknown user role.</p>;
    }
  };

  return (
    <div className="flex-1 w-full flex flex-col items-center">
      <nav className="w-full flex justify-center border-b h-16">
        <div className="w-full max-w-5xl flex justify-between items-center p-3">
          <div className="font-semibold">
            HealChain Dashboard
          </div>
          <AuthButton />
        </div>
      </nav>

      <main className="flex-1 w-full flex flex-col items-center justify-center p-6">
        {await renderDashboard()}
      </main>
    </div>
  );
}