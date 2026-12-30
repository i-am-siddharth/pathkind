"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, MotionValue, useMotionValue, useSpring, useTransform } from "framer-motion";
import { ArrowDown, ArrowUp, Home, Map as MapIcon, Moon, Route, Sun, Trash2, Wallet, ListChecks, Settings, Plane } from "lucide-react";
import RouteMap from "@/components/Map";
import { demo, DEMO_NAMES, Expense, generate, geocode, money, MOODS, optimise, settle, split, TAG_NAMES, Trip, uid, useStored } from "@/lib/logic";

const spring = { type: "spring", stiffness: 350, damping: 30 } as const;
const TABS = [["home", Home, "Plan"], ["days", ListChecks, "Itinerary"], ["map", MapIcon, "Map"], ["money", Wallet, "Expenses"], ["settings", Settings, "Settings"]] as const;

function DockItem({ x, Icon, label, active, onClick }: { x: MotionValue<number>; Icon: any; label: string; active: boolean; onClick: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const d = useTransform(x, v => { const b = ref.current?.getBoundingClientRect(); return b ? v - b.x - b.width / 2 : 999; });
  const scale = useSpring(useTransform(d, [-100, 0, 100], [1, 1.3, 1]), spring);
  return <motion.button ref={ref} style={{ scale, originY: 1 }} onClick={onClick} className="relative flex w-16 flex-col items-center py-2 text-xs">
    {active && <motion.span layoutId="pill" transition={spring} className="absolute inset-0 rounded-2xl bg-black/10 dark:bg-white/15" />}
    <Icon size={22} />{label}
  </motion.button>;
}

function GoogleSignIn({ onName }: { onName: (n: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const id = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  useEffect(() => {
    if (!id) return;
    const show = () => {
      const g = (window as any).google?.accounts.id;
      if (!g || !ref.current) return;
      g.initialize({ client_id: id, callback: (r: { credential: string }) => {
        const b = atob(r.credential.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"));
        onName(JSON.parse(new TextDecoder().decode(Uint8Array.from(b, c => c.charCodeAt(0)))).name);
      } });
      g.renderButton(ref.current, { theme: "outline", size: "large", shape: "pill", width: 280 });
    };
    if ((window as any).google) return show();
    const el = document.createElement("script");
    el.src = "https://accounts.google.com/gsi/client"; el.onload = show;
    document.head.appendChild(el);
    return () => { el.onload = null; };
  }, [id]);
  if (id) return <div ref={ref} className="flex justify-center" />;
  return <form className="space-y-2" onSubmit={ev => { ev.preventDefault(); const n = String(new FormData(ev.currentTarget).get("n")).trim(); if (n) onName(n); }}>
    <input name="n" required aria-label="Your name" placeholder="Your name" className="field" />
    <button className="btn w-full">Sign in</button>
  </form>;
}

export default function Page() {
  const [trip, setTrip] = useStored<Trip | null>("pathkind.trip", null);
  const [dark, setDark] = useStored("pathkind.dark", false);
  const [tab, setTab] = useState("home");
  const [day, setDay] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [tags, setTags] = useState<string[]>(TAG_NAMES);
  const [sheet, setSheet] = useState(false);
  const [mode, setMode] = useState("equal");
  const [who, setWho] = useState<string[]>([]);
  const [vals, setVals] = useState<Record<string, number>>({});
  const x = useMotionValue(Infinity);
  const [user, setUser] = useStored("pathkind.user", "");
  const [peek, setPeek] = useState(false);
  const [install, setInstall] = useState<any>(null);
  useEffect(() => {
    const save = (e: Event) => { e.preventDefault(); setInstall(e); };
    window.addEventListener("beforeinstallprompt", save);
    return () => window.removeEventListener("beforeinstallprompt", save);
  }, []);
  const [place, setPlace] = useState("Rishikesh");
  const showTrip = () => { setPeek(true); setDay(1); setTimeout(() => document.getElementById("result")?.scrollIntoView({ behavior: "smooth" }), 100); };
  const [dates, setDates] = useState(["", ""]);
  useEffect(() => { setDates([0, 1].map(n => new Date(Date.now() + n * 864e5).toLocaleDateString("en-CA"))); }, []);
  useEffect(() => { document.documentElement.classList.toggle("dark", dark); }, [dark]);

  async function run(job: () => Promise<void>) {
    setBusy(true); setError("");
    try { await job(); } catch (e) { setError(e instanceof TypeError ? "Couldn’t reach the map service. Check your connection." : (e as Error).message); }
    setBusy(false);
  }
  function create(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const f = Object.fromEntries(new FormData(ev.currentTarget)) as Record<string, string>;
    const days = Math.round((Date.parse(f.end) - Date.parse(f.start)) / 864e5) + 1;
    if (!(days >= 1 && days <= 92)) return setError("Choose an end date within 3 months of the start.");
    if (!tags.length) return setError("Choose at least one interest.");
    if (trip && !confirm("Replace your saved trip and its expenses?")) return;
    const budget = +f.budget, size = +f.size;
    const perDay = f.mood === "Student Budget Trip" || budget / size / days < 1500 ? 3 : 4;
    const pace = days > 14 ? 2 : perDay;
    run(async () => {
      const stops = await generate(f.dest, days, f.mood, tags, pace);
      setTrip({ dest: f.dest, start: f.start, days, budget, size, mood: f.mood, stops, members: [], expenses: [] });
      showTrip();
    });
  }
  const up = (p: Partial<Trip>) => setTrip(t => t && { ...t, ...p });
  const d = trip ? Math.min(day, trip.days) : 1;
  const stops = trip?.stops.filter(s => s.day === d) ?? [];
  const setStops = (next: typeof stops) => up({ stops: [...trip!.stops.filter(s => s.day !== d), ...next] });
  const move = (i: number, by: number) => { const n = [...stops]; [n[i], n[i + by]] = [n[i + by], n[i]]; setStops(n); };
  const bal = trip ? settle(trip) : null;
  const total = trip?.expenses.reduce((s, e) => s + e.amount, 0) ?? 0;

  function addExpense(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const f = Object.fromEntries(new FormData(ev.currentTarget)) as Record<string, string>;
    const amount = Math.round(+f.amount * 100), shares = split(amount, who, mode, vals);
    if (!shares) return setError(mode === "percent" ? "Percentages must add to 100." : mode === "exact" ? "Exact amounts must add to the total." : "Enter an amount and choose who took part.");
    const e: Expense = { id: uid(), title: f.title, cat: f.cat, payer: f.payer, amount, shares };
    up({ expenses: [...trip!.expenses, e] }); setSheet(false); setError("");
  }

  return <main className={`mx-auto max-w-md space-y-4 px-4 pb-32 pt-[max(1rem,env(safe-area-inset-top))]`}>
    <div aria-hidden className="fly"><Plane size={56} fill="currentColor" /></div>
    <header className="flex items-center justify-between gap-4 py-2">
      <h1 className="text-2xl font-bold">PathKind</h1>
      <button aria-label="Toggle dark mode" className="icon" onClick={() => setDark(!dark)}>{dark ? <Sun /> : <Moon />}</button>
    </header>
    {error && !sheet && <p role="alert" className="glass text-red-600 dark:text-red-300">{error}</p>}

    {tab === "home" && <>
      <section className="hero relative flex min-h-[78vh] flex-col justify-end overflow-hidden rounded-3xl p-5 text-white">
        <span className="bubble b0">Plan together</span><span className="bubble b1">Split fairly</span>
        <svg aria-hidden viewBox="0 0 300 80" className="w-full"><path className="trail" d="M10 65 C80 5 140 90 200 40 S270 20 290 15" fill="none" stroke="white" strokeWidth="3" strokeDasharray="7 7" /><circle cx="10" cy="65" r="7" fill="#c6e52f" /><circle cx="290" cy="15" r="7" fill="#c6e52f" /></svg>
        <h2 className="text-5xl font-semibold leading-[1.05] tracking-tight"><em className="serif font-normal">Wander</em> with friends, settle up <em className="serif font-normal">without fuss</em></h2>
        <p className="my-3 text-white/90">Plan the days, map the stops and split the bill.</p>
        <button className="cta self-start" onClick={() => document.getElementById("plan")?.scrollIntoView({ behavior: "smooth" })}><span>↗</span>Plan a trip</button>
      </section>
      <section className="glass space-y-3">
        <h3 className="text-lg font-semibold">Try a demo trip</h3>
        <select aria-label="Demo destination" className="field" value={place} onChange={e => setPlace(e.target.value)}>{DEMO_NAMES.map(n => <option key={n}>{n}</option>)}</select>
        <button className="cta w-full justify-center !py-3" onClick={() => { if (trip && !confirm("Replace your saved trip with the demo?")) return; setTrip(demo(place)); setError(""); showTrip(); }}>{user ? "Show demo" : "Show demo without signing in"}</button>
      </section>
      {!user && <section className="glass space-y-2 text-center"><GoogleSignIn onName={setUser} /></section>}
      <form id="plan" onSubmit={create} className="glass grid scroll-mt-4 grid-cols-2 gap-3 text-sm">
        <h3 className="serif col-span-2 text-xl">Design your own trip</h3>
        <label className="col-span-2">Destination<input name="dest" required className="field" placeholder="Jaipur" /></label>
        <label>Start<input key={dates[0]} defaultValue={dates[0]} name="start" type="date" required className="field" /></label>
        <label>End<input key={dates[1]} defaultValue={dates[1]} name="end" type="date" required className="field" /></label>
        <label>Budget (₹)<input name="budget" type="number" min="1" defaultValue="10000" required className="field" /></label>
        <label>People<input name="size" type="number" min="1" defaultValue="4" required className="field" /></label>
        <label className="col-span-2">Occasion<select name="mood" className="field">{Object.keys(MOODS).map(m => <option key={m}>{m}</option>)}</select></label>
        <div className="col-span-2 flex flex-wrap gap-2">{TAG_NAMES.map(t => <button type="button" key={t} aria-pressed={tags.includes(t)} onClick={() => setTags(tags.includes(t) ? tags.filter(y => y !== t) : [...tags, t])} className={`rounded-full border px-3 py-1 ${tags.includes(t) ? "border-[#10262a] bg-[#10262a] text-white" : "border-slate-400"}`}>{t}</button>)}</div>
        <button className="btn col-span-2" disabled={busy}>{busy ? "Finding places…" : "Plan my trip"}</button>
      </form>
    </>}

    {tab !== "home" && tab !== "settings" && !trip && <p className="glass">No trip yet. Open Plan to create one or load the demo.</p>}

    {trip && (tab === "days" || tab === "map" || (tab === "home" && peek)) && <>
      <h2 id="result" className="scroll-mt-4 font-semibold">{trip.dest}, {trip.mood.toLowerCase()}</h2>
      <div className="flex gap-2 overflow-x-auto">{Array.from({ length: trip.days }, (_, i) => <button key={i} onClick={() => setDay(i + 1)} className={`rounded-full px-4 py-1 ${d === i + 1 ? "bg-[#10262a] text-white dark:bg-[#f28c28] dark:text-black" : "bg-black/5 dark:bg-white/10"}`}>Day {i + 1}</button>)}</div>
      <button className="btn flex items-center gap-2" disabled={stops.length < 3} onClick={() => setStops(optimise(stops))}><Route size={18} />Optimise route</button>
    </>}

    {trip && (tab === "map" || (tab === "home" && peek)) && (stops.length ? <RouteMap stops={stops} /> : <p className="glass">Add a stop to see this day’s map.</p>)}

    {trip && (tab === "days" || (tab === "home" && peek)) && <>
      <LayoutGroup><ul className="space-y-2"><AnimatePresence initial={false}>{stops.map((s, i) =>
        <motion.li layout key={s.id} exit={{ opacity: 0, scale: 0.9 }} transition={spring} className="glass ticket flex items-center gap-2 !px-6">
          <span className="pin h-7 w-7 shrink-0">{i + 1}</span>
          <div className="min-w-0 flex-1"><p className="font-medium">{s.name}</p><p className="text-xs opacity-70">{s.tag}</p></div>
          <button aria-label="Move up" className="icon" disabled={!i} onClick={() => move(i, -1)}><ArrowUp size={18} /></button>
          <button aria-label="Move down" className="icon" disabled={i === stops.length - 1} onClick={() => move(i, 1)}><ArrowDown size={18} /></button>
          <button aria-label="Remove stop" className="icon" onClick={() => setStops(stops.filter(y => y.id !== s.id))}><Trash2 size={18} /></button>
        </motion.li>)}</AnimatePresence></ul></LayoutGroup>
      <form className="flex gap-2" onSubmit={ev => { ev.preventDefault(); const form = ev.currentTarget, name = String(new FormData(form).get("stop")); run(async () => { const c = await geocode(`${name}, ${trip.dest}`); setStops([...stops, { id: uid(), day: d, name, tag: "Added by you", ...c }]); form.reset(); }); }}>
        <input name="stop" required aria-label="Place name" className="field" placeholder="Add a place" /><button className="btn" disabled={busy}>Add</button>
      </form>
    </>}

    {trip && bal && tab === "money" && <>
      <section className="glass">
        <p className="text-3xl font-bold">{money(total)}</p>
        <p className="text-sm">of {money(trip.budget * 100)} budget{trip.members.length > 0 && `, average ${money(Math.round(total / trip.members.length))} each`}</p>
        <ul className="mt-3">{trip.members.map(m => <li key={m} className="flex justify-between py-1"><span>{m}</span><span className="text-sm">share {money(trip.expenses.reduce((s, e) => s + (e.shares[m] || 0), 0))}, {bal.net[m] >= 0 ? "gets back " : "owes "}{money(Math.abs(bal.net[m]))}</span></li>)}</ul>
        <form className="mt-2 flex gap-2" onSubmit={ev => { ev.preventDefault(); const n = String(new FormData(ev.currentTarget).get("m")).trim(); if (n && !trip.members.includes(n)) up({ members: [...trip.members, n] }); ev.currentTarget.reset(); }}>
          <input name="m" required aria-label="Friend’s name" className="field" placeholder="Friend’s name" /><button className="btn">Add</button>
        </form>
      </section>
      <section className="glass"><h2 className="font-semibold">Who owes whom</h2>{bal.pays.length ? bal.pays.map(p => <p key={p.from + p.to} className="py-1">{p.from} pays {p.to} {money(p.amt)}</p>) : <p>Everyone is settled up.</p>}</section>
      <button className="btn w-full" disabled={!trip.members.length} onClick={() => { setWho(trip.members); setVals({}); setMode("equal"); setError(""); setSheet(true); }}>Add expense</button>
      {trip.expenses.map(e => <div key={e.id} className="glass ticket flex items-center justify-between !px-6"><div><p>{e.title}</p><p className="text-xs opacity-70">{e.cat}, paid by {e.payer}</p></div><span className="flex items-center">{money(e.amount)}<button aria-label="Delete expense" className="icon" onClick={() => up({ expenses: trip.expenses.filter(y => y.id !== e.id) })}><Trash2 size={16} /></button></span></div>)}
    </>}

    {tab === "settings" && <>
      <section className="glass space-y-3">
        <h2 className="text-xl font-semibold">{user ? `Signed in as ${user}` : "Sign in"}</h2>
        {user ? <button className="btn" onClick={() => setUser("")}>Sign out</button> : <GoogleSignIn onName={setUser} />}
        <p className="text-sm">Trips are saved on this device only.</p>
      </section>
      <section className="glass space-y-3">
        <h2 className="text-xl font-semibold">Settings</h2>
        <button className="btn w-full" onClick={() => setDark(!dark)}>{dark ? "Use light mode" : "Use dark mode"}</button>
        <button className="btn w-full" disabled={!trip} onClick={() => { if (confirm("Delete the saved trip and expenses?")) { setTrip(null); setPeek(false); } }}>Delete saved trip</button>
      </section>
    </>}

    {(tab === "home" || tab === "settings") && <section className="glass space-y-2">
      <h2 className="text-lg font-semibold">Get the app</h2>
      {install && <button className="btn w-full" onClick={() => { install.prompt(); setInstall(null); }}>Install on this device</button>}
      <p className="text-sm"><b>Android:</b> open this site in Chrome, tap the ⋮ menu, then “Add to Home screen” or “Install app”.</p>
      <p className="text-sm"><b>iPhone:</b> open this site in Safari, tap Share, then “Add to Home Screen”.</p>
    </section>}

    <AnimatePresence>{sheet && trip && <motion.div className="fixed inset-0 z-30 flex items-end justify-center bg-black/40 sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.form onSubmit={addExpense} initial={{ y: 300 }} animate={{ y: 0 }} exit={{ y: 300 }} transition={spring} className="glass max-h-[90vh] w-full max-w-md space-y-2 overflow-y-auto !bg-white/95 dark:!bg-slate-900/95">
        <input name="title" required aria-label="Title" placeholder="What was it for?" className="field" />
        <input name="amount" type="number" step="0.01" min="0.01" required aria-label="Amount" placeholder="Amount (₹)" className="field" />
        <select name="cat" aria-label="Category" className="field">{["Transport", "Food", "Tickets", "Shopping", "Stay"].map(c => <option key={c}>{c}</option>)}</select>
        <label className="block text-sm">Paid by<select name="payer" className="field">{trip.members.map(m => <option key={m}>{m}</option>)}</select></label>
        <label className="block text-sm">Split<select value={mode} onChange={e => setMode(e.target.value)} className="field"><option value="equal">Equally</option><option value="exact">Exact amounts</option><option value="percent">Percentages</option></select></label>
        {trip.members.map(m => <div key={m} className="flex items-center gap-2"><label className="flex-1"><input type="checkbox" checked={who.includes(m)} onChange={() => setWho(who.includes(m) ? who.filter(y => y !== m) : [...who, m])} /> {m}</label>{mode !== "equal" && who.includes(m) && <input type="number" step="0.01" min="0" aria-label={`${m}’s share`} className="field !w-28" onChange={e => setVals({ ...vals, [m]: +e.target.value })} />}</div>)}
        {error && <p role="alert" className="text-red-600">{error}</p>}
        <div className="flex gap-2"><button type="button" className="icon flex-1" onClick={() => { setSheet(false); setError(""); }}>Cancel</button><button className="btn flex-1">Save expense</button></div>
      </motion.form>
    </motion.div>}</AnimatePresence>

    <nav onPointerMove={e => e.pointerType === "mouse" && x.set(e.clientX)} onPointerLeave={() => x.set(Infinity)} className="glass fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 z-20 flex -translate-x-1/2 !p-1">
      {TABS.map(([id, Icon, label]) => <DockItem key={id} x={x} Icon={Icon} label={label} active={tab === id} onClick={() => { setTab(id); setError(""); }} />)}
    </nav>
  </main>;
}
