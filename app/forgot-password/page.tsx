"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import AuthShell from "@/components/AuthShell";

export default function ForgotPasswordPage() {
  const supabase = createClient();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/studio`,
    });
    setLoading(false);
    // Always show the same confirmation, regardless of whether the email
    // exists — avoids leaking which addresses have accounts.
    setSent(true);
  }

  if (sent) {
    return (
      <AuthShell
        eyebrow="Frame No. 003"
        title="Check your inbox"
        subtitle="If an account exists for that email, a reset link is on its way."
      >
        <Link
          href="/login"
          className="block w-full rounded-full border border-line py-3 text-center font-mono text-xs uppercase tracking-widest text-stone transition hover:border-brass/40 hover:text-paper"
        >
          Back to Login
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      eyebrow="Frame No. 003"
      title="Reset your password"
      subtitle="Enter your email and we'll send a link to reset it."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="email" className="mb-2 block font-mono text-xs uppercase tracking-widest text-stone">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border border-line bg-panel px-4 py-3 text-paper outline-none transition focus:border-brass/50"
            placeholder="you@example.com"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-brass py-3 font-mono text-xs uppercase tracking-widest text-ink transition hover:bg-paper disabled:opacity-50"
        >
          {loading ? "Sending…" : "Send Reset Link"}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-stone">
        Remembered it?{" "}
        <Link href="/login" className="text-brass transition hover:text-paper">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
