import { Hazeglow, parseConfig } from "hazeglow";
import CRTWarp from "@/components/effects/CRTWarp/CRTWarp";

export const darkGradient = parseConfig({
  version: 1,
  seed: 11,
  shape: "blob",
  center: [0.6, 0.5],
  size: [1.5, 1.05],
  roundness: 0.62,
  softness: 0.4,
  rotation: 0,
  rampDirection: 0.15,
  angle: 90,
  warp: 0.85,
  warpScale: 1.2,
  palette: ["#ffe2c2", "#ff4d4d", "#9ac5fe", "#2a66df", "#0f1f6b"],
  background: "#000000",
  mesh: [],
  grain: 0.17,
  motion: "drift",
  speed: 1,
  loop: 0,
  hover: 0,
  hoverMode: "pull",
  effect: "dither",
  effectSize: 2,
  effectAmount: 1,
});

export const lightGradient = { ...darkGradient, background: "#ffffff" };

export function Gradient({ config }: { config: typeof darkGradient }) {
  return (
    <div className="relative isolate h-full w-full" aria-hidden="true">
      <Hazeglow config={config} />
      <div className="pointer-events-none absolute inset-0 w-full opacity-50 mix-blend-overlay">
        <CRTWarp
          color="#e8ecff"
          backgroundColor="#0b0b0c"
          mask="shadow"
          curvature={0}
          persistence={0.25}
          lightMode={false}
          speed={0.6}
          variation={0}
          waveAmplitude={0.3}
          waveFrequency={2.5}
          levels={5}
          columns={90}
          corners={0}
          scanlineStrength={0.55}
          scanlineFrequency={240}
          maskStrength={0.55}
          bloom={1.3}
          bloomRadius={1}
          rgbShift={0.4}
          noise={0.1}
          flicker={0.15}
          interference={0.2}
          vignette={0.5}
          brightness={1}
          intro
          mouseReact={false}
          mouseStrength={0}
          changeOnClick={false}
          dpr={2}
          paused={false}
        />
      </div>
    </div>
  );
}
