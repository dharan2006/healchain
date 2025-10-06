// components/UpdateProfileForm.tsx
'use client'; // This directive makes it a Client Component

import { updateUserProfile } from "@/app/actions";
import { useState } from "react";

// Define a type for the profile data we'll receive
type Profile = {
  username: string | null;
  full_name: string | null;
};

export default function UpdateProfileForm({ email, profile }: { email: string, profile: Profile | null }) {
  // State to manage success or error messages from the server action
  const [message, setMessage] = useState<string | null>(null);

  // This function will run on the client before calling the server action
  const handleSubmit = async (formData: FormData) => {
    const result = await updateUserProfile(formData);
    if (result.error) {
      setMessage(`Error: ${result.error}`);
    } else {
      setMessage(result.success);
    }
  };

  return (
    <div className="w-full max-w-md p-8 bg-background border rounded-lg">
      <h2 className="text-xl font-semibold mb-2">Email</h2>
      <p className="text-foreground/80 mb-6">{email}</p>

      {/* The form now calls our client-side handleSubmit function */}
      <form action={handleSubmit} className="flex flex-col gap-4 border-t pt-6">
        <label htmlFor="full_name" className="font-semibold">Full Name</label>
        <input
          type="text"
          id="full_name"
          name="full_name"
          defaultValue={profile?.full_name || ''}
          className="px-4 py-2 border rounded-md"
          placeholder="e.g., John Doe"
        />
        
        <label htmlFor="username" className="font-semibold">Public Username</label>
        <input
          type="text"
          id="username"
          name="username"
          defaultValue={profile?.username || ''}
          required
          pattern="^[a-z0-9_]{3,15}$"
          title="Must be 3-15 lowercase letters, numbers, or underscores."
          className="px-4 py-2 border rounded-md"
          placeholder="e.g., cool_donor_99"
        />
        <p className="text-sm text-foreground/60 -mt-2">
          This is shown on leaderboards. Cannot be changed easily.
        </p>
        
        <button type="submit" className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
          Update Profile
        </button>

        {/* Display the success or error message here */}
        {message && <p className="mt-4 text-center">{message}</p>}
      </form>
    </div>
  );
}