import Section from "../layout/Section";
import GridLine from "../layout/GridLine";
import AboutCard from "./AboutCard";

const LINE_COUNT = 10;
const STAGGER_MS = 850;

export default function About() {
  return (
    <Section id="about" fullBleed className="px-5 py-24 md:px-8 md:py-28">
      <div className="pointer-events-none absolute inset-0 grid grid-cols-5 max-md:[&>div:nth-child(n+6)]:hidden md:grid-cols-10 px-5 md:px-8">
        {Array.from({ length: LINE_COUNT }, (_, index) => (
          <GridLine
            key={index}
            direction="vertical"
            highlightDelayMs={-index * STAGGER_MS}
          />
        ))}
      </div>

      <div className="relative w-full lg:w-4/5 xl:w-3/5 p-5 md:px-8">
        <AboutCard>
          <div className="flex h-full flex-col justify-between gap-2 [@media(min-height:700px)]:gap-6">
            <h2 className="text-2xl min-[360px]:text-3xl sm:text-4xl lg:text-5xl">About Me</h2>
            <div className="flex flex-col gap-2">
              <p className="text-base min-[360px]:text-xl font-bold md:text-2xl">I&apos;m a software developer</p>
              <p>
                I primarily work in Java and Node for backend services, and React/Next
                on the frontend. I have experience with many other technologies from
                working on a variety of web services, marketing websites, CMSs,
                financial systems, and more.
              </p>
              <p className="min-[360px]:mt-3 md:mt-6">Outside of work, I love art, design, and photography :)</p>
            </div>
          </div>
        </AboutCard>
      </div>
    </Section>
  );
}
