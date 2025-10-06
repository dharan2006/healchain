// components/AdminDashboard.tsx
'use client';

import { createAdminUser } from "@/app/actions";
import { useRef, useState } from "react";

// Define TypeScript types for the data we're receiving
type Profile = {
  id: string;
  full_name: string | null;
  user_type: string;
  created_at: string;
};

type Donation = {
  id: number;
  donor_profile_id: string;
  campaign_id: number;
  amount: number;
  razorpay_payment_id: string;
  created_at: string;
};

// The component now accepts the fetched data as props
export function AdminDashboard({ initialProfiles, initialDonations }: { initialProfiles: Profile[], initialDonations: Donation[] }) {
  const [message, setMessage] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const handleCreateAdmin = async (formData: FormData) => {
    const result = await createAdminUser(formData);
    if (result.error) {
      setMessage(`Error: ${result.error}`);
    } else {
      setMessage(result.success || 'Action completed.');
      formRef.current?.reset();
    }
  };

  return (
    <div className="w-full max-w-6xl p-4 sm:p-6 md:p-8 bg-background rounded-lg">
      <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

      {/* User Management Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 border-b pb-2">User Management</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-gray-100 dark:bg-gray-800">
              <tr>
                <th className="p-3">User ID</th>
                <th className="p-3">Full Name</th>
                <th className="p-3">Role</th>
              </tr>
            </thead>
            <tbody>
              {initialProfiles.map((profile) => (
                <tr key={profile.id} className="border-b">
                  <td className="p-3 font-mono text-xs">{profile.id}</td>
                  <td className="p-3">{profile.full_name || 'N/A'}</td>
                  <td className="p-3">
                    <span className={`px-2 py-1 text-xs rounded-full ${
                      profile.user_type === 'admin' ? 'bg-red-200 text-red-800' :
                      profile.user_type === 'hospital' ? 'bg-blue-200 text-blue-800' :
                      'bg-green-200 text-green-800'
                    }`}>
                      {profile.user_type}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Transaction Details Section */}
      <div className="mb-8">
        <h2 className="text-2xl font-semibold mb-4 border-b pb-2">Transaction Details</h2>
        <div className="overflow-x-auto">
           <table className="min-w-full text-left text-sm">
            <thead className="bg-gray-100 dark:bg-gray-800">
              <tr>
                <th className="p-3">Transaction ID</th>
                <th className="p-3">Amount</th>
                <th className="p-3">Razorpay ID</th>
                <th className="p-3">Donor ID</th>
              </tr>
            </thead>
            <tbody>
              {initialDonations.map((donation) => (
                <tr key={donation.id} className="border-b">
                  <td className="p-3 font-bold">{donation.id}</td>
                  <td className="p-3">₹{donation.amount}</td>
                  <td className="p-3 font-mono text-xs">{donation.razorpay_payment_id}</td>
                  <td className="p-3 font-mono text-xs">{donation.donor_profile_id}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Admin Form */}
      <div className="border-t pt-6">
        <h2 className="text-xl font-semibold">Create a New Admin User</h2>
        <form ref={formRef} action={handleCreateAdmin} className="flex flex-col gap-4 mt-4 max-w-md">
          <input type="email" name="email" placeholder="New Admin Email" required className="px-4 py-2 border rounded-md" />
          <input type="password" name="password" placeholder="Temporary Password" required className="px-4 py-2 border rounded-md" />
          <button type="submit" className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700">
            Create Admin
          </button>
        </form>
        {message && <p className="mt-4">{message}</p>}
      </div>
    </div>
  );
}