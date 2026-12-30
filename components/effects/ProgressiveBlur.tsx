type ProgressiveBlurProps = {
  edge?: "top" | "bottom" | "left" | "right";
  strength?: number;
  vignette?: number;
  vignetteClassName?: string;
  className?: string;
};

const direction = {
  top: "bottom",
  bottom: "top",
  left: "right",
  right: "left",
};

const layers = [
  { scale: 0.125, fade: "70%, transparent 100%" },
  { scale: 0.25, fade: "50%, transparent 80%" },
  { scale: 0.5, fade: "30%, transparent 60%" },
  { scale: 1, fade: "10%, transparent 40%" },
];

export default function ProgressiveBlur({
  edge = "top",
  strength = 16,
  vignette = 0,
  vignetteClassName = "",
  className = "",
}: ProgressiveBlurProps) {
  const vignetteMask = `linear-gradient(to ${direction[edge]}, black, transparent)`;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${className}`}
    >
      {layers.map(({ scale, fade }) => {
        const blur = `blur(${strength * scale}px)`;
        const gradient = `linear-gradient(to ${direction[edge]}, black ${fade})`;

        return (
          <div
            key={scale}
            className="absolute inset-0"
            style={{
              backdropFilter: blur,
              WebkitBackdropFilter: blur,
              maskImage: gradient,
              WebkitMaskImage: gradient,
            }}
          />
        );
      })}
      {vignette > 0 && (
        <div
          className={`absolute inset-0 ${vignetteClassName}`}
          style={{
            background: "radial-gradient(ellipse at center, transparent 35%, var(--background) 100%)",
            opacity: vignette,
            maskImage: vignetteMask,
            WebkitMaskImage: vignetteMask,
          }}
        />
      )}
    </div>
  );
}
