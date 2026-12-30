import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return { name: "PathKind", short_name: "PathKind", start_url: "/", display: "standalone", background_color: "#123c36", theme_color: "#123c36",
    icons: [192, 512].map(n => ({ src: `/icon-${n}.png`, sizes: `${n}x${n}`, type: "image/png" })) };
}
