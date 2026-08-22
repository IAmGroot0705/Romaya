"use client";

import { motion } from "framer-motion";

const FRAMES = [
  { code: "IMG_014", caption: "Ancient temple, floating above cloud", tone: "#3B2A1E" },
  { code: "IMG_027", caption: "Cyberpunk skyline, Mumbai at dusk", tone: "#2E241C" },
  { code: "IMG_033", caption: "Fashion campaign, shot on Mars", tone: "#4A3B22" },
  { code: "IMG_041", caption: "Glass forest, first light", tone: "#15130F" },
  { code: "IMG_058", caption: "Portrait, tungsten and rain", tone: "#5A4526" },
  { code: "IMG_066", caption: "Interior, brutalist and warm", tone: "#0A0908" },
];

export default function ContactSheet() {
  return (
    <section id="gallery" className="relative border-t border-line px-6 py-32">
      <div className="mx-auto max-w-6xl">
        <div className="mb-16 flex items-end justify-between gap-6">
          <div>
            <p className="mb-3 font-mono text-xs uppercase tracking-[0.3em] text-brass">
              Contact Sheet
            </p>
            <h2 className="max-w-md font-display text-4xl font-light text-paper sm:text-5xl">
              Every idea, developed.
            </h2>
          </div>
          <p className="hidden max-w-xs text-sm text-stone md:block">
            A working proof, not a promise. Six frames pulled from the studio floor —
            each one started as a single sentence.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {FRAMES.map((frame, i) => (
            <motion.figure
              key={frame.code}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.6, delay: (i % 3) * 0.08 }}
              className="group relative aspect-[4/5] overflow-hidden rounded-sm border border-line"
              style={{ background: `linear-gradient(155deg, ${frame.tone}, #0A0908)` }}
            >
              <div className="absolute inset-0 flex flex-col justify-between p-4">
                <span className="font-mono text-[10px] tracking-widest text-brass/60">
                  {frame.code}
                </span>
                <span className="translate-y-2 text-sm text-paper/0 transition duration-300 group-hover:translate-y-0 group-hover:text-paper/90">
                  {frame.caption}
                </span>
              </div>
              <div className="absolute inset-0 border border-white/0 transition group-hover:border-brass/20" />
            </motion.figure>
          ))}
        </div>
      </div>
    </section>
  );
}
