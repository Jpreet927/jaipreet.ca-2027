import type { ReactNode } from "react";

type SectionProps = {
  id: string;
  children: ReactNode;
  className?: string;
  fullBleed?: boolean;
};

export default function Section({
  id,
  children,
  className = "",
  fullBleed = false,
}: SectionProps) {
  const padding = fullBleed ? "" : "px-5 py-24 md:px-8";

  return (
    <section
      id={id}
      data-scroll-section
      tabIndex={-1}
      className={`relative flex min-h-dvh w-full snap-start snap-always flex-col items-center justify-center text-center ${padding} ${className}`}
    >
      {children}
    </section>
  );
}
