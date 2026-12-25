import ProgressiveBlur from "@/components/effects/ProgressiveBlur";
import Link from "next/link";

export default function Nav() {
  return (
    <header className="absolute top-0 left-0 z-20 flex w-full items-center justify-between p-5 md:p-8">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-full bg-linear-to-b from-black/70 via-black/40 to-transparent">
        <ProgressiveBlur vignette={0.75} />
      </div>
      <p className="font-manrope text-2xl font-black text-white">JAIPREET</p>
      <div className="flex items-center gap-4 text-lg text-white font-bold">
        <Link href="/work">WORK</Link>
        <Link href="/about">ABOUT</Link>
      </div>
    </header>
  );
}
