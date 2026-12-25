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
      className="fixed bottom-8 left-1/2 z-30 grid size-12 cursor-pointer -translate-x-1/2 place-items-center rounded-full border border-white/40 bg-black/25 text-white backdrop-blur-md transition-colors hover:bg-black/50 focus-visible:outline-2 focus-visible:outline-offset-4"
    >
      <Arrow aria-hidden="true" size={24} className="motion-safe:animate-bounce" />
    </button>
  );
}
