"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";

type LiquidGlassProps = {
  children: ReactNode;
  className?: string;
};

// SVG displacement uses red for horizontal offsets and green for vertical ones.
// Mid-gray leaves the background in place. Bend samples inward near the rim.
function createLens(width: number, height: number, radius: number) {
  const canvas = document.createElement("canvas");
  const ratio = Math.min(2, 1024 / Math.max(width, height));
  canvas.width = Math.max(1, Math.round(width * ratio));
  canvas.height = Math.max(1, Math.round(height * ratio));
  const context = canvas.getContext("2d")!;
  const image = context.createImageData(canvas.width, canvas.height);
  const depth = Math.min(width / 2, height / 2, 48);

  for (let y = 0; y < canvas.height; y++) {
    for (let x = 0; x < canvas.width; x++) {
      const dx = (x + 0.5) / ratio - width / 2;
      const dy = (y + 0.5) / ratio - height / 2;
      const sideX = Math.abs(dx) - width / 2 + radius;
      const sideY = Math.abs(dy) - height / 2 + radius;
      const corner = Math.hypot(Math.max(sideX, 0), Math.max(sideY, 0));
      const distance = radius - corner - Math.min(Math.max(sideX, sideY), 0);
      const bend = Math.pow(1 - Math.min(1, Math.max(0, distance / depth)), 3);
      const index = (y * canvas.width + x) * 4;
      image.data[index] = 128 - 127 * bend * dx / (width / 2);
      image.data[index + 1] = 128 - 127 * bend * dy / (height / 2);
      image.data[index + 3] = 255;
    }
  }

  context.putImageData(image, 0, 0);
  return { url: canvas.toDataURL(), depth, width, height };
}

const dispersion = 0.45;

const channels = [
  { name: "red", scale: 1 + dispersion, matrix: "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" },
  { name: "green", scale: 1, matrix: "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" },
  { name: "blue", scale: 1 - dispersion, matrix: "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" },
];

export default function LiquidGlass({ children, className = "" }: LiquidGlassProps) {
  const filterId = useId();
  const glass = useRef<HTMLSpanElement>(null);
  const [lens, setLens] = useState<ReturnType<typeof createLens> | null>(null);

  useEffect(() => {
    const element = glass.current!;
    const observer = new ResizeObserver(() => {
      const { offsetWidth: width, offsetHeight: height } = element;
      if (!width || !height) return;
      const radius = parseFloat(getComputedStyle(element).borderTopLeftRadius);
      setLens(createLens(width, height, Math.min(radius, width / 2, height / 2)));
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const style = {
    "--glass-dispersion": lens ? `url("#${filterId}")` : "blur(4px)",
  } as CSSProperties;

  return (
    <span ref={glass} className={`liquid-glass ${className}`} style={style}>
      {lens && (
        <svg width="0" height="0" className="absolute" aria-hidden="true">
          <defs>
            <filter id={filterId} x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
              <feImage href={lens.url} x="0" y="0" width={lens.width} height={lens.height} preserveAspectRatio="none" result="lens" />
              {channels.map(({ name, scale, matrix }) => (
                <GlassChannel key={name} name={name} scale={scale * lens.depth} matrix={matrix} />
              ))}
              <feBlend in="red" in2="green" mode="screen" />
              <feBlend in2="blue" mode="screen" />
            </filter>
          </defs>
        </svg>
      )}
      {children}
    </span>
  );
}

function GlassChannel({ name, scale, matrix }: typeof channels[number]) {
  return (
    <>
      <feDisplacementMap in="SourceGraphic" in2="lens" scale={scale} xChannelSelector="R" yChannelSelector="G" />
      <feColorMatrix values={matrix} result={name} />
    </>
  );
}
