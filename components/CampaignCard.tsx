// components/CampaignCard.tsx
'use client'; // This must be a Client Component to manage user input

import { useState } from 'react';
import DonateButton from './DonateButton'; // Make sure the path is correct

// Define a type for the campaign prop for better code quality
type Campaign = {
  id: number;
  title: string;
  story: string;
  current_amount: number;
  goal_amount: number;
};

export default function CampaignCard({ campaign }: { campaign: Campaign }) {
  // Use state to manage the donation amount entered by the user
  const [amount, setAmount] = useState(100); // Default amount is 100

  return (
    <div className="border rounded-lg p-6 flex flex-col h-full">
      <h2 className="text-2xl font-bold mb-2">{campaign.title}</h2>
      <p className="flex-grow mb-4 text-foreground/80">{campaign.story}</p>
      
      <div className="mb-4">
        <span className="font-semibold text-lg">
          ₹{campaign.current_amount}
        </span>
        <span className="text-sm text-foreground/60">
          {" "}raised of ₹{campaign.goal_amount}
        </span>
      </div>

      {/* This is the new interactive donation section */}
      <div className="mt-auto pt-4 border-t flex items-center gap-4">
        <span className="font-bold">₹</span>
        <input 
          type="number"
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          className="w-full px-3 py-2 border rounded-md"
          placeholder="100"
        />
        <DonateButton campaignId={campaign.id} amount={amount} />
      </div>
    </div>
  );
}