import Section from "@/components/layout/Section";
import { Gradient, config } from "./Gradient";
import JPGlass from "./JPGlass/JPGlass";
import styles from "./Hero.module.css";

export default function Hero() {
  return (
    <div className="relative isolate w-full bg-black text-white">
      <div className="sticky top-0 -z-10 h-dvh overflow-hidden">
        <Gradient />
      </div>

      <Section id="hero" fullBleed className="mt-[-100dvh]">
        <div className="w-full md:w-1/2 lg:w-1/3">
          <JPGlass
            modelSrc="/jp-glass.glb"
            className="w-full"
            transparency={1}
            gradient={config}
            refraction={1}
            aberration={3}
            bloom={2}
            bloomColor="#e0f2ffff"
          />
        </div>
      </Section>

      <Section id="intro" className={styles.intro}>
        <h1 className="text-[clamp(2.5rem,10vw,10rem)] leading-tight font-extrabold tracking-[-0.07em]">
          JP.
        </h1>
      </Section>
    </div>
  );
}
