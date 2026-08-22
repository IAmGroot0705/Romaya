"use client";

import Image from "next/image";

type Generation = {
  id: string;
  prompt: string;
  image_url: string;
  created_at: string;
};

export default function GalleryGrid({ generations }: { generations: Generation[] }) {
  if (generations.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-line py-24 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-stone">
          No frames yet
        </p>
        <p className="mt-2 text-sm text-stone/70">
          Head to the studio and generate your first image.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
      {generations.map((g) => (
        <a
          key={g.id}
          href={g.image_url}
          download
          className="group relative aspect-square overflow-hidden rounded-sm border border-line"
        >
          <Image
            src={g.image_url}
            alt={g.prompt}
            fill
            unoptimized
            className="object-cover transition group-hover:scale-105"
          />
          <div className="absolute inset-0 flex items-end bg-gradient-to-t from-ink/80 via-transparent to-transparent p-3 opacity-0 transition group-hover:opacity-100">
            <p className="line-clamp-2 text-xs text-paper">{g.prompt}</p>
          </div>
        </a>
      ))}
    </div>
  );
}
