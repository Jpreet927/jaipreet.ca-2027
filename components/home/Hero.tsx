"use client";

import { useTheme } from "next-themes";
import Section from "@/components/layout/Section";
import { Gradient, darkGradient, lightGradient } from "./Gradient";
import JPGlass from "./JPGlass/JPGlass";
import styles from "./Hero.module.css";

export default function Hero() {
  const { resolvedTheme } = useTheme();
  const gradient = resolvedTheme === "light" ? lightGradient : darkGradient;

  return (
    <div className="relative isolate w-full bg-background text-foreground">
      <div className="sticky top-0 -z-10 h-dvh overflow-hidden">
        <Gradient config={gradient} />
      </div>

      <Section id="hero" fullBleed className="mt-[-100dvh]">
        <div className="w-full md:w-1/2 lg:w-1/3">
          <JPGlass
            modelSrc="/jp-glass.glb"
            className="w-full"
            transparency={1}
            gradient={gradient}
            refraction={1}
            aberration={3}
            bloom={2}
            bloomColor="#e0f2ffff"
          />
        </div>
      </Section>

      <Section id="intro" className={`${styles.intro} relative`}>
        <div className="grid lg:grid-cols-8 md:grid-cols-6 grid-cols-4 grid-rows-2">
          <p className="text-4xl md:text-6xl lg:text-8xl leading-tight tracking-tighter lg:col-start-3 lg:col-end-8 md:col-start-2 md:col-end-7 col-start-1 col-end-5 row-start-1">
            HELLO, I&apos;M
          </p>
          <p className="text-4xl md:text-6xl lg:text-8xl leading-tight tracking-tighter lg:col-start-4 lg:col-end-8 md:col-start-3 md:col-end-7 col-start-1 col-end-5 row-start-2">
            JAIPREET SINGH.
          </p>
        </div>
        <div className="absolute bottom-0 left-0 p-5 md:p-8 flex justify-between items-center w-full">
          <p className="text-sm md:text-base">SOFTWARE DEVELOPER / GRAPHIC DESIGNER / PHOTOGRAPHER</p>
          <p className="text-sm md:text-base">TORONTO, CANADA</p>
        </div>
      </Section>
    </div>
  );
}
