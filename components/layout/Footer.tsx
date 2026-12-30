import Image from "next/image";
import Section from "./Section";
import jpLogo from "@/assets/jp-logo.svg";
import footerBg from "@/assets/footer-bg.jpg";
import RollingLink from "@/components/effects/RollingLink";

export default async function Footer() {
  "use cache";

  return (
    <Section id="footer" fullBleed className="isolate text-white">
      <Image
        src={footerBg}
        alt=""
        fill
        unoptimized
        draggable={false}
        className="pointer-events-none -z-20 object-cover"
      />
      <div className="pointer-events-none absolute inset-0 z-10 bg-black/10" />
      <footer className="w-full grid grid-cols-3 md:grid-cols-8 gap-3 text-left text-sm md:text-base p-5 md:p-8 items-center">
        <div className="col-span-2">
          <p className="font-bold">{`© ${new Date().getFullYear()} JAIPREET SINGH`}</p>
          <RollingLink href="mailto:jaipreetbsingh@gmail.com">JAIPREETBSINGH@GMAIL.COM</RollingLink>
        </div>
        <div className="col-span-1 md:col-span-2 grid items-center">
          <Image
            src={jpLogo}
            alt="JP"
            draggable={false}
            className="h-6 w-auto invert md:h-10"
          />
        </div>
        <div className="col-span-3 grid grid-cols-3 gap-3 md:col-span-4">
          <div className="flex flex-col">
            <RollingLink href="https://github.com/jpreet927">GITHUB</RollingLink>
            <RollingLink href="https://www.linkedin.com/in/jaipreetsingh">
              LINKEDIN
            </RollingLink>
          </div>
          <div className="flex flex-col">
            <RollingLink href="https://www.behance.net/jaipreet">BEHANCE</RollingLink>
            <RollingLink href="https://unsplash.com/@jpreet">UNSPLASH</RollingLink>
          </div>
          <div className="flex flex-col">
            <RollingLink href="https://twitter.com/Jpreet_">TWITTER</RollingLink>
            <RollingLink href="https://www.instagram.com/jaipreett">INSTAGRAM</RollingLink>
          </div>
        </div>
      </footer>
    </Section>
  );
}
