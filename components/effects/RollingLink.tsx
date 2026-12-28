import Link from "next/link";

const DEFAULT_STAGGER_MS = 5;
const MAX_LAST_LETTER_DELAY_MS = 260;
const ROLL_DURATION = "motion-safe:duration-360";
const ROLL_EASING = "motion-safe:ease-[cubic-bezier(0.65,0,0.25,1)]";

type RollingLinkProps = {
  href: string;
  children: string;
  staggerMs?: number;
};

export default function RollingLink({
  href,
  children,
  staggerMs = DEFAULT_STAGGER_MS,
}: RollingLinkProps) {
  const letters = Array.from(children);
  const gaps = letters.length - 1;
  const effectiveStaggerMs = gaps > 0
    ? Math.min(staggerMs, MAX_LAST_LETTER_DELAY_MS / gaps)
    : 0;

  return (
    <Link href={href} className="group/roll block w-fit max-w-full">
      <span className="sr-only">{children}</span>
      <span aria-hidden="true">
        {letters.map((letter, index) => (
          <span key={index} className="inline-block overflow-hidden align-top whitespace-pre">
            <span
              className={`relative block after:absolute after:top-full after:left-0
                motion-safe:after:content-[attr(data-letter)]
                motion-safe:transition-transform ${ROLL_DURATION} ${ROLL_EASING}
                motion-safe:group-hover/roll:-translate-y-full
                motion-safe:group-focus-visible/roll:-translate-y-full`}
              data-letter={letter}
              style={{ transitionDelay: `${index * effectiveStaggerMs}ms` }}
            >
              {letter}
            </span>
          </span>
        ))}
      </span>
    </Link>
  );
}
