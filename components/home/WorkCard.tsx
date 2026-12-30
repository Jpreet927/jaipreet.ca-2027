"use client";

import { useEffect, useState } from "react";
import Image, { type StaticImageData } from "next/image";

const DEFAULT_DURATION_MS = 500;
const MAX_DURATION_MS = 1000;

type WorkImage = {
  src: StaticImageData | string;
  alt: string;
  className?: string;
};

type WorkCardProps = {
  category: string;
  images: WorkImage[];
  durationMs?: number;
  paused?: boolean;
};

export default function WorkCard({
  category,
  images,
  durationMs = DEFAULT_DURATION_MS,
  paused = false,
}: WorkCardProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const frameCount = images.length;
  const frameDuration = Math.min(durationMs, MAX_DURATION_MS);

  useEffect(() => {
    if (paused || frameCount < 2) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number | undefined;

    function updatePlayback() {
      window.clearInterval(timer);
      if (reducedMotion.matches) return;

      timer = window.setInterval(() => {
        setActiveIndex((index) => (index + 1) % frameCount);
      }, frameDuration);
    }

    updatePlayback();
    reducedMotion.addEventListener("change", updatePlayback);
    return () => {
      window.clearInterval(timer);
      reducedMotion.removeEventListener("change", updatePlayback);
    };
  }, [paused, frameCount, frameDuration]);

  if (!frameCount) return null;

  return (
    <div className="group relative aspect-video w-full overflow-hidden bg-black max-md:max-h-[max(6rem,calc((100svh-17.25rem)/3))] md:aspect-[3/4]">
      {images.map(({ src, alt, className = "object-cover" }, index) => (
        <div
          key={index}
          className={`absolute inset-0 ${index === activeIndex % frameCount ? "visible" : "invisible"}`}
        >
          <Image
            src={src}
            alt={alt}
            fill
            sizes="(min-width: 1024px) 27vw, (min-width: 768px) 33vw, calc(100vw - 5rem)"
            draggable={false}
            className={className}
          />
        </div>
      ))}
      <h3
        className="absolute inset-0 grid place-items-center bg-black/45 text-center
          text-xl font-normal tracking-tight text-white opacity-0 backdrop-blur-md
          motion-safe:transition-opacity motion-safe:duration-300 group-hover:opacity-100
          lg:text-xl xl:text-2xl
          [@media(hover:none)]:place-items-end [@media(hover:none)]:justify-items-start
          [@media(hover:none)]:bg-transparent [@media(hover:none)]:bg-linear-to-t
          [@media(hover:none)]:from-black/80 [@media(hover:none)]:to-transparent
          [@media(hover:none)]:p-4 [@media(hover:none)]:opacity-100 [@media(hover:none)]:backdrop-blur-none"
      >
        {category}
      </h3>
    </div>
  );
}
