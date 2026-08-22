"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";

type AspectRatio = "1:1" | "16:9" | "9:16" | "4:3";

type Generation = {
  id: string;
  prompt: string;
  image_url: string;
  provider: string;
  model: string;
  aspect_ratio: AspectRatio;
  created_at: string;
};

const ASPECT_RATIOS: { value: AspectRatio; label: string }[] = [
  { value: "1:1", label: "Square · 1:1" },
  { value: "16:9", label: "Wide · 16:9" },
  { value: "9:16", label: "Tall · 9:16" },
  { value: "4:3", label: "Classic · 4:3" },
];

const PROMPT_CHIPS = [
  "An ancient Japanese temple floating above the clouds at sunset",
  "A futuristic Mumbai skyline in cinematic cyberpunk style",
  "A luxury fashion campaign photographed on Mars",
];

const LOADING_STAGES = ["Imagining…", "Composing…", "Rendering…", "Almost there…"];

const ASPECT_CLASS: Record<AspectRatio, string> = {
  "1:1": "aspect-square",
  "16:9": "aspect-video",
  "9:16": "aspect-[9/16]",
  "4:3": "aspect-[4/3]",
};

export default function StudioClient() {
  const [prompt, setPrompt] = useState("");
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("1:1");
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [loadingStage, setLoadingStage] = useState(0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [currentImage, setCurrentImage] = useState<Generation | null>(null);
  const [history, setHistory] = useState<Generation[]>([]);
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    fetchHistory();
  }, []);

  useEffect(() => {
    if (status !== "loading") return;
    const interval = setInterval(() => {
      setLoadingStage((s) => Math.min(s + 1, LOADING_STAGES.length - 1));
    }, 2200);
    return () => clearInterval(interval);
  }, [status]);

  async function fetchHistory() {
    try {
      const res = await fetch("/api/generations");
      const data = await res.json();
      if (data.success) setHistory(data.generations);
    } catch {
      // History is non-critical — fail silently, studio still works.
    }
  }

  async function handleGenerate() {
    if (!prompt.trim() || status === "loading") return;

    setStatus("loading");
    setLoadingStage(0);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, aspectRatio }),
      });
      const data = await res.json();

      if (!data.success) {
        setStatus("error");
        setErrorMessage(data.error ?? "Something went wrong. Please try again.");
        return;
      }

      setCurrentImage(data.image);
      setStatus("idle");
      fetchHistory();
    } catch {
      setStatus("error");
      setErrorMessage("Couldn't reach the server. Check your connection and try again.");
    }
  }

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 pb-24 lg:flex-row">
      {/* Controls */}
      <aside className="flex w-full flex-col gap-6 lg:w-80 lg:flex-shrink-0">
        <div>
          <label className="mb-2 block font-mono text-xs uppercase tracking-widest text-stone">
            Prompt
          </label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe anything you can imagine..."
            rows={5}
            maxLength={800}
            className="w-full resize-none rounded-md border border-line bg-panel px-4 py-3 text-sm text-paper outline-none transition focus:border-brass/50"
          />
          <div className="mt-2 flex flex-wrap gap-2">
            {PROMPT_CHIPS.map((chip) => (
              <button
                key={chip}
                onClick={() => setPrompt(chip)}
                className="rounded-full border border-line px-3 py-1 text-left text-[11px] text-stone transition hover:border-brass/40 hover:text-paper"
              >
                {chip.length > 34 ? `${chip.slice(0, 34)}…` : chip}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-2 block font-mono text-xs uppercase tracking-widest text-stone">
            Aspect Ratio
          </label>
          <div className="grid grid-cols-2 gap-2">
            {ASPECT_RATIOS.map((ratio) => (
              <button
                key={ratio.value}
                onClick={() => setAspectRatio(ratio.value)}
                className={`rounded-md border px-3 py-2 text-xs transition ${
                  aspectRatio === ratio.value
                    ? "border-brass/60 bg-brass/10 text-brass"
                    : "border-line text-stone hover:border-brass/30 hover:text-paper"
                }`}
              >
                {ratio.label}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleGenerate}
          disabled={!prompt.trim() || status === "loading"}
          className="rounded-full bg-brass py-3 font-mono text-xs uppercase tracking-widest text-ink transition hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40"
        >
          {status === "loading" ? "Generating…" : "Generate"}
        </button>

        {errorMessage && (
          <p role="alert" className="text-sm text-rust">
            {errorMessage}
          </p>
        )}
      </aside>

      {/* Canvas */}
      <section className="flex min-h-[60vh] flex-1 items-center justify-center rounded-lg border border-line bg-panel/40 p-6">
        <AnimatePresence mode="wait">
          {status === "loading" ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-6"
            >
              <div className="relative h-24 w-24">
                <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-brass" />
                <div
                  className="absolute inset-3 animate-spin rounded-full border-2 border-transparent border-t-brass/50"
                  style={{ animationDirection: "reverse", animationDuration: "1.8s" }}
                />
              </div>
              <p className="font-mono text-xs uppercase tracking-widest text-stone">
                {LOADING_STAGES[loadingStage]}
              </p>
            </motion.div>
          ) : currentImage ? (
            <motion.div
              key={currentImage.id}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-2xl"
            >
              <button
                onClick={() => setFullscreen(true)}
                className={`relative w-full overflow-hidden rounded-md border border-line ${ASPECT_CLASS[currentImage.aspect_ratio]}`}
              >
                <Image
                  src={currentImage.image_url}
                  alt={currentImage.prompt}
                  fill
                  unoptimized
                  className="object-cover transition hover:scale-[1.02]"
                />
              </button>
              <div className="mt-4 flex items-center justify-between gap-4">
                <p className="text-sm text-stone">{currentImage.prompt}</p>
                <div className="flex flex-shrink-0 gap-2">
                  <a
                    href={currentImage.image_url}
                    download
                    className="rounded-full border border-line px-4 py-1.5 font-mono text-[11px] uppercase tracking-widest text-stone transition hover:border-brass/40 hover:text-paper"
                  >
                    Download
                  </a>
                  <button
                    onClick={handleGenerate}
                    className="rounded-full border border-line px-4 py-1.5 font-mono text-[11px] uppercase tracking-widest text-stone transition hover:border-brass/40 hover:text-paper"
                  >
                    Regenerate
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center"
            >
              <div className="mx-auto mb-4 h-16 w-16 rounded-full border border-dashed border-line" />
              <p className="font-mono text-xs uppercase tracking-widest text-stone">
                Nothing developed yet
              </p>
              <p className="mt-1 text-sm text-stone/70">
                Write a prompt on the left to begin.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Fullscreen preview */}
      <AnimatePresence>
        {fullscreen && currentImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setFullscreen(false)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-ink/95 p-6"
          >
            <div className="relative max-h-full max-w-4xl">
              <Image
                src={currentImage.image_url}
                alt={currentImage.prompt}
                width={1200}
                height={1200}
                unoptimized
                className="max-h-[85vh] w-auto rounded-md object-contain"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* History rail — mobile */}
      {history.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-30 border-t border-line bg-ink/90 backdrop-blur-md lg:hidden">
          <HistoryRail history={history} onSelect={setCurrentImage} />
        </div>
      )}

      {/* History panel — desktop */}
      {history.length > 0 && (
        <aside className="hidden w-56 flex-shrink-0 lg:block">
          <p className="mb-3 font-mono text-xs uppercase tracking-widest text-stone">
            History
          </p>
          <div className="grid grid-cols-2 gap-2">
            {history.map((g) => (
              <button
                key={g.id}
                onClick={() => setCurrentImage(g)}
                className="relative aspect-square overflow-hidden rounded border border-line transition hover:border-brass/40"
              >
                <Image src={g.image_url} alt={g.prompt} fill unoptimized className="object-cover" />
              </button>
            ))}
          </div>
        </aside>
      )}
    </div>
  );
}

function HistoryRail({
  history,
  onSelect,
}: {
  history: Generation[];
  onSelect: (g: Generation) => void;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto px-4 py-3">
      {history.map((g) => (
        <button
          key={g.id}
          onClick={() => onSelect(g)}
          className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded border border-line"
        >
          <Image src={g.image_url} alt={g.prompt} fill unoptimized className="object-cover" />
        </button>
      ))}
    </div>
  );
}
