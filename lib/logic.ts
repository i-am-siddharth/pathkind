"use client";
import { useEffect, useState } from "react";
export type Stop = { id: string; day: number; name: string; tag: string; lat: number; lon: number };
export type Expense = { id: string; title: string; cat: string; amount: number; payer: string; shares: Record<string, number> };
export type Trip = { dest: string; start: string; days: number; budget: number; size: number; mood: string; stops: Stop[]; members: string[]; expenses: Expense[] };
export const uid = () => Math.random().toString(36).slice(2, 9);
export const money = (paise: number) => "₹" + (paise / 100).toLocaleString("en-IN", { maximumFractionDigits: 2 });

// Swap this hook's two effects for Supabase/Firebase calls later.
export function useStored<T>(key: string, initial: T) {
  const [v, set] = useState<T>(initial);
  const [ready, setReady] = useState(false);
  useEffect(() => { try { const s = localStorage.getItem(key); if (s) set(JSON.parse(s)); } catch {} setReady(true); }, [key]);
  useEffect(() => { if (ready) try { localStorage.setItem(key, JSON.stringify(v)); } catch {} }, [key, v, ready]);
  return [v, set] as const;
}

export const km = (a: Stop, b: Stop) => {
  const r = Math.PI / 180;
  const h = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lon - a.lon) * r / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};
const length = (s: Stop[]) => s.slice(1).reduce((t, x, i) => t + km(s[i], x), 0);
// Keeps the first stop, then nearest neighbour + 2-opt.
export function optimise(stops: Stop[]) {
  if (stops.length < 3) return stops;
  const rest = stops.slice(1), path = [stops[0]];
  while (rest.length) {
    const last = path[path.length - 1];
    rest.sort((a, b) => km(last, a) - km(last, b));
    path.push(rest.shift()!);
  }
  let best = path, improved = true;
  while (improved) {
    improved = false;
    for (let i = 1; i < best.length - 1; i++) for (let j = i + 1; j < best.length; j++) {
      const next = [...best.slice(0, i), ...best.slice(i, j + 1).reverse(), ...best.slice(j + 1)];
      if (length(next) < length(best) - 0.001) { best = next; improved = true; }
    }
  }
  return best;
}

export function split(total: number, who: string[], mode: string, vals: Record<string, number>) {
  if (!who.length || total <= 0) return null;
  if (mode !== "equal" && who.some(m => (vals[m] || 0) < 0)) return null;
  if (mode === "exact" && who.reduce((s, m) => s + Math.round((vals[m] || 0) * 100), 0) !== total) return null;
  if (mode === "percent" && Math.abs(who.reduce((s, m) => s + (vals[m] || 0), 0) - 100) > 0.01) return null;
  const out: Record<string, number> = {};
  who.forEach(m => out[m] = mode === "equal" ? Math.floor(total / who.length) : mode === "exact" ? Math.round((vals[m] || 0) * 100) : Math.floor(total * (vals[m] || 0) / 100));
  let left = total - Object.values(out).reduce((a, b) => a + b, 0);
  for (let i = 0; left > 0; i++, left--) out[who[i % who.length]]++;
  return out;
}

export function settle(t: Trip) {
  const net: Record<string, number> = Object.fromEntries(t.members.map(m => [m, 0]));
  t.expenses.forEach(e => { net[e.payer] += e.amount; Object.entries(e.shares).forEach(([m, v]) => net[m] -= v); });
  const bal = { ...net }, pays: { from: string; to: string; amt: number }[] = [];
  for (;;) {
    const s = Object.keys(bal).sort((a, b) => bal[a] - bal[b]), from = s[0], to = s[s.length - 1];
    if (!from || bal[from] >= 0 || bal[to] <= 0) break;
    const amt = Math.min(-bal[from], bal[to]);
    bal[from] += amt; bal[to] -= amt; pays.push({ from, to, amt });
  }
  return { net, pays };
}

const TAGS: Record<string, string> = { "Sightseeing": '["tourism"="attraction"]', "Local Food": '["amenity"="restaurant"]', "Shopping": '["shop"="mall"]', "Games & Arcades": '["leisure"="amusement_arcade"]', "Trekking & Nature": '["leisure"~"nature_reserve|park"]', "Water Parks": '["leisure"="water_park"]' };
export const TAG_NAMES = Object.keys(TAGS);
export const MOODS: Record<string, string[]> = {
  "Casual Weekend": ["Sightseeing", "Local Food", "Shopping"], "Birthday": ["Games & Arcades", "Local Food", "Water Parks"],
  "Anniversary": ["Sightseeing", "Local Food", "Trekking & Nature"], "Adventure": ["Trekking & Nature", "Water Parks", "Local Food"],
  "Family Outing": ["Water Parks", "Sightseeing", "Local Food"], "Student Budget Trip": ["Sightseeing", "Local Food", "Trekking & Nature"] };

export async function geocode(q: string) {
  const res = await fetch("/api/places?q=" + encodeURIComponent(q));
  if (!res.ok) throw new Error("The place search is busy. Wait a minute and try again.");
  const r = await res.json();
  if (!r[0]) throw new Error(`Couldn’t find “${q}”. Try adding the city name.`);
  return { lat: +r[0].lat, lon: +r[0].lon };
}

export async function generate(dest: string, days: number, mood: string, tags: string[], perDay: number) {
  const c = await geocode(dest);
  const order = [...new Set([...MOODS[mood].filter(t => tags.includes(t)), ...tags])];
  const q = order.map(t => `nwr(around:20000,${c.lat},${c.lon})${TAGS[t]}[name];out center ${days > 14 ? 100 : 20};`).join("");
  const res = await fetch("/api/places", { method: "POST", body: "[out:json][timeout:15];" + q });
  if (!res.ok) throw new Error("The places service is busy. Wait a minute and try again.");
  const els: any[] = (await res.json()).elements;
  const pools = order.map(tag => els.filter(e => {
    const [, k, op, v] = TAGS[tag].match(/"(\w+)"(=|~)"([^"]+)"/)!;
    return op === "=" ? e.tags[k] === v : new RegExp(v).test(e.tags[k]);
  }).map(e => ({ name: e.tags.name as string, tag, lat: e.lat ?? e.center.lat, lon: e.lon ?? e.center.lon })));
  const stops: Stop[] = [], seen = new Set<string>();
  let turn = 0;
  for (let day = 1; day <= days; day++) for (let n = 0; n < perDay && pools.some(p => p.length);) {
    const p = pools[turn++ % pools.length].shift();
    if (p && !seen.has(p.name)) { seen.add(p.name); stops.push({ ...p, day, id: uid() }); n++; }
  }
  if (!stops.length) throw new Error("No places found for those interests. Choose more tags.");
  return stops;
}

const PLACES: Record<string, [string, string, number, number][]> = {
  Goa: [["Fort Aguada", "Sightseeing", 15.492, 73.7737], ["Calangute market", "Shopping", 15.5439, 73.7553], ["Baga Beach", "Sightseeing", 15.5553, 73.7517], ["Anjuna flea market", "Shopping", 15.5733, 73.7407], ["Chapora Fort walk", "Trekking & Nature", 15.606, 73.7365], ["Fontainhas, Panaji", "Local Food", 15.4966, 73.8318]],
  Jaipur: [["Hawa Mahal", "Sightseeing", 26.9239, 75.8267], ["City Palace", "Sightseeing", 26.9258, 75.8237], ["Johari Bazaar", "Shopping", 26.9196, 75.826], ["Amber Fort", "Sightseeing", 26.9855, 75.8513], ["Jal Mahal", "Sightseeing", 26.9535, 75.8462], ["Nahargarh Fort hike", "Trekking & Nature", 26.9373, 75.8155]],
  Manali: [["Hadimba Temple", "Sightseeing", 32.2482, 77.1807], ["Mall Road", "Shopping", 32.2432, 77.1892], ["Old Manali cafés", "Local Food", 32.2547, 77.1754], ["Vashisht village", "Sightseeing", 32.2626, 77.1886], ["Jogini Falls trek", "Trekking & Nature", 32.2718, 77.1906], ["Solang Valley", "Trekking & Nature", 32.3166, 77.1565]] };
export const DEMO_NAMES = ["Rishikesh", ...Object.keys(PLACES)];

export function demo(place = "Rishikesh"): Trip {
  const members = ["Alex", "Riya", "Kabir", "Meera"];
  const s = (day: number, name: string, tag: string, lat: number, lon: number): Stop => ({ id: uid(), day, name, tag, lat, lon });
  const e = (title: string, cat: string, rs: number, payer: string): Expense => ({ id: uid(), title, cat, amount: rs * 100, payer, shares: split(rs * 100, members, "equal", {})! });
  const trip: Trip = { dest: "Rishikesh", start: "2027-01-16", days: 2, budget: 30000, size: 4, mood: "Adventure", members,
    stops: [s(1, "Neer Garh Waterfall trek", "Trekking & Nature", 30.146, 78.342), s(1, "Triveni Ghat", "Sightseeing", 30.103, 78.2996), s(1, "Laxman Jhula", "Sightseeing", 30.1262, 78.3297), s(1, "Ram Jhula market", "Shopping", 30.1238, 78.3155),
      s(2, "Kunjapuri Temple hike", "Trekking & Nature", 30.185, 78.306), s(2, "Crystal World water park, Haridwar", "Water Parks", 29.917, 77.985), s(2, "Chotiwala restaurant", "Local Food", 30.1225, 78.3143)],
    expenses: [e("Cab", "Transport", 5200, "Alex"), e("Stay", "Stay", 7600, "Riya"), e("Activity tickets", "Tickets", 3200, "Kabir"), e("Lunch and dinner", "Food", 2860, "Meera"), e("Market shopping", "Shopping", 1450, "Riya")] };
  if (PLACES[place]) { trip.dest = place; trip.stops = PLACES[place].map(([name, tag, lat, lon], i) => s(i < 3 ? 1 : 2, name, tag, lat, lon)); }
  return trip;
}
