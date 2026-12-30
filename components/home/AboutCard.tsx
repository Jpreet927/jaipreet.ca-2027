"use client";

import { Gradient, darkGradient, lightGradient } from "./Gradient";
import { useTheme } from "next-themes";

interface AboutCardProps {
  children: React.ReactNode;
}

export default function AboutCard({ children }: AboutCardProps) {
  const { resolvedTheme } = useTheme();
  const gradient = resolvedTheme === "light" ? lightGradient : darkGradient;

  return (
    <div className="flex w-full flex-col md:min-h-[50dvh] md:flex-row-reverse">
      <div className="relative max-md:h-16 max-md:[@media(min-height:700px)]:h-[min(22svh,14rem)] overflow-hidden md:h-auto md:w-1/3">
        <div className="absolute inset-0">
          <Gradient config={{ ...gradient, size: [3, 2.1] }} />
        </div>
      </div>
      <div className="bg-foreground p-3 min-[360px]:p-5 text-sm text-background sm:p-6 sm:text-base md:w-2/3">
        {children}
      </div>
    </div>
  );
}
