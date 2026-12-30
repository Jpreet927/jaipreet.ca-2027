"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export default function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
      className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2"
    >
      <span className="sr-only dark:hidden">Switch to dark mode</span>
      <span className="sr-only hidden dark:block">Switch to light mode</span>
      <Sun
        aria-hidden="true"
        size={21}
        className="col-start-1 row-start-1 -rotate-45 opacity-0 motion-safe:transition motion-safe:duration-200 dark:rotate-0 dark:opacity-100"
      />
      <Moon
        aria-hidden="true"
        size={21}
        className="col-start-1 row-start-1 motion-safe:transition motion-safe:duration-200 dark:rotate-45 dark:opacity-0"
      />
    </button>
  );
}
