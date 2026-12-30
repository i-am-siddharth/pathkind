import "leaflet/dist/leaflet.css";
import "./globals.css";
export const metadata = { title: "PathKind", description: "Plan trips and split costs" };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" as const };
export default function Layout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
