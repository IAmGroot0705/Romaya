import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import LogoutButton from "./LogoutButton";

export default async function Navbar() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <header className="fixed top-0 z-50 w-full border-b border-line/60 bg-ink/70 backdrop-blur-md">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link href="/" className="font-display text-lg tracking-wide text-paper">
          ROMAYA <span className="text-brass">AI</span>
        </Link>

        <div className="hidden items-center gap-8 font-mono text-xs uppercase tracking-widest text-stone md:flex">
          <Link href="/studio" className="transition hover:text-paper">
            Create
          </Link>
          <Link href="/gallery" className="transition hover:text-paper">
            {user ? "History" : "Gallery"}
          </Link>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link
                href="/studio"
                className="hidden rounded-full border border-brass/40 px-4 py-1.5 font-mono text-xs uppercase tracking-widest text-brass transition hover:bg-brass/10 sm:inline-block"
              >
                Studio
              </Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="font-mono text-xs uppercase tracking-widest text-stone transition hover:text-paper"
              >
                Login
              </Link>
              <Link
                href="/signup"
                className="rounded-full bg-brass px-4 py-1.5 font-mono text-xs uppercase tracking-widest text-ink transition hover:bg-paper"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
