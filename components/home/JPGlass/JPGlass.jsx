"use client";

import { useEffect, useId, useRef, useState } from "react";

export default function JPGlass({
  className = "",
  modelSrc = "/jp-glass.glb",
  poster = "/jp-glass.webp",
  bloom = 1,
  aberration = 0,
  bloomColor = "#bfe0ff",
  gradient = /** @type {import("hazeglow").GradientConfig | null} */ (null),
  refraction = 0,
  auto = undefined,
  transparency = 0.82,
  followPage = true,
}) {
  const filtered = bloom > 0 || aberration > 0;
  const filterId = useId();
  const canvas = useRef(null);
  const controller = useRef(null);
  const currentGradient = useRef(gradient);
  const clarity = useRef(transparency);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    currentGradient.current = gradient;
    controller.current?.setGradient(gradient);
  }, [gradient]);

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
          gradient: currentGradient.current,
          refraction,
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
  }, [auto, followPage, modelSrc, refraction]);

  return (
    <div className={className}>
      {filtered && (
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
              {aberration > 0 && (
                <>
                  <feColorMatrix
                    in="SourceGraphic"
                    values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0 1"
                  />
                  <feOffset dx={aberration} result="red" />
                  <feColorMatrix
                    in="SourceGraphic"
                    values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 0 1"
                    result="blue"
                  />
                  <feColorMatrix
                    in="SourceGraphic"
                    values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 0 1"
                  />
                  <feOffset dx={-aberration} />
                  {/* Preserve glass opacity where the channels overlap. */}
                  <feBlend in2="red" mode="screen" />
                  <feBlend in2="blue" mode="screen" />
                  <feComposite in2="SourceAlpha" operator="in" result="split" />
                </>
              )}
              {bloom > 0 && (
                <>
                  {/* Extract bright reflections, preserving the glass's transparency. */}
                  <feColorMatrix
                    in="SourceGraphic"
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
                  <feBlend in2={aberration > 0 ? "split" : "SourceGraphic"} mode="screen" />
                </>
              )}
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
          filter: filtered ? `url(#${filterId})` : undefined,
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
