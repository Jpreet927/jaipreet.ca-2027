"use client";

import { useEffect, useRef, useState } from "react";
import ThemeToggle from "@/components/ui/ThemeToggle";
import ProgressiveBlur from "@/components/effects/ProgressiveBlur";
import RollingLink from "@/components/effects/RollingLink";

export default function Nav() {
  const header = useRef<HTMLElement>(null);
  const [overFooter, setOverFooter] = useState(false);

  useEffect(() => {
    const nav = header.current;
    const footer = document.getElementById("footer");
    if (!nav || !footer) return;

    const updateColor = () => {
      const bounds = footer.getBoundingClientRect();
      const center = nav.offsetHeight / 2;
      setOverFooter(bounds.top <= center && bounds.bottom > center);
    };

    updateColor();
    window.addEventListener("scroll", updateColor, { passive: true });
    window.addEventListener("resize", updateColor);
    return () => {
      window.removeEventListener("scroll", updateColor);
      window.removeEventListener("resize", updateColor);
    };
  }, []);

  return (
    <header
      ref={header}
      className={`fixed top-0 left-0 z-20 flex w-full items-center justify-between p-5 md:p-8 transition-colors duration-300 ${
        overFooter ? "text-white" : "text-foreground"
      }`}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full">
        <ProgressiveBlur />
      </div>
      <p className="text-lg sm:text-2xl font-black">JAIPREET</p>
      <div className="flex items-center gap-2 text-sm sm:gap-4 sm:text-lg font-bold">
        <RollingLink href="/work">WORK</RollingLink>
        <RollingLink href="/about">ABOUT</RollingLink>
        <ThemeToggle />
      </div>
    </header>
  );
}
