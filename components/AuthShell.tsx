import Link from "next/link";

export default function AuthShell({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-ink px-6 py-24">
      <div
        aria-hidden
        className="pointer-events-none absolute h-[600px] w-[600px] rounded-full border border-brass/10"
        style={{ top: "-10%", left: "50%", transform: "translateX(-50%)" }}
      >
        <div className="absolute inset-10 rounded-full border border-brass/[0.06]" />
      </div>

      <div className="relative z-10 w-full max-w-md">
        <Link
          href="/"
          className="mb-10 inline-block font-display text-lg tracking-wide text-paper"
        >
          ROMAYA <span className="text-brass">AI</span>
        </Link>

        <div className="rounded-lg border border-line bg-panel/60 p-8 backdrop-blur-sm">
          <p className="mb-2 font-mono text-xs uppercase tracking-[0.3em] text-brass">
            {eyebrow}
          </p>
          <h1 className="mb-2 font-display text-3xl font-light text-paper">{title}</h1>
          <p className="mb-8 text-sm text-stone">{subtitle}</p>

          {children}
        </div>
      </div>
    </main>
  );
}
