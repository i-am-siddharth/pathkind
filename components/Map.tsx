"use client";
import { useEffect, useRef, useState } from "react";
import { km, Stop } from "@/lib/logic";
export default function RouteMap({ stops }: { stops: Stop[] }) {
  const el = useRef<HTMLDivElement>(null);
  const [legs, setLegs] = useState<{ km: number; min: number }[]>([]);
  const [road, setRoad] = useState(true);
  const [google, setGoogle] = useState(false);
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  useEffect(() => {
    let dead = false, map: import("leaflet").Map | undefined;
    setLegs([]);
    (async () => {
      const L = (await import("leaflet")).default;
      if (dead || !el.current || !stops.length) return;
      map = L.map(el.current);
      const tiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap", referrerPolicy: "strict-origin-when-cross-origin" }).addTo(map);
      tiles.once("tileerror", () => { tiles.setUrl("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}"); map?.attributionControl.addAttribution("Tiles © Esri"); });
      const pts = stops.map(s => [s.lat, s.lon] as [number, number]);
      stops.forEach((s, i) => L.marker(pts[i], { icon: L.divIcon({ className: "pin", html: `${i + 1}`, iconSize: [28, 28] }) })
        .addTo(map!).bindPopup(document.createTextNode(s.name) as unknown as HTMLElement));
      map.fitBounds(L.latLngBounds(pts), { padding: [30, 30], maxZoom: 15 });
      if (stops.length < 2) return;
      try {
        const d = await (await fetch(`https://router.project-osrm.org/route/v1/driving/${stops.map(s => s.lon + "," + s.lat).join(";")}?overview=full&geometries=geojson`)).json();
        const r = d.routes[0];
        if (dead) return;
        L.polyline(r.geometry.coordinates.map(([x, y]: number[]) => [y, x]), { color: "#2563eb", weight: 5 }).addTo(map);
        setLegs(r.legs.map((l: any) => ({ km: l.distance / 1000, min: l.duration / 60 }))); setRoad(true);
      } catch {
        if (dead) return;
        L.polyline(pts, { color: "#2563eb", dashArray: "6 8" }).addTo(map);
        setLegs(stops.slice(1).map((s, i) => ({ km: km(stops[i], s), min: km(stops[i], s) * 2 }))); setRoad(false);
      }
    })();
    return () => { dead = true; map?.remove(); };
  }, [JSON.stringify(stops), google]);
  const c = (s: Stop) => `${s.lat},${s.lon}`;
  const mid = stops.slice(1, -1).map(c).join("|");
  return <div className="glass space-y-3">
    {key && stops.length > 1 && <button className="btn" onClick={() => setGoogle(!google)}>{google ? "Show numbered pins" : "Show in Google Maps"}</button>}
    {google && key
      ? <iframe title="Google route" className="h-[50vh] w-full rounded-2xl" src={`https://www.google.com/maps/embed/v1/directions?key=${key}&origin=${c(stops[0])}&destination=${c(stops[stops.length - 1])}${mid ? "&waypoints=" + mid : ""}`} />
      : <div ref={el} className="relative z-0 h-[50vh] overflow-hidden rounded-2xl" />}
    {!road && <p className="text-sm">Road routing is unavailable, so these are straight-line estimates.</p>}
    <ol className="text-sm">{legs.map((l, i) => <li key={i} className="py-1">{i + 1} to {i + 2}: {l.km.toFixed(1)} km, about {Math.max(1, Math.round(l.min))} min</li>)}</ol>
  </div>;
}
