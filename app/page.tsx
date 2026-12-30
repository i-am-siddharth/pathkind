"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, MotionValue, useMotionValue, useSpring, useTransform } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Cake,
  Camera,
  Check,
  Compass,
  Download,
  Gamepad2,
  GraduationCap,
  Heart,
  Home,
  ListChecks,
  Loader2,
  LogOut,
  Map as MapIcon,
  MapPin,
  MoreVertical,
  Mountain,
  Palette,
  Route,
  Settings,
  Share,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Sun,
  Moon,
  Trash2,
  Trees,
  User,
  Users,
  Utensils,
  Wallet,
  Waves,
  Landmark,
  Droplets,
  IndianRupee,
  CalendarDays,
  LogIn,
} from "lucide-react";
import RouteMap from "@/components/Map";
import HeroFlight from "@/components/HeroFlight";
import { ConfirmDialog, CustomSelect, DateRangePicker, NumberStepper, SelectOption, ToggleSwitch } from "@/components/ui";
import { demo, DEMO_NAMES, Expense, generate, geocode, money, MOODS, optimise, settle, split, TAG_NAMES, Trip, uid, useStored } from "@/lib/logic";

const spring = { type: "spring", stiffness: 350, damping: 30 } as const;
const TABS = [
  ["home", Home, "Plan"],
  ["days", ListChecks, "Itinerary"],
  ["map", MapIcon, "Map"],
  ["money", Wallet, "Expenses"],
  ["settings", Settings, "Settings"],
] as const;

const DEMO_META: Record<string, { vibe: string; icon: React.ReactNode }> = {
  Rishikesh: { vibe: "River & trails", icon: <Waves size={16} /> },
  Goa: { vibe: "Coast & forts", icon: <Sun size={16} /> },
  Jaipur: { vibe: "Palaces & food", icon: <Landmark size={16} /> },
  Manali: { vibe: "Peaks & cafés", icon: <Mountain size={16} /> },
};

const MOOD_META: Record<string, { hint: string; icon: React.ReactNode }> = {
  "Casual Weekend": { hint: "Easy pace, local highlights", icon: <Compass size={15} /> },
  Birthday: { hint: "Fun spots, food & celebration", icon: <Cake size={15} /> },
  Anniversary: { hint: "Scenic views & cozy dining", icon: <Heart size={15} /> },
  Adventure: { hint: "Trails, thrills & outdoors", icon: <Mountain size={15} /> },
  "Family Outing": { hint: "All-ages sights & stops", icon: <Users size={15} /> },
  "Student Budget Trip": { hint: "High value, low spend", icon: <GraduationCap size={15} /> },
};

const TAG_ICONS: Record<string, React.ReactNode> = {
  Sightseeing: <Camera size={14} />,
  "Local Food": <Utensils size={14} />,
  Shopping: <ShoppingBag size={14} />,
  "Games & Arcades": <Gamepad2 size={14} />,
  "Trekking & Nature": <Trees size={14} />,
  "Water Parks": <Droplets size={14} />,
};

const EXPENSE_CATS: SelectOption[] = [
  { value: "Transport", label: "Transport" },
  { value: "Food", label: "Food" },
  { value: "Tickets", label: "Tickets" },
  { value: "Shopping", label: "Shopping" },
  { value: "Stay", label: "Stay" },
];

const SPLIT_MODES: SelectOption[] = [
  { value: "equal", label: "Equally", hint: "Divide evenly across selected" },
  { value: "exact", label: "Exact amounts", hint: "Enter each person’s ₹ share" },
  { value: "percent", label: "Percentages", hint: "Must total 100%" },
];

function DockItem({ x, Icon, label, active, onClick }: { x: MotionValue<number>; Icon: any; label: string; active: boolean; onClick: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const d = useTransform(x, v => {
    const b = ref.current?.getBoundingClientRect();
    return b ? v - b.x - b.width / 2 : 999;
  });
  const scale = useSpring(useTransform(d, [-100, 0, 100], [1, 1.3, 1]), spring);
  return (
    <motion.button ref={ref} style={{ scale, originY: 1 }} onClick={onClick} className="relative flex w-16 flex-col items-center gap-0.5 py-2 text-[11px] font-medium">
      {active && <motion.span layoutId="pill" transition={spring} className="absolute inset-0 rounded-full bg-white/15" />}
      <Icon size={20} strokeWidth={active ? 2.3 : 1.9} />
      <span className={active ? "text-white" : "text-white/75"}>{label}</span>
    </motion.button>
  );
}

function GoogleSignIn({ onName, compact = false }: { onName: (n: string) => void; compact?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const id = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  useEffect(() => {
    if (!id) return;
    const show = () => {
      const g = (window as any).google?.accounts.id;
      if (!g || !ref.current) return;
      g.initialize({
        client_id: id,
        callback: (r: { credential: string }) => {
          const b = atob(r.credential.split(".")[1].replace(/-/g, "+").replace(/_/g, "/"));
          onName(JSON.parse(new TextDecoder().decode(Uint8Array.from(b, c => c.charCodeAt(0)))).name);
        },
      });
      g.renderButton(ref.current, { theme: "outline", size: "large", shape: "pill", width: 280 });
    };
    if ((window as any).google) return show();
    const el = document.createElement("script");
    el.src = "https://accounts.google.com/gsi/client";
    el.onload = show;
    document.head.appendChild(el);
    return () => {
      el.onload = null;
    };
  }, [id, onName]);

  if (id) return <div ref={ref} className="flex justify-center" />;

  return (
    <form
      className={compact ? "flex items-center gap-2" : "flex flex-col gap-2.5 sm:flex-row"}
      onSubmit={ev => {
        ev.preventDefault();
        const n = String(new FormData(ev.currentTarget).get("n")).trim();
        if (n) onName(n);
      }}
    >
      <div className="relative flex-1">
        <User size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 opacity-45" />
        <input
          name="n"
          required
          aria-label="Your name"
          placeholder="Your name"
          autoComplete="name"
          className="field-modern h-11 !pl-10 text-sm"
        />
      </div>
      <button type="submit" className="btn flex h-11 shrink-0 items-center justify-center gap-1.5 !px-5 text-sm">
        <LogIn size={15} />
        <span>Sign in</span>
      </button>
    </form>
  );
}

function InstallCard({ install, onInstall }: { install: any; onInstall: () => void }) {
  return (
    <section className="glass-subtle space-y-3.5">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#10262a]/[0.08] text-[#10262a] dark:bg-[#f28c28]/15 dark:text-[#f5a454]">
          <Smartphone size={19} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[0.95rem] font-semibold">Install PathKind</h2>
          <p className="text-xs opacity-65">Quick home-screen access on any phone</p>
        </div>
        {install && (
          <button type="button" onClick={onInstall} className="btn flex shrink-0 items-center gap-1.5 !px-3.5 !py-2 text-xs">
            <Download size={14} />
            Install
          </button>
        )}
      </div>
      <div className="grid gap-2 text-xs sm:grid-cols-2">
        <div className="flex items-start gap-2.5 rounded-2xl border border-black/[0.06] bg-white/70 p-3 dark:border-white/[0.08] dark:bg-white/[0.04]">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
            <MoreVertical size={13} />
          </span>
          <p className="leading-relaxed opacity-80">
            <strong className="font-semibold text-[#10262a] dark:text-white">Android:</strong> Open in Chrome, tap ⋮ then “Add to Home screen”.
          </p>
        </div>
        <div className="flex items-start gap-2.5 rounded-2xl border border-black/[0.06] bg-white/70 p-3 dark:border-white/[0.08] dark:bg-white/[0.04]">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-sky-500/15 text-sky-700 dark:text-sky-300">
            <Share size={13} />
          </span>
          <p className="leading-relaxed opacity-80">
            <strong className="font-semibold text-[#10262a] dark:text-white">iPhone:</strong> Open in Safari, tap Share then “Add to Home Screen”.
          </p>
        </div>
      </div>
    </section>
  );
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
  const [place, setPlace] = useState("Rishikesh");
  const [budget, setBudget] = useState("10000");
  const [size, setSize] = useState(4);
  const [mood, setMood] = useState(Object.keys(MOODS)[0]);
  const [dates, setDates] = useState<[string, string]>(["", ""]);
  const [pendingConfirm, setPendingConfirm] = useState<{
    title: string;
    description: string;
    confirmLabel: string;
    destructive?: boolean;
    onConfirm: () => void;
  } | null>(null);

  useEffect(() => {
    const save = (e: Event) => {
      e.preventDefault();
      setInstall(e);
    };
    window.addEventListener("beforeinstallprompt", save);
    return () => window.removeEventListener("beforeinstallprompt", save);
  }, []);

  useEffect(() => {
    const fmt = (offset: number) => {
      const dt = new Date(Date.now() + offset * 864e5);
      return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
    };
    setDates([fmt(0), fmt(1)]);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  const showTrip = () => {
    setPeek(true);
    setDay(1);
    setTimeout(() => document.getElementById("result")?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  async function run(job: () => Promise<void>) {
    setBusy(true);
    setError("");
    try {
      await job();
    } catch (e) {
      setError(e instanceof TypeError ? "Couldn’t reach the map service. Check your connection." : (e as Error).message);
    }
    setBusy(false);
  }

  function doCreate(dest: string, start: string, end: string, days: number) {
    const budgetNum = +budget || 10000;
    const perDay = mood === "Student Budget Trip" || budgetNum / size / days < 1500 ? 3 : 4;
    const pace = days > 14 ? 2 : perDay;
    run(async () => {
      const stops = await generate(dest, days, mood, tags, pace);
      setTrip({ dest, start, days, budget: budgetNum, size, mood, stops, members: [], expenses: [] });
      showTrip();
    });
  }

  function create(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const f = Object.fromEntries(new FormData(ev.currentTarget)) as Record<string, string>;
    const start = f.start || dates[0];
    const end = f.end || dates[1];
    const days = Math.round((Date.parse(end) - Date.parse(start)) / 864e5) + 1;
    if (!(days >= 1 && days <= 92)) return setError("Choose an end date within 3 months of the start.");
    if (!tags.length) return setError("Choose at least one interest.");
    if (trip) {
      setPendingConfirm({
        title: "Replace saved trip?",
        description: `Creating a trip to ${f.dest} will replace your current ${trip.dest} itinerary and expenses.`,
        confirmLabel: "Replace trip",
        onConfirm: () => {
          setPendingConfirm(null);
          doCreate(f.dest, start, end, days);
        },
      });
      return;
    }
    doCreate(f.dest, start, end, days);
  }

  function loadDemo() {
    const apply = () => {
      setTrip(demo(place));
      setError("");
      showTrip();
    };
    if (trip) {
      setPendingConfirm({
        title: `Load ${place} demo?`,
        description: `This will replace your saved ${trip.dest} trip and its expenses.`,
        confirmLabel: "Load demo",
        onConfirm: () => {
          setPendingConfirm(null);
          apply();
        },
      });
      return;
    }
    apply();
  }

  const up = (p: Partial<Trip>) => setTrip(t => t && { ...t, ...p });
  const d = trip ? Math.min(day, trip.days) : 1;
  const stops = trip?.stops.filter(s => s.day === d) ?? [];
  const setStops = (next: typeof stops) => up({ stops: [...trip!.stops.filter(s => s.day !== d), ...next] });
  const move = (i: number, by: number) => {
    const n = [...stops];
    [n[i], n[i + by]] = [n[i + by], n[i]];
    setStops(n);
  };
  const bal = trip ? settle(trip) : null;
  const total = trip?.expenses.reduce((s, e) => s + e.amount, 0) ?? 0;

  const tripDaysPreview = useMemo(() => {
    if (!dates[0] || !dates[1]) return 0;
    return Math.max(0, Math.round((Date.parse(dates[1]) - Date.parse(dates[0])) / 864e5) + 1);
  }, [dates]);

  const budgetPerPerson = useMemo(() => {
    const b = +budget;
    if (!b || !size) return 0;
    return Math.round(b / size);
  }, [budget, size]);

  const moodOptions: SelectOption[] = useMemo(
    () => Object.keys(MOODS).map(m => ({ value: m, label: m, hint: MOOD_META[m]?.hint, icon: MOOD_META[m]?.icon })),
    []
  );

  function addExpense(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    const f = Object.fromEntries(new FormData(ev.currentTarget)) as Record<string, string>;
    const amount = Math.round(+f.amount * 100),
      shares = split(amount, who, mode, vals);
    if (!shares)
      return setError(
        mode === "percent"
          ? "Percentages must add to 100."
          : mode === "exact"
          ? "Exact amounts must add to the total."
          : "Enter an amount and choose who took part."
      );
    const e: Expense = { id: uid(), title: f.title, cat: f.cat, payer: f.payer, amount, shares };
    up({ expenses: [...trip!.expenses, e] });
    setSheet(false);
    setError("");
  }

  return (
    <main className="mx-auto max-w-md space-y-5 px-4 pb-32 pt-[max(1rem,env(safe-area-inset-top))]">
      <header className="flex items-center justify-between gap-4 py-1.5">
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#10262a] text-[#f28c28] shadow-sm dark:bg-[#f28c28] dark:text-[#1d1205]">
            <Compass size={17} strokeWidth={2.4} />
          </span>
          PathKind
        </h1>
        <button aria-label="Toggle dark mode" className="icon border border-black/[0.06] bg-white/60 dark:border-white/10 dark:bg-white/[0.07]" onClick={() => setDark(!dark)}>
          {dark ? <Sun size={19} /> : <Moon size={19} />}
        </button>
      </header>

      {error && !sheet && (
        <p role="alert" className="glass border-red-500/30 bg-red-500/10 !py-3 text-sm font-medium text-red-700 dark:border-red-400/30 dark:bg-red-500/15 dark:text-red-200">
          {error}
        </p>
      )}

      {tab === "home" && (
        <>
          {/* Hero card with curved flight animation strictly clipped inside */}
          <section className="hero relative flex min-h-[76vh] flex-col justify-end overflow-hidden rounded-[2rem] p-5 text-white shadow-xl shadow-slate-900/20 dark:shadow-black/45">
            <HeroFlight />
            <span className="bubble b0">Plan together</span>
            <span className="bubble b1">Split fairly</span>
            <svg aria-hidden viewBox="0 0 300 72" className="mb-1 w-full opacity-95">
              <path className="trail" d="M10 58 C80 8 145 80 205 34 S270 18 290 14" fill="none" stroke="white" strokeWidth="2.5" strokeDasharray="6 6" strokeLinecap="round" />
              <circle cx="10" cy="58" r="6.5" fill="#c6e52f" />
              <circle cx="290" cy="14" r="6.5" fill="#c6e52f" />
            </svg>
            <h2 className="text-[2.75rem] font-semibold leading-[1.04] tracking-tight">
              <em className="serif font-normal">Wander</em> with friends, settle up <em className="serif font-normal">without fuss</em>
            </h2>
            <p className="mb-5 mt-3 text-[0.95rem] text-white/85">Plan the days, map the stops and split the bill.</p>
            <button type="button" className="cta self-start" onClick={() => document.getElementById("plan")?.scrollIntoView({ behavior: "smooth" })}>
              <span>
                <ArrowUpRight size={19} strokeWidth={2.3} />
              </span>
              Plan a trip
            </button>
          </section>

          {/* Try a demo trip — visual 2×2 destination picker card */}
          <section className="glass-subtle space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-[#f28c28]/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#b35c0a] dark:text-[#ffb468]">
                  <Sparkles size={11} /> Instant preview
                </span>
                <h3 className="text-lg font-semibold tracking-tight">Try a demo trip</h3>
              </div>
              <span className="text-xs opacity-55">{DEMO_NAMES.length} ready</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Choose demo destination">
              {DEMO_NAMES.map(name => {
                const active = place === name;
                const meta = DEMO_META[name];
                return (
                  <button
                    key={name}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setPlace(name)}
                    className={`group relative flex flex-col items-start gap-2 rounded-2xl border p-3.5 text-left transition-all active:scale-[0.97] ${
                      active
                        ? "border-[#10262a] bg-[#10262a] text-white shadow-md dark:border-[#f28c28]/70 dark:bg-[#f28c28]/15 dark:text-white"
                        : "border-black/[0.08] bg-white/75 text-[#10262a] hover:border-black/20 dark:border-white/[0.09] dark:bg-white/[0.04] dark:text-[#eef6f3] dark:hover:border-white/20"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span
                        className={`grid h-8 w-8 place-items-center rounded-xl transition-colors ${
                          active
                            ? "bg-white/15 text-[#f28c28] dark:bg-[#f28c28]/25 dark:text-[#ffb468]"
                            : "bg-black/[0.05] text-[#10262a]/75 dark:bg-white/10 dark:text-[#eef6f3]/75"
                        }`}
                      >
                        {meta?.icon ?? <MapPin size={16} />}
                      </span>
                      {active && (
                        <span className="grid h-5 w-5 place-items-center rounded-full bg-[#f28c28] text-[#1d1205]">
                          <Check size={12} strokeWidth={3} />
                        </span>
                      )}
                    </div>
                    <div>
                      <span className="block text-sm font-semibold leading-tight">{name}</span>
                      <span className={`mt-0.5 block text-[11px] ${active ? "text-white/70" : "opacity-55"}`}>{meta?.vibe}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3 pt-0.5">
              <span className="text-xs opacity-60">{user ? "2-day sample itinerary" : "No sign-in needed"}</span>
              <button type="button" onClick={loadDemo} className="btn flex items-center gap-1.5 !px-5 !py-2.5 text-sm">
                Explore {place}
                <ArrowRight size={15} />
              </button>
            </div>
          </section>

          {/* Compact inline sign-in banner */}
          {!user && (
            <section className="glass-subtle space-y-3">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#1b5a58] to-[#f28c28] text-white shadow-sm">
                  <User size={16} />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold leading-tight">Personalize your trips</p>
                  <p className="text-xs opacity-60">Stored locally on this device only</p>
                </div>
              </div>
              <GoogleSignIn onName={setUser} compact />
            </section>
          )}

          {/* Editorial Trip Builder Card */}
          <form id="plan" onSubmit={create} className="glass scroll-mt-4 space-y-5">
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#b35c0a] dark:text-[#f5a454]">Custom itinerary</p>
                <h3 className="serif mt-0.5 text-[2rem] leading-none">Design your own trip</h3>
              </div>
              {tripDaysPreview > 0 && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-black/[0.06] px-2.5 py-1 text-xs font-medium dark:bg-white/10">
                  <CalendarDays size={13} className="opacity-70" />
                  {tripDaysPreview}d · {size}p
                </span>
              )}
            </div>

            <div className="space-y-4">
              {/* Destination */}
              <div>
                <label htmlFor="dest-input" className="mb-1.5 block text-xs font-medium tracking-wide text-[#10262a]/70 dark:text-[#eef6f3]/70">
                  Destination
                </label>
                <div className="relative">
                  <MapPin size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 opacity-50" />
                  <input
                    id="dest-input"
                    name="dest"
                    required
                    className="field-modern h-12 !pl-10 font-medium"
                    placeholder="Jaipur, Goa, Udaipur…"
                  />
                </div>
              </div>

              {/* Unified custom date range picker */}
              <DateRangePicker
                start={dates[0]}
                end={dates[1]}
                onChange={(s, e) => setDates([s, e])}
              />

              {/* Budget & People */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="budget-input" className="mb-1.5 block text-xs font-medium tracking-wide text-[#10262a]/70 dark:text-[#eef6f3]/70">
                    Total budget
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 opacity-60">
                      <IndianRupee size={15} />
                    </span>
                    <input
                      id="budget-input"
                      name="budget"
                      type="number"
                      inputMode="numeric"
                      min="1"
                      value={budget}
                      onChange={e => setBudget(e.target.value)}
                      required
                      className="field-modern h-12 !pl-9 font-semibold tabular-nums"
                    />
                  </div>
                  {budgetPerPerson > 0 && (
                    <p className="mt-1 text-[11px] opacity-55">
                      ≈ ₹{budgetPerPerson.toLocaleString("en-IN")} / person
                    </p>
                  )}
                </div>
                <NumberStepper label="Travelers" name="size" value={size} min={1} max={30} onChange={setSize} />
              </div>

              {/* Occasion custom select */}
              <CustomSelect label="Occasion" name="mood" options={moodOptions} value={mood} onChange={setMood} />

              {/* Interests pills */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-medium tracking-wide text-[#10262a]/70 dark:text-[#eef6f3]/70">Interests</span>
                  <span className="text-[11px] opacity-55">{tags.length} selected</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {TAG_NAMES.map(t => {
                    const active = tags.includes(t);
                    return (
                      <button
                        type="button"
                        key={t}
                        aria-pressed={active}
                        onClick={() => setTags(active ? tags.filter(y => y !== t) : [...tags, t])}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all active:scale-95 ${
                          active
                            ? "border-[#10262a] bg-[#10262a] text-white shadow-sm dark:border-[#f28c28] dark:bg-[#f28c28] dark:text-[#1d1205]"
                            : "border-black/[0.12] bg-white/60 text-[#10262a]/80 hover:border-black/25 dark:border-white/15 dark:bg-white/[0.04] dark:text-[#eef6f3]/75 dark:hover:border-white/30"
                        }`}
                      >
                        <span className={active ? "opacity-100" : "opacity-65"}>{TAG_ICONS[t]}</span>
                        {t}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="btn flex h-12 w-full items-center justify-center gap-2 text-[0.95rem] shadow-lg shadow-[#10262a]/15 dark:shadow-[#f28c28]/20"
            >
              {busy ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Finding best places…
                </>
              ) : (
                <>
                  <Compass size={18} />
                  Plan my trip
                </>
              )}
            </button>
          </form>
        </>
      )}

      {tab !== "home" && tab !== "settings" && !trip && (
        <section className="glass-subtle space-y-3 py-8 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-black/[0.06] dark:bg-white/10">
            <Compass size={22} className="opacity-70" />
          </span>
          <div>
            <p className="font-semibold">No trip yet</p>
            <p className="mt-0.5 text-sm opacity-65">Open Plan to create one or try a demo destination.</p>
          </div>
          <button type="button" onClick={() => setTab("home")} className="btn-soft">
            Go to Plan
          </button>
        </section>
      )}

      {trip && (tab === "days" || tab === "map" || (tab === "home" && peek)) && (
        <>
          <div className="flex items-center justify-between gap-2">
            <h2 id="result" className="scroll-mt-4 text-lg font-semibold">
              {trip.dest}, <span className="font-normal opacity-75">{trip.mood.toLowerCase()}</span>
            </h2>
            <button className="btn-soft flex items-center gap-1.5 !px-3.5 !py-1.5 text-xs" disabled={stops.length < 3} onClick={() => setStops(optimise(stops))}>
              <Route size={14} /> Optimise
            </button>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {Array.from({ length: trip.days }, (_, i) => (
              <button
                key={i}
                onClick={() => setDay(i + 1)}
                className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  d === i + 1 ? "bg-[#10262a] text-white dark:bg-[#f28c28] dark:text-[#1d1205]" : "bg-black/5 hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/15"
                }`}
              >
                Day {i + 1}
              </button>
            ))}
          </div>
        </>
      )}

      {trip && (tab === "map" || (tab === "home" && peek)) && (stops.length ? <RouteMap stops={stops} /> : <p className="glass-subtle text-sm opacity-75">Add a stop to see this day’s map.</p>)}

      {trip && (tab === "days" || (tab === "home" && peek)) && (
        <>
          <LayoutGroup>
            <ul className="space-y-2">
              <AnimatePresence initial={false}>
                {stops.map((s, i) => (
                  <motion.li layout key={s.id} exit={{ opacity: 0, scale: 0.9 }} transition={spring} className="glass-subtle ticket flex items-center gap-2 !px-6 !py-3.5">
                    <span className="pin h-7 w-7 shrink-0 text-xs">{i + 1}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{s.name}</p>
                      <p className="text-xs opacity-65">{s.tag}</p>
                    </div>
                    <button aria-label="Move up" className="icon" disabled={!i} onClick={() => move(i, -1)}>
                      <ArrowUp size={17} />
                    </button>
                    <button aria-label="Move down" className="icon" disabled={i === stops.length - 1} onClick={() => move(i, 1)}>
                      <ArrowDown size={17} />
                    </button>
                    <button aria-label="Remove stop" className="icon" onClick={() => setStops(stops.filter(y => y.id !== s.id))}>
                      <Trash2 size={17} />
                    </button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </LayoutGroup>
          <form
            className="flex gap-2"
            onSubmit={ev => {
              ev.preventDefault();
              const form = ev.currentTarget,
                name = String(new FormData(form).get("stop"));
              run(async () => {
                const c = await geocode(`${name}, ${trip.dest}`);
                setStops([...stops, { id: uid(), day: d, name, tag: "Added by you", ...c }]);
                form.reset();
              });
            }}
          >
            <input name="stop" required aria-label="Place name" className="field-modern h-11" placeholder="Add a place" />
            <button className="btn h-11 shrink-0 !px-5 text-sm" disabled={busy}>
              Add
            </button>
          </form>
        </>
      )}

      {trip && bal && tab === "money" && (
        <>
          <section className="glass space-y-2">
            <p className="text-3xl font-bold tracking-tight">{money(total)}</p>
            <p className="text-sm opacity-75">
              of {money(trip.budget * 100)} budget{trip.members.length > 0 && ` · avg ${money(Math.round(total / trip.members.length))} each`}
            </p>
            <ul className="mt-3 divide-y divide-black/[0.06] dark:divide-white/[0.08]">
              {trip.members.map(m => (
                <li key={m} className="flex justify-between py-2 text-sm">
                  <span className="font-medium">{m}</span>
                  <span className="opacity-75">
                    share {money(trip.expenses.reduce((s, e) => s + (e.shares[m] || 0), 0))},{" "}
                    <span className={bal.net[m] >= 0 ? "font-semibold text-emerald-700 dark:text-emerald-300" : "font-semibold text-amber-700 dark:text-amber-300"}>
                      {bal.net[m] >= 0 ? "gets " : "owes "}
                      {money(Math.abs(bal.net[m]))}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            <form
              className="mt-3 flex gap-2"
              onSubmit={ev => {
                ev.preventDefault();
                const n = String(new FormData(ev.currentTarget).get("m")).trim();
                if (n && !trip.members.includes(n)) up({ members: [...trip.members, n] });
                ev.currentTarget.reset();
              }}
            >
              <input name="m" required aria-label="Friend’s name" className="field-modern h-11" placeholder="Friend’s name" />
              <button className="btn h-11 shrink-0 !px-5 text-sm">Add</button>
            </form>
          </section>
          <section className="glass-subtle space-y-1.5">
            <h2 className="font-semibold">Who owes whom</h2>
            {bal.pays.length ? (
              bal.pays.map(p => (
                <p key={p.from + p.to} className="py-1 text-sm">
                  <span className="font-medium">{p.from}</span> pays <span className="font-medium">{p.to}</span>{" "}
                  <span className="font-semibold text-[#10262a] dark:text-[#ffb468]">{money(p.amt)}</span>
                </p>
              ))
            ) : (
              <p className="text-sm opacity-70">Everyone is settled up.</p>
            )}
          </section>
          <button
            className="btn h-12 w-full"
            disabled={!trip.members.length}
            onClick={() => {
              setWho(trip.members);
              setVals({});
              setMode("equal");
              setError("");
              setSheet(true);
            }}
          >
            Add expense
          </button>
          {trip.expenses.map(e => (
            <div key={e.id} className="glass-subtle ticket flex items-center justify-between !px-6 !py-3.5">
              <div>
                <p className="font-medium">{e.title}</p>
                <p className="text-xs opacity-65">
                  {e.cat} · paid by {e.payer}
                </p>
              </div>
              <span className="flex items-center gap-1 font-semibold tabular-nums">
                {money(e.amount)}
                <button aria-label="Delete expense" className="icon" onClick={() => up({ expenses: trip.expenses.filter(y => y.id !== e.id) })}>
                  <Trash2 size={16} />
                </button>
              </span>
            </div>
          ))}
        </>
      )}

      {/* Redesigned Settings Tab */}
      {tab === "settings" && (
        <>
          {/* Profile Card */}
          <section className="glass-subtle space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#1b5a58] to-[#f28c28] text-lg font-bold text-white shadow-md">
                {user ? user.trim().charAt(0).toUpperCase() : <User size={21} />}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-base font-semibold">{user || "Guest traveler"}</h2>
                <p className="flex items-center gap-1.5 text-xs opacity-65">
                  <span className={`inline-block h-1.5 w-1.5 rounded-full ${user ? "bg-emerald-400" : "bg-amber-400"}`} />
                  {user ? "Signed in · saved on this device" : "Sign in to label your expenses"}
                </p>
              </div>
              {user && (
                <button type="button" onClick={() => setUser("")} className="btn-soft flex shrink-0 items-center gap-1.5 !px-3.5 !py-2 text-xs">
                  <LogOut size={14} />
                  Sign out
                </button>
              )}
            </div>
            {!user && <GoogleSignIn onName={setUser} compact />}
          </section>

          {/* Preferences Grouped List Card */}
          <section className="glass-subtle !p-0 overflow-hidden">
            <div className="border-b border-black/[0.06] px-5 py-3 dark:border-white/[0.07]">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] opacity-55">Preferences</h2>
            </div>

            <div className="divide-y divide-black/[0.06] dark:divide-white/[0.07]">
              {/* Appearance toggle row */}
              <div className="flex items-center justify-between gap-4 px-5 py-4">
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#10262a]/[0.07] text-[#10262a] dark:bg-[#f28c28]/15 dark:text-[#f5a454]">
                    <Palette size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">Appearance</p>
                    <p className="truncate text-xs opacity-60">{dark ? "Dark mode active" : "Light mode active"}</p>
                  </div>
                </div>
                <ToggleSwitch checked={dark} onChange={setDark} label="Toggle dark mode" />
              </div>

              {/* Saved trip data row */}
              <div className="flex items-center justify-between gap-4 px-5 py-4">
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-red-500/10 text-red-600 dark:bg-red-500/15 dark:text-red-300">
                    <Trash2 size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">Saved trip data</p>
                    <p className="truncate text-xs opacity-60">
                      {trip ? `${trip.dest} · ${trip.days}d · ${trip.expenses.length} expenses` : "No trip saved right now"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled={!trip}
                  onClick={() => {
                    if (!trip) return;
                    setPendingConfirm({
                      title: "Delete saved trip?",
                      description: `This removes ${trip.dest}, all stops, and ${trip.expenses.length} expense(s) from this device.`,
                      confirmLabel: "Delete",
                      destructive: true,
                      onConfirm: () => {
                        setPendingConfirm(null);
                        setTrip(null);
                        setPeek(false);
                      },
                    });
                  }}
                  className="btn-danger-soft shrink-0 !px-3.5 !py-2 text-xs"
                >
                  Delete
                </button>
              </div>
            </div>
          </section>
        </>
      )}

      {(tab === "home" || tab === "settings") && (
        <InstallCard
          install={install}
          onInstall={() => {
            install?.prompt();
            setInstall(null);
          }}
        />
      )}

      {tab === "settings" && (
        <p className="px-2 pt-1 text-center text-[11px] leading-relaxed opacity-45">
          PathKind · All trips stay private on this device. Maps powered by OpenStreetMap & OSRM.
        </p>
      )}

      {/* Add Expense Sheet */}
      <AnimatePresence>
        {sheet && trip && (
          <motion.div
            className="fixed inset-0 z-40 flex items-end justify-center bg-black/50 backdrop-blur-sm sm:items-center sm:p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={e => {
              if (e.target === e.currentTarget) {
                setSheet(false);
                setError("");
              }
            }}
          >
            <motion.form
              onSubmit={addExpense}
              initial={{ y: 260, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 260, opacity: 0 }}
              transition={spring}
              className="max-h-[90vh] w-full max-w-md space-y-3.5 overflow-y-auto rounded-t-3xl border border-black/10 bg-[#f8fafb] p-5 text-[#10262a] shadow-2xl dark:border-white/[0.12] dark:bg-[#0d2125] dark:text-[#eef6f3] sm:rounded-3xl"
            >
              <h3 className="serif text-2xl leading-none">Add expense</h3>
              <input name="title" required aria-label="Title" placeholder="What was it for?" className="field-modern h-11" />
              <div className="relative">
                <IndianRupee size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 opacity-55" />
                <input
                  name="amount"
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  aria-label="Amount"
                  placeholder="Amount"
                  className="field-modern h-11 !pl-9 tabular-nums"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <CustomSelect label="Category" name="cat" options={EXPENSE_CATS} defaultValue="Transport" />
                <CustomSelect
                  label="Paid by"
                  name="payer"
                  options={trip.members.map(m => ({ value: m, label: m }))}
                  defaultValue={trip.members[0]}
                />
              </div>
              <CustomSelect label="Split" options={SPLIT_MODES} value={mode} onChange={setMode} />
              <div className="space-y-2 rounded-2xl border border-black/[0.07] bg-white/60 p-3 dark:border-white/[0.08] dark:bg-white/[0.04]">
                {trip.members.map(m => {
                  const checked = who.includes(m);
                  return (
                    <div key={m} className="flex items-center gap-2">
                      <label className="flex flex-1 cursor-pointer items-center gap-2.5 py-1 text-sm">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => setWho(checked ? who.filter(y => y !== m) : [...who, m])}
                          className="h-4 w-4 rounded accent-[#f28c28]"
                        />
                        <span>{m}</span>
                      </label>
                      {mode !== "equal" && checked && (
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          aria-label={`${m}’s share`}
                          placeholder={mode === "percent" ? "%" : "₹"}
                          className="field-modern !w-28 !py-1.5 text-sm tabular-nums"
                          onChange={e => setVals({ ...vals, [m]: +e.target.value })}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
              {error && (
                <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-300">
                  {error}
                </p>
              )}
              <div className="flex gap-2.5 pt-1">
                <button
                  type="button"
                  className="btn-soft flex-1 !py-2.5"
                  onClick={() => {
                    setSheet(false);
                    setError("");
                  }}
                >
                  Cancel
                </button>
                <button className="btn flex-1 !py-2.5">Save expense</button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Custom Confirm Dialog */}
      <ConfirmDialog
        open={Boolean(pendingConfirm)}
        title={pendingConfirm?.title ?? ""}
        description={pendingConfirm?.description ?? ""}
        confirmLabel={pendingConfirm?.confirmLabel}
        destructive={pendingConfirm?.destructive}
        onCancel={() => setPendingConfirm(null)}
        onConfirm={() => pendingConfirm?.onConfirm()}
      />

      {/* Floating Bottom Dock */}
      <nav
        onPointerMove={e => e.pointerType === "mouse" && x.set(e.clientX)}
        onPointerLeave={() => x.set(Infinity)}
        className="glass fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] left-1/2 z-20 flex -translate-x-1/2 !p-1.5 shadow-xl shadow-black/30"
      >
        {TABS.map(([id, Icon, label]) => (
          <DockItem
            key={id}
            x={x}
            Icon={Icon}
            label={label}
            active={tab === id}
            onClick={() => {
              setTab(id);
              setError("");
            }}
          />
        ))}
      </nav>
    </main>
  );
}
