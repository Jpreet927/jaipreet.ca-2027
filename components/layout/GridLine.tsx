type GridLineProps = {
  direction: "horizontal" | "vertical";
  highlightDelayMs?: number;
};

export default function GridLine({ direction, highlightDelayMs }: GridLineProps) {
  const vertical = direction === "vertical";
  const dimensions = vertical ? "h-full w-px" : "h-px w-full";

  return (
    <div aria-hidden="true" className={`relative overflow-hidden bg-foreground/20 ${dimensions}`}>
      {vertical && highlightDelayMs !== undefined && (
        <span
          className="absolute inset-0 hidden bg-linear-to-b from-transparent from-30% via-foreground/40 via-50% to-transparent to-80% motion-safe:block motion-safe:animate-[gridHighlight_6s_linear_infinite]"
          style={{ animationDelay: `${highlightDelayMs}ms` }}
        />
      )}
    </div>
  );
}
