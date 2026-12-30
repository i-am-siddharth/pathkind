"use client";
import { useEffect, useId, useState } from "react";

// Smooth S-curve sweeping across the upper sky of the hero card (viewBox 400×200)
const FLIGHT_PATH = "M -28,154 C 58,140 108,34 198,66 C 282,96 330,22 432,12";
const FLIGHT_DUR = "3.4s";
const FLIGHT_DELAY = "0.25s";
const FLIGHT_SPLINE = "0.4 0.05 0.35 1";

export default function HeroFlight() {
  const uid = useId().replace(/:/g, "");
  const maskId = `flight-mask-${uid}`;
  const glowGradId = `flight-grad-${uid}`;
  const shadowId = `flight-shadow-${uid}`;
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;
    setAnimate(true);
    const onChange = (e: MediaQueryListEvent) => setAnimate(!e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  if (!animate) return null;

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 400 200"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-x-0 top-6 h-56 w-full select-none"
    >
      <defs>
        <filter id={shadowId} x="-40%" y="-40%" width="180%" height="180%">
          <feDropShadow dx="0" dy="6" stdDeviation="4" floodColor="#041214" floodOpacity="0.45" />
        </filter>

        {/* Soft gradient so the contrail naturally fades behind the plane */}
        <linearGradient id={glowGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#fff7e6" stopOpacity="0" />
          <stop offset="35%" stopColor="#fff7e6" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.98" />
        </linearGradient>

        {/* Moving mask synced 1:1 with the plane's keySplines & duration */}
        <mask id={maskId}>
          <path
            d={FLIGHT_PATH}
            fill="none"
            stroke="white"
            strokeWidth="18"
            strokeLinecap="round"
            pathLength="100"
            strokeDasharray="36 140"
            strokeDashoffset="36"
          >
            <animate
              attributeName="stroke-dashoffset"
              values="36;-64"
              dur={FLIGHT_DUR}
              begin={FLIGHT_DELAY}
              fill="freeze"
              calcMode="spline"
              keyTimes="0;1"
              keySplines={FLIGHT_SPLINE}
            />
          </path>
        </mask>
      </defs>

      {/* Curved double-layer contrail (soft vapor glow + crisp dashed line) */}
      <g mask={`url(#${maskId})`}>
        <animate
          attributeName="opacity"
          values="0;1;0.95;0"
          keyTimes="0;0.08;0.78;1"
          dur="4.1s"
          begin={FLIGHT_DELAY}
          fill="freeze"
        />
        <path
          d={FLIGHT_PATH}
          fill="none"
          stroke={`url(#${glowGradId})`}
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.22"
        />
        <path
          d={FLIGHT_PATH}
          fill="none"
          stroke="#fffaf0"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeDasharray="5 6"
          opacity="0.9"
        />
      </g>

      {/* Sleek plane silhouette pointed along +X so rotate="auto" tracks tangent smoothly */}
      <g opacity="0" filter={`url(#${shadowId})`}>
        <animateMotion
          path={FLIGHT_PATH}
          dur={FLIGHT_DUR}
          begin={FLIGHT_DELAY}
          rotate="auto"
          fill="freeze"
          calcMode="spline"
          keyTimes="0;1"
          keySplines={FLIGHT_SPLINE}
        />
        <animate
          attributeName="opacity"
          values="0;1;1;0"
          keyTimes="0;0.06;0.92;1"
          dur={FLIGHT_DUR}
          begin={FLIGHT_DELAY}
          fill="freeze"
        />
        <g>
          <animateTransform
            attributeName="transform"
            type="scale"
            values="0.82;1.08;0.9"
            keyTimes="0;0.5;1"
            dur={FLIGHT_DUR}
            begin={FLIGHT_DELAY}
            fill="freeze"
            calcMode="spline"
            keySplines="0.4 0 0.2 1;0.4 0 0.2 1"
          />
          {/* Subtle warm contrail spark at tail */}
          <ellipse cx="-14" cy="0" rx="5" ry="1.8" fill="#fff7e6" opacity="0.65" />
          {/* Modern jet icon centered cleanly on the curve */}
          <path
            d="M18 0C18 1.5 15.8 2.4 13.5 2.4H5.2L-1.8 14.2C-2.2 14.9-3 15.3-3.8 15.1L-5.1 14.8C-5.9 14.6-6.3 13.8-6 13L-2.5 2.4H-10.2L-13.5 6.4C-13.9 6.8-14.4 7-15 6.9L-15.8 6.8C-16.5 6.6-16.8 6-16.6 5.3L-15 0L-16.6-5.3C-16.8-6-16.5-6.6-15.8-6.8L-15-6.9C-14.4-7-13.9-6.8-13.5-6.4L-10.2-2.4H-2.5L-6-13C-6.3-13.8-5.9-14.6-5.1-14.8L-3.8-15.1C-3-15.3-2.2-14.9-1.8-14.2L5.2-2.4H13.5C15.8-2.4 18-1.5 18 0Z"
            fill="#f28c28"
          />
          {/* Crisp sunlit highlight along fuselage */}
          <path
            d="M15.8 0C15.8 0.55 14.6 0.9 13 0.9H-8.5C-9.3 0.9-9.8 0.5-9.8 0C-9.8-0.5-9.3-0.9-8.5-0.9H13C14.6-0.9 15.8-0.55 15.8 0Z"
            fill="#ffd089"
            opacity="0.7"
          />
        </g>
      </g>
    </svg>
  );
}
