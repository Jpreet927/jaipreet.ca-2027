"use client";

import { ArrowDown, ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";

export default function ScrollButton() {
  const [target, setTarget] = useState<{
    section: HTMLElement;
    backToTop: boolean;
  } | null>(null);

  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>("[data-scroll-section]"),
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
        -translate-x-1/2 cursor-pointer rounded-full px-8 py-3
        bg-background/60 text-foreground backdrop-blur-md ring-1 ring-foreground/15
        hover:bg-background/75
        focus-visible:outline-2 focus-visible:outline-offset-4
        motion-safe:transition-[scale,background-color] motion-safe:duration-180
        motion-safe:hover:scale-105 motion-safe:active:scale-96"
    >
      <Arrow
        aria-hidden="true"
        size={24}
        strokeWidth={1.8}
        className="motion-safe:animate-[floatArrow_4s_ease-in-out_infinite]"
      />
    </button>
  );
}
