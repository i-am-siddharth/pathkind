import { useId } from "react";

export default function BrandMark({
  size = 24,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const saffronId = `pk-saffron-${uid}`;
  const ivoryId = `pk-ivory-${uid}`;

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="100 100 312 312"
      className={className}
    >
      <defs>
        <linearGradient id={saffronId} x1="120" y1="250" x2="388" y2="126" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#e87a14" />
          <stop offset="60%" stopColor="#f59a32" />
          <stop offset="100%" stopColor="#ffc973" />
        </linearGradient>
        <linearGradient id={ivoryId} x1="224" y1="286" x2="388" y2="126" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#f5ead8" />
          <stop offset="58%" stopColor="#fdf9f2" />
          <stop offset="100%" stopColor="#ffffff" />
        </linearGradient>
      </defs>
      <polygon points="390,122 122,244 226,286" fill={`url(#${saffronId})`} />
      <polygon points="390,122 226,286 268,390" fill={`url(#${ivoryId})`} />
      <line x1="390" y1="122" x2="226" y2="286" stroke="#ffffff" strokeOpacity="0.35" strokeWidth="2" />
    </svg>
  );
}
