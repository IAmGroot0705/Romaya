"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import AuthShell from "@/components/AuthShell";

export default function SignupPage() {
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: `${window.location.origin}/studio` },
    });
    setLoading(false);

    if (error) {
      setError(
        error.message.includes("already registered")
          ? "An account with this email already exists."
          : "Couldn't create your account. Please try again."
      );
      return;
    }

    setSubmitted(true);
  }

  if (submitted) {
    return (
      <AuthShell
        eyebrow="Frame No. 002"
        title="Check your inbox"
        subtitle="We've sent a confirmation link to finish setting up your account."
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
      eyebrow="Frame No. 002"
      title="Create your account"
      subtitle="Start developing ideas in the studio."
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

        <div>
          <label htmlFor="password" className="mb-2 block font-mono text-xs uppercase tracking-widest text-stone">
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-md border border-line bg-panel px-4 py-3 text-paper outline-none transition focus:border-brass/50"
            placeholder="At least 8 characters"
          />
        </div>

        {error && <p className="text-sm text-rust">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-brass py-3 font-mono text-xs uppercase tracking-widest text-ink transition hover:bg-paper disabled:opacity-50"
        >
          {loading ? "Creating account…" : "Create Account"}
        </button>
      </form>

      <p className="mt-8 text-center text-sm text-stone">
        Already have an account?{" "}
        <Link href="/login" className="text-brass transition hover:text-paper">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
