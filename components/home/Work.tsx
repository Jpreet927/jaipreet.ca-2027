"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";
import photo from "@/assets/footer-bg.jpg";
import logo from "@/assets/jp-logo.svg";
import Section from "../layout/Section";
import GridLine from "../layout/GridLine";
import WorkCard from "./WorkCard";

const LINE_COUNT = 10;
const STAGGER_MS = 850;

const identity = {
  src: logo,
  alt: "JP monogram",
  className: "object-contain bg-orange p-4 md:p-[18%]",
};
const glass = {
  src: "/jp-glass.webp",
  alt: "Glass JP monogram",
  className: "object-contain bg-blue",
};
const photography = { src: photo, alt: "Black and white city lights at night" };

export default function Work() {
  const [paused, setPaused] = useState(false);
  const Icon = paused ? Play : Pause;

  return (
    <Section id="work" fullBleed className="px-5 py-24 md:px-8 md:py-28">
      <div className="pointer-events-none absolute inset-0 grid grid-cols-5 px-5 max-md:[&>div:nth-child(n+6)]:hidden md:grid-cols-10 md:px-8">
        {Array.from({ length: LINE_COUNT }, (_, index) => (
          <GridLine
            key={index}
            direction="vertical"
            highlightDelayMs={-index * STAGGER_MS}
          />
        ))}
      </div>

      <div className="relative w-full lg:w-4/5 px-5 md:px-8">
        <div className="mb-6 flex items-center justify-between md:mb-10">
          <h2 className="text-4xl md:text-6xl">My Work</h2>
          <button
            type="button"
            aria-label={paused ? "Play work slideshows" : "Pause work slideshows"}
            onClick={() => setPaused(!paused)}
            className="grid size-11 cursor-pointer place-items-center rounded-full border border-foreground/30 bg-background hover:border-foreground motion-reduce:hidden"
          >
            <Icon size={18} aria-hidden="true" />
          </button>
        </div>
        <div className="grid grid-cols-1 gap-2 md:grid-cols-3 md:gap-5">
          <WorkCard category="Software" paused={paused} images={[identity, photography, glass]} />
          <WorkCard category="Design" paused={paused} images={[photography, glass, identity]} />
          <WorkCard category="Photography" paused={paused} images={[glass, identity, photography]} />
        </div>
      </div>
    </Section>
  );
}
