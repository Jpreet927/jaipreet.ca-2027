"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";

import LiquidGlass from "@/components/effects/LiquidGlass";

export default function ScrollButton() {
  const [target, setTarget] = useState<{
    section: HTMLElement;
    backToTop: boolean;
  } | null>(null);

  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("main [data-scroll-section]"),
    );
    if (sections.length < 2) return;

    let previous: HTMLElement | undefined;

    function updateTarget() {
      const midpoint = window.innerHeight / 2;
      const next = sections.find(
        (section) => section.getBoundingClientRect().top > midpoint,
      );

      const destination = next ?? sections[0];
      if (destination === previous) return;
      previous = destination;

      setTarget({ section: destination, backToTop: !next });
    }

    updateTarget();

    window.addEventListener("scroll", updateTarget, { passive: true });
    window.addEventListener("resize", updateTarget);

    return () => {
      window.removeEventListener("scroll", updateTarget);
      window.removeEventListener("resize", updateTarget);
    };
  }, []);

  if (!target) return null;

  const { section, backToTop } = target;
  const Arrow = backToTop ? ArrowUp : ArrowDown;

  return (
    <button
      type="button"
      onClick={() => {
        section.focus({ preventScroll: true });
        section.scrollIntoView({ block: "start" });
      }}
      aria-label={backToTop ? "Back to top" : "Scroll to next section"}
      className="fixed bottom-[max(2rem,env(safe-area-inset-bottom))] left-1/2 z-10
        -translate-x-1/2 cursor-pointer rounded-full text-white shadow-xl shadow-black/25
        focus-visible:outline-2 focus-visible:outline-offset-4
        motion-safe:transition-transform motion-safe:duration-180
        motion-safe:hover:scale-105 motion-safe:active:scale-96"
    >
      <LiquidGlass className="glass-rim grid px-10 py-4 place-items-center rounded-full bg-linear-to-b from-black/65 via-black/30 to-transparent before:bg-[radial-gradient(ellipse_at_50%_100%,#ffffff38,transparent_55%)] hover:bg-white/14 motion-safe:transition-colors motion-safe:duration-180">
        <Arrow
          aria-hidden="true"
          size={24}
          strokeWidth={1.8}
          className="drop-shadow-[0_0_5px_rgba(255,255,255,0.8)] motion-safe:animate-[floatArrow_4s_ease-in-out_infinite]"
        />
      </LiquidGlass>
    </button>
  );
}
