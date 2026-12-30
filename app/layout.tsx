import "leaflet/dist/leaflet.css";
import "./globals.css";
export const metadata = { title: "PathKind", description: "Plan trips and split costs", appleWebApp: { capable: true, title: "PathKind" }, icons: { icon: "/icon-192.png", apple: "/icon-180.png" } };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" as const };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
