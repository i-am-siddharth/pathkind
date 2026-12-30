// Server-side calls let us identify the app and try backup servers.
export const maxDuration = 60;
const headers = { "User-Agent": "PathKind/1.0 (student exhibition project)" };
export async function GET(req: Request) {
  const q = new URL(req.url).searchParams.get("q") ?? "";
  try {
    const r = await fetch("https://nominatim.openstreetmap.org/search?format=json&limit=1&q=" + encodeURIComponent(q), { headers, signal: AbortSignal.timeout(15000) });
    if (r.ok) return Response.json(await r.json());
  } catch {}
  return Response.json({ error: "busy" }, { status: 502 });
}
export async function POST(req: Request) {
  const data = await req.text();
  for (const url of ["https://overpass-api.de/api/interpreter", "https://overpass.private.coffee/api/interpreter", "https://overpass.kumi.systems/api/interpreter"]) {
    try {
      const r = await fetch(url, { method: "POST", headers, body: new URLSearchParams({ data }), signal: AbortSignal.timeout(18000) });
      if (r.ok) return Response.json(await r.json());
    } catch {}
  }
  return Response.json({ error: "busy" }, { status: 502 });
}
