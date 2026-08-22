import Link from "next/link";

export default function CtaSection() {
  return (
    <section className="relative border-t border-line px-6 py-32 text-center">
      <div className="mx-auto max-w-2xl">
        <p className="mb-4 font-mono text-xs uppercase tracking-[0.3em] text-brass">
          Frame No. 072 · Ready
        </p>
        <h2 className="text-balance font-display text-4xl font-light text-paper sm:text-5xl">
          The next frame is whatever you write.
        </h2>
        <div className="mt-10">
          <Link
            href="/signup"
            className="inline-block rounded-full bg-brass px-10 py-3.5 font-mono text-xs uppercase tracking-widest text-ink transition hover:bg-paper"
          >
            Enter the Studio
          </Link>
        </div>
      </div>
    </section>
  );
}
