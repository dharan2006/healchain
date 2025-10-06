// app/campaigns/page.tsx

import { createClient } from "@/lib/supabase/server";
import CampaignCard from "@/components/CampaignCard"; // Import our new component

export default async function CampaignsPage() {
  const supabase = await createClient();

  const { data: campaigns, error } = await supabase
    .from("campaigns")
    .select("*")
    .eq("is_active", true);

  if (error) {
    return <p>Error fetching campaigns: {error.message}</p>;
  }

  return (
    <div className="flex flex-col items-center w-full p-8">
      <h1 className="text-4xl font-bold mb-8">Active Campaigns</h1>
      
      {campaigns.length === 0 && (
        <p>No active campaigns at the moment. Please check back later!</p>
      )}

      {/* Use the new CampaignCard component inside the map */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 w-full max-w-6xl">
        {campaigns.map((campaign) => (
          <CampaignCard key={campaign.id} campaign={campaign} />
        ))}
      </div>
    </div>
  );
}