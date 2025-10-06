// app/page.tsx

// --- We will keep some of the original imports ---
import { AuthButton } from "@/components/auth-button";
import { DeployButton } from "@/components/deploy-button";
import { ThemeSwitcher } from "@/components/theme-switcher";
import Link from "next/link";

// --- ADDED THIS LINE ---
import DonateButton from "@/components/DonateButton";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center">
      <div className="flex-1 w-full flex flex-col gap-20 items-center">
        <nav className="w-full flex justify-center border-b border-b-foreground/10 h-16">
          <div className="w-full max-w-5xl flex justify-between items-center p-3 px-5 text-sm">
            <div className="flex gap-5 items-center font-semibold">
              {/* --- MODIFIED THIS LINE --- */}
              <Link href={"/"}>HealChain</Link>
              <div className="flex items-center gap-2">
                <DeployButton />
              </div>
            </div>
            <AuthButton />
          </div>
        </nav>

        {/* --- MODIFIED THIS ENTIRE SECTION --- */}
        <div className="flex-1 flex flex-col gap-10 max-w-5xl p-5 items-center">
          <header className="text-center">
            <h1 className="text-4xl font-bold mb-4">Support a Life, One Donation at a Time</h1>
            <p className="text-lg text-foreground/80">
              Welcome to HealChain, a transparent and trustworthy platform for medical crowdfunding.
            </p>
          </header>

          <section className="bg-background border rounded-lg p-8 w-full max-w-md">
            <h2 className="font-medium text-xl mb-4 text-center">Test a Donation</h2>
            <p className="text-center mb-6 text-foreground/60">
              This is a sample campaign donation. Click the button below to test the payment flow.
            </p>
            <div className="flex justify-center">
              {/* We use your new DonateButton component here! */}
              {/* campaignId={1} and amount={100} are examples. */}
              {/* Make sure a campaign with ID 1 exists in your database for this to link correctly. */}
              <DonateButton campaignId={1} amount={100} />
            </div>
          </section>
        </div>
        {/* --- END OF MODIFIED SECTION --- */}

        <footer className="w-full flex items-center justify-center border-t mx-auto text-center text-xs gap-8 py-16">
          <p>
            Powered by{" "}
            <a
              href="https://supabase.com/?utm_source=create-next-app&utm_medium=template&utm_term=nextjs"
              target="_blank"
              className="font-bold hover:underline"
              rel="noreferrer"
            >
              Supabase
            </a>
          </p>
          <ThemeSwitcher />
        </footer>
      </div>
    </main>
  );
}