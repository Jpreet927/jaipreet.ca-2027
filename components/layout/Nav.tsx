import ProgressiveBlur from "@/components/effects/ProgressiveBlur";
import RollingLink from "@/components/effects/RollingLink";

export default function Nav() {
  return (
    <header className="fixed top-0 left-0 z-20 flex w-full items-center justify-between p-5 md:p-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full bg-linear-to-b from-black/70 via-black/40 to-transparent">
        <ProgressiveBlur vignette={0.75} />
      </div>
      <p className="font-inter text-2xl font-black text-white">JAIPREET</p>
      <div className="flex items-center gap-4 text-lg text-white font-bold">
        <RollingLink href="/work">WORK</RollingLink>
        <RollingLink href="/about">ABOUT</RollingLink>
      </div>
    </header>
  );
}
