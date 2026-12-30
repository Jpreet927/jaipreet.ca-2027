import Hero from "@/components/home/Hero";
import About from "@/components/home/About";
import Work from "@/components/home/Work";
import ScrollButton from "@/components/layout/ScrollButton";

export default function Home() {
  return (
    <main className="w-full">
      <Hero />
      <About />
      <Work />
      <ScrollButton />
    </main>
  );
}
