"use client";

import { useEffect, useId, useRef, useState } from "react";

export default function JPGlass({
  className = "",
  modelSrc = "/jp-glass.glb",
  poster = "/jp-glass.webp",
  bloom = 1,
  bloomColor = "#bfe0ff",
  auto = undefined,
  transparency = 0.82,
  followPage = true,
}) {
  const filterId = useId();
  const canvas = useRef(null);
  const controller = useRef(null);
  const clarity = useRef(transparency);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    clarity.current = transparency;
    controller.current?.setTransparency(transparency);
  }, [transparency]);

  useEffect(() => {
    const request = new AbortController();
    let logo;
    const model = fetch(modelSrc, { signal: request.signal }).then(
      (response) => {
        if (!response.ok)
          throw new Error(`Could not load ${modelSrc} (${response.status})`);
        return response.arrayBuffer();
      },
    );
    Promise.all([import("./jp-glass.js"), model])
      .then(([{ mountJPGlass }, buffer]) => {
        if (request.signal.aborted || !canvas.current) return;
        logo = mountJPGlass(canvas.current, buffer, {
          follow: followPage ? window : canvas.current,
          auto,
          transparency: clarity.current,
        });
        controller.current = logo;
        setReady(Boolean(logo));
      })
      .catch((error) => {
        if (request.signal.aborted) return;
        console.warn("JPGlass is using its fallback image.", error);
        setReady(false);
      });
    return () => {
      request.abort();
      controller.current = null;
      logo?.destroy();
    };
  }, [auto, followPage, modelSrc]);

  return (
    <div className={className}>
      {bloom > 0 && (
        <svg width="0" height="0" className="absolute" aria-hidden="true">
          <defs>
            <filter
              id={filterId}
              x="-25%"
              y="-40%"
              width="150%"
              height="180%"
              colorInterpolationFilters="sRGB"
            >
              {/* Extract bright reflections, preserving the glass's transparency. */}
              <feColorMatrix
                type="matrix"
                values="0 0 0 0 0
                        0 0 0 0 0
                        0 0 0 0 0
                        0.85 2.86 0.29 0 -2.6"
              />
              <feComposite
                in2="SourceAlpha"
                operator="in"
                result="highlights"
              />
              <feGaussianBlur in="highlights" stdDeviation="3" result="shine" />
              <feGaussianBlur in="highlights" stdDeviation="14" result="halo" />
              <feComposite
                in="shine"
                in2="halo"
                operator="arithmetic"
                k2={bloom * 0.3}
                k3={bloom * 1.5}
                result="bloomMask"
              />
              <feFlood floodColor={bloomColor} />
              <feComposite in2="bloomMask" operator="in" />
              <feBlend in2="SourceGraphic" mode="screen" />
            </filter>
          </defs>
        </svg>
      )}
      <canvas
        key={modelSrc}
        ref={canvas}
        role="img"
        aria-label="JP-Glass"
        style={{
          display: "block",
          width: "100%",
          height: "auto",
          aspectRatio: "8 / 5",
          filter: bloom > 0 ? `url(#${filterId})` : undefined,
          touchAction: ready ? "pan-y" : "auto",
          cursor: ready ? "grab" : "default",
          background: ready
            ? "transparent"
            : `url("${poster}") center / contain no-repeat`,
        }}
      />
    </div>
  );
}
