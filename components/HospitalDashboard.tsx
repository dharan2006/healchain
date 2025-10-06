// components/HospitalDashboard.tsx
'use client';

// IMPORTANT: We now import the new server action
import { createCampaignWithAI } from "@/app/actions";
import { useState } from "react";

export function HospitalDashboard() {
  // State to manage the loading message while AI is working
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (formData: FormData) => {
    setIsLoading(true); // Show loading message
    const result = await createCampaignWithAI(formData);
    if (result?.error) {
      alert(result.error);
    }
    // The page will redirect on success, so we don't need to handle that here.
    setIsLoading(false); // Hide loading message if there's an error
  };

  return (
    <div className="w-full max-w-2xl p-8 bg-background border rounded-lg">
      <h1 className="text-3xl font-bold mb-4">AI Campaign Assistant</h1>
      <p className="mb-6">Upload the patient's documents and our AI will help write the campaign story.</p>
      
      {/* Show a loading message when the form is submitted */}
      {isLoading ? (
        <div className="text-center p-8">
          <p className="text-xl font-semibold animate-pulse">
            🤖 AI is processing the information and writing the campaign... Please wait.
          </p>
        </div>
      ) : (
        <form action={handleSubmit} className="flex flex-col gap-4 border-t pt-6">
          
          <label htmlFor="document" className="font-semibold">Medical Document (PDF)</label>
          <input type="file" id="document" name="document" required className="px-4 py-2 border rounded-md" accept=".pdf" />
          
          <label htmlFor="youtube_url" className="font-semibold">Patient Testimonial (YouTube Link)</label>
          <input type="url" id="youtube_url" name="youtube_url" className="px-4 py-2 border rounded-md" placeholder="https://www.youtube.com/watch?v=..." />
          
          <label htmlFor="severity" className="font-semibold">Case Severity</label>
          <select id="severity" name="severity" required className="px-4 py-2 border rounded-md bg-white">
            <option value="Critical">Critical</option>
            <option value="Urgent">Urgent</option>
            <option value="Moderate">Moderate</option>
          </select>

          <label htmlFor="goal_amount" className="font-semibold">Goal Amount (INR)</label>
          <input type="number" id="goal_amount" name="goal_amount" required className="px-4 py-2 border rounded-md" placeholder="e.g., 500000" />

          <button type="submit" className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
            Generate and Create Campaign
          </button>
        </form>
      )}
    </div>
  );
}