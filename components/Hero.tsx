"use client";

import { useEffect, useRef, useState } from "react";
import { motion, MotionValue, useMotionValue, useSpring, useTransform } from "framer-motion";
import Link from "next/link";

const PRINTS = [
  { label: "f/1.4 · 24mm", from: "#3B2A1E", to: "#0A0908", top: "8%", left: "6%", size: 190, depth: 18 },
  { label: "f/2.8 · 50mm", from: "#4A3B22", to: "#15130F", top: "58%", left: "10%", size: 150, depth: 34 },
  { label: "f/4 · 85mm", from: "#2E241C", to: "#0A0908", top: "14%", left: "80%", size: 170, depth: 26 },
  { label: "f/1.8 · 35mm", from: "#5A4526", to: "#15130F", top: "62%", left: "78%", size: 210, depth: 12 },
];

function PrintPanel({
  print,
  index,
  springX,
  springY,
  reducedMotion,
}: {
  print: (typeof PRINTS)[number];
  index: number;
  springX: MotionValue<number>;
  springY: MotionValue<number>;
  reducedMotion: boolean;
}) {
  const x = useTransform(springX, (v) => (reducedMotion ? 0 : v * -print.depth));
  const y = useTransform(springY, (v) => (reducedMotion ? 0 : v * -print.depth));

  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute hidden rounded-sm border border-line shadow-glow md:block"
      style={{
        top: print.top,
        left: print.left,
        width: print.size,
        height: print.size * 1.25,
        background: `linear-gradient(160deg, ${print.from}, ${print.to})`,
        x,
        y,
      }}
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.3 + index * 0.15, duration: 1, ease: [0.16, 1, 0.3, 1] }}
    >
      <div className="flex h-full flex-col justify-end p-3">
        <span className="font-mono text-[10px] uppercase tracking-widest text-brass/70">
          {print.label}
        </span>
      </div>
    </motion.div>
  );
}

export default function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const springX = useSpring(mx, { stiffness: 60, damping: 20 });
  const springY = useSpring(my, { stiffness: 60, damping: 20 });

  const ringX = useTransform(springX, (v) => v * 40);
  const ringY = useTransform(springY, (v) => v * 40);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const handler = () => setReducedMotion(mq.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (reducedMotion || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mx.set(x);
    my.set(y);
  }

  return (
    <section
      ref={containerRef}
      onPointerMove={handlePointerMove}
      className="relative flex min-h-screen items-center justify-center overflow-hidden"
    >
      {/* Ambient aperture ring that follows the cursor */}
      {!reducedMotion && (
        <motion.div
          aria-hidden
          style={{ x: ringX, y: ringY }}
          className="pointer-events-none absolute h-[520px] w-[520px] rounded-full border border-brass/20"
        >
          <div className="absolute inset-6 rounded-full border border-brass/10" />
          <div className="absolute inset-14 rounded-full border border-brass/[0.06]" />
        </motion.div>
      )}

      {/* Floating darkroom print panels */}
      {PRINTS.map((print, i) => (
        <PrintPanel
          key={print.label}
          print={print}
          index={i}
          springX={springX}
          springY={springY}
          reducedMotion={reducedMotion}
        />
      ))}

      {/* Core copy */}
      <div className="relative z-10 mx-auto max-w-4xl px-6 text-center">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="mb-6 font-mono text-xs uppercase tracking-[0.3em] text-brass"
        >
          Romaya Studio · Est. Frame No. 001
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.1 }}
          className="text-balance font-display text-6xl font-light leading-[1.05] text-paper sm:text-7xl md:text-8xl"
        >
          Imagine.
          <br />
          <span className="italic text-brass">Generate.</span>
          <br />
          Transform.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="mx-auto mt-8 max-w-lg text-balance text-base text-stone"
        >
          A darkroom for ideas that don&apos;t exist yet. Describe an image, and
          watch it develop in front of you.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.45 }}
          className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
        >
          <Link
            href="/signup"
            className="rounded-full bg-brass px-8 py-3 font-mono text-xs uppercase tracking-widest text-ink transition hover:bg-paper"
          >
            Create with Romaya
          </Link>
          <Link
            href="#gallery"
            className="rounded-full border border-line px-8 py-3 font-mono text-xs uppercase tracking-widest text-stone transition hover:border-brass/40 hover:text-paper"
          >
            Explore
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
