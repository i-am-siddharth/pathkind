"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, MotionValue, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Cake,
  CalendarDays,
  Camera,
  Check,
  Compass,
  Download,
  Droplets,
  Gamepad2,
  GraduationCap,
  Heart,
  Home,
  IndianRupee,
  Landmark,
  ListChecks,
  Loader2,
  Map as MapIcon,
  MapPin,
  Moon,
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
  Trash2,
  Trees,
  Users,
  Utensils,
  Wallet,
  Waves,
} from "lucide-react";
import RouteMap from "@/components/Map";
import HeroSection from "@/components/HeroSection";
import SignInPage from "@/components/SignInPage";
import WelcomeSplash, { getFirstName, getGreetingWord } from "@/components/WelcomeSplash";
import { GoogleSignIn, normalizeUser, SignOutButton, UserAvatar, UserProfile } from "@/components/GoogleAuth";
import BrandMark from "@/components/BrandMark";
import { ConfirmDialog, CustomSelect, DateRangePicker, NumberStepper, SelectOption, ToggleSwitch } from "@/components/ui";
import { demo, DEMO_NAMES, Expense, generate, geocode, money, MOODS, optimise, settle, split, TAG_NAMES, Trip, uid, useStored } from "@/lib/logic";

const spring = { type: "spring", stiffness: 360, damping: 30 } as const;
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

function PathKindLogo({ onClick }: { onClick: () => void }) {
  const reduce = useReducedMotion();
  return (
    <motion.button
      type="button"
      onClick={onClick}
      className="group flex items-center gap-2.5 rounded-2xl pr-2 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f28c28]"
      initial={reduce ? false : { opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      whileTap={reduce ? undefined : { scale: 0.96 }}
      aria-label="PathKind Home"
    >
      <motion.span
        className="grid h-9 w-9 place-items-center overflow-hidden rounded-xl bg-gradient-to-b from-[#1a1a21] to-[#08080b] shadow-md shadow-black/25 ring-1 ring-white/10 dark:shadow-black/60"
        initial={reduce ? false : { scale: 0.45, rotate: -28 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 280, damping: 18, delay: 0.08 }}
        whileHover={reduce ? undefined : { scale: 1.07, rotate: 6 }}
      >
        <motion.span
          className="grid place-items-center"
          initial={reduce ? false : { x: -6, y: 6, opacity: 0 }}
          animate={{ x: 0, y: 0, opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
        >
          <BrandMark size={24} />
        </motion.span>
      </motion.span>
      <span className="flex overflow-hidden text-[1.42rem] font-bold leading-none tracking-tight">
        <motion.span
          initial={reduce ? false : { y: 18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.42, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
        >
          Path
        </motion.span>
        <motion.span
          className="text-[#d97706] dark:text-[#f28c28]"
          initial={reduce ? false : { y: 18, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.42, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
        >
          Kind
        </motion.span>
      </span>
    </motion.button>
  );
}

function DockItem({ x, Icon, label, active, onClick }: { x: MotionValue<number>; Icon: any; label: string; active: boolean; onClick: () => void }) {
  const ref = useRef<HTMLButtonElement>(null);
  const d = useTransform(x, v => {
    const b = ref.current?.getBoundingClientRect();
    return b ? v - b.x - b.width / 2 : 999;
  });
  const scale = useSpring(useTransform(d, [-100, 0, 100], [1, 1.3, 1]), spring);
  return (
    <motion.button ref={ref} style={{ scale, originY: 1 }} onClick={onClick} className="relative flex w-16 flex-col items-center gap-0.5 py-2 text-[11px] font-medium">
      {active && <motion.span layoutId="pill" transition={spring} className="absolute inset-0 rounded-full bg-white/[0.16]" />}
      <Icon size={20} strokeWidth={active ? 2.3 : 1.9} />
      <span className={active ? "text-white" : "text-white/70"}>{label}</span>
    </motion.button>
  );
}

function InstallCard({ install, onInstall }: { install: any; onInstall: () => void }) {
  const reduce = useReducedMotion();
  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="glass-subtle space-y-3.5"
    >
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#10262a]/[0.08] text-[#10262a] dark:bg-[#f28c28]/15 dark:text-[#f5a454]">
          <Smartphone size={19} />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[0.95rem] font-semibold">Install PathKind</h2>
          <p className="text-xs opacity-60">Quick home-screen access on any phone</p>
        </div>
        {install && (
          <button type="button" onClick={onInstall} className="btn flex shrink-0 items-center gap-1.5 !px-3.5 !py-2 text-xs">
            <Download size={14} />
            Install
          </button>
        )}
      </div>
      <div className="grid gap-2 text-xs sm:grid-cols-2">
        <div className="flex items-start gap-2.5 rounded-2xl border border-black/[0.06] bg-white/70 p-3 dark:border-white/[0.07] dark:bg-white/[0.03]">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
            <MoreVertical size={13} />
          </span>
          <p className="leading-relaxed opacity-80">
            <strong className="font-semibold text-[#10262a] dark:text-zinc-100">Android:</strong> Open in Chrome, tap ⋮ then “Add to Home screen”.
          </p>
        </div>
        <div className="flex items-start gap-2.5 rounded-2xl border border-black/[0.06] bg-white/70 p-3 dark:border-white/[0.07] dark:bg-white/[0.03]">
          <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-sky-500/15 text-sky-700 dark:text-sky-400">
            <Share size={13} />
          </span>
          <p className="leading-relaxed opacity-80">
            <strong className="font-semibold text-[#10262a] dark:text-zinc-100">iPhone:</strong> Open in Safari, tap Share then “Add to Home Screen”.
          </p>
        </div>
      </div>
    </motion.section>
  );
}

export default function Page() {
  const reduce = useReducedMotion();
  const [trip, setTrip] = useStored<Trip | null>("pathkind.trip", null);
  const [dark, setDark] = useStored("pathkind.dark", false);
  const [rawUser, setRawUser] = useStored<UserProfile | string | null>("pathkind.user", null);
  const user = useMemo(() => normalizeUser(rawUser), [rawUser]);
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
  const [peek, setPeek] = useState(false);
  const [install, setInstall] = useState<any>(null);
  const [place, setPlace] = useState("Rishikesh");
  const [budget, setBudget] = useState("10000");
  const [size, setSize] = useState(4);
  const [mood, setMood] = useState(Object.keys(MOODS)[0]);
  const [dates, setDates] = useState<[string, string]>(["", ""]);
  const [showSignIn, setShowSignIn] = useState(false);
  const [splashUser, setSplashUser] = useState<UserProfile | null>(null);
  const [greetingWord, setGreetingWord] = useState("Welcome back");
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
    setGreetingWord(getGreetingWord());
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  // Smooth radial circular wipe transition for theme changes (with fallback)
  const toggleTheme = useCallback(
    (next: boolean, ev?: React.MouseEvent<HTMLElement>) => {
      if (next === dark) return;
      const doc = document as Document & {
        startViewTransition?: (cb: () => void) => { ready: Promise<void> };
      };
      const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      const apply = () => {
        document.documentElement.classList.toggle("dark", next);
        setDark(next);
      };

      if (!doc.startViewTransition || prefersReduced) {
        document.documentElement.classList.add("theme-transitioning");
        apply();
        window.setTimeout(() => document.documentElement.classList.remove("theme-transitioning"), 450);
        return;
      }

      const cx = ev ? ev.clientX : window.innerWidth - 36;
      const cy = ev ? ev.clientY : 32;
      const endRadius = Math.hypot(Math.max(cx, window.innerWidth - cx), Math.max(cy, window.innerHeight - cy));

      const transition = doc.startViewTransition(() => {
        apply();
      });

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [`circle(0px at ${cx}px ${cy}px)`, `circle(${endRadius}px at ${cx}px ${cy}px)`],
            },
            {
              duration: 520,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        })
        .catch(() => {});
    },
    [dark, setDark]
  );

  const handleSignIn = useCallback(
    (profile: UserProfile) => {
      setRawUser(profile);
      setShowSignIn(false);
      setSplashUser(profile);
      setTab("home");
    },
    [setRawUser]
  );

  const handleSignOut = useCallback(() => {
    setRawUser(null);
  }, [setRawUser]);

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
      {/* Animated navbar */}
      <header className="flex items-center justify-between gap-3 py-1.5">
        <PathKindLogo onClick={() => setTab("home")} />
        <div className="flex items-center gap-2">
          {user ? (
            <motion.button
              type="button"
              onClick={() => setTab("settings")}
              whileTap={reduce ? undefined : { scale: 0.92 }}
              aria-label={`Account: ${user.name}`}
              className="rounded-2xl transition ring-1 ring-black/10 hover:ring-[#f28c28]/60 dark:ring-white/[0.14]"
            >
              <UserAvatar user={user} size="sm" />
            </motion.button>
          ) : (
            <motion.button
              type="button"
              onClick={() => setShowSignIn(true)}
              whileTap={reduce ? undefined : { scale: 0.94 }}
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-black/[0.08] bg-white/75 px-3.5 text-xs font-semibold text-[#10262a] shadow-sm backdrop-blur-md transition hover:border-[#f28c28]/50 hover:bg-white dark:border-white/[0.12] dark:bg-zinc-900/90 dark:text-zinc-100 dark:hover:border-[#f28c28]/60"
            >
              Sign in
            </motion.button>
          )}
          <motion.button
            type="button"
            aria-label="Toggle dark mode"
            onClick={e => toggleTheme(!dark, e)}
            whileTap={reduce ? undefined : { scale: 0.88 }}
            className="icon relative grid h-10 w-10 place-items-center overflow-hidden border border-black/[0.08] bg-white/70 shadow-sm dark:border-white/[0.12] dark:bg-zinc-900/90"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={dark ? "sun" : "moon"}
                initial={reduce ? false : { rotate: -90, scale: 0.4, opacity: 0 }}
                animate={{ rotate: 0, scale: 1, opacity: 1 }}
                exit={reduce ? undefined : { rotate: 90, scale: 0.4, opacity: 0 }}
                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                className="grid place-items-center"
              >
                {dark ? <Sun size={19} className="text-[#f5a454]" /> : <Moon size={19} />}
              </motion.span>
            </AnimatePresence>
          </motion.button>
        </div>
      </header>

      {error && !sheet && (
        <p role="alert" className="glass border-red-500/30 bg-red-500/10 !py-3 text-sm font-medium text-red-700 dark:border-red-400/30 dark:bg-red-500/15 dark:text-red-200">
          {error}
        </p>
      )}

      {tab === "home" && (
        <>
          {/* Personalized greeting when signed in */}
          {user && (
            <motion.div
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="px-1"
            >
              <p className="text-[0.95rem] tracking-tight opacity-85">
                {greetingWord},{" "}
                <em className="serif text-2xl leading-none text-[#b35c0a] dark:text-[#f5a454]">{getFirstName(user.name)}</em>
              </p>
            </motion.div>
          )}

          {/* Parallax Hero Card with curved flight animation clipped inside */}
          <HeroSection onPlanClick={() => document.getElementById("plan")?.scrollIntoView({ behavior: "smooth" })} />

          {/* Quiet sign-in link when signed out */}
          {!user && (
            <div className="flex items-center justify-end px-1">
              <button
                type="button"
                onClick={() => setShowSignIn(true)}
                className="inline-flex items-center gap-1 text-xs font-medium opacity-60 transition hover:opacity-100"
              >
                Using as guest · <span className="font-semibold text-[#b35c0a] dark:text-[#f5a454]">Sign in</span>
                <ArrowRight size={12} className="text-[#b35c0a] dark:text-[#f5a454]" />
              </button>
            </div>
          )}

          {/* Try a demo trip — 2×2 destination gallery */}
          <motion.section
            initial={reduce ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
            className="glass-subtle space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="mb-1 inline-flex items-center gap-1 rounded-full bg-[#f28c28]/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-[#b35c0a] dark:text-[#ffb468]">
                  <Sparkles size={11} /> Instant preview
                </span>
                <h3 className="text-lg font-semibold tracking-tight">Try a demo trip</h3>
              </div>
              <span className="text-xs opacity-50">{DEMO_NAMES.length} ready</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Choose demo destination">
              {DEMO_NAMES.map(name => {
                const active = place === name;
                const meta = DEMO_META[name];
                return (
                  <motion.button
                    key={name}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    whileHover={reduce ? undefined : { y: -2 }}
                    whileTap={reduce ? undefined : { scale: 0.96 }}
                    transition={{ type: "spring", stiffness: 450, damping: 28 }}
                    onClick={() => setPlace(name)}
                    className={`group relative flex flex-col items-start gap-2 rounded-2xl border p-3.5 text-left transition-colors ${
                      active
                        ? "border-[#10262a] bg-[#10262a] text-white shadow-md dark:border-[#f28c28]/70 dark:bg-[#f28c28]/[0.14] dark:text-zinc-50"
                        : "border-black/[0.08] bg-white/75 text-[#10262a] hover:border-black/20 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-zinc-100 dark:hover:border-white/20"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span
                        className={`grid h-8 w-8 place-items-center rounded-xl transition-colors ${
                          active
                            ? "bg-white/15 text-[#f28c28] dark:bg-[#f28c28]/25 dark:text-[#ffb468]"
                            : "bg-black/[0.05] text-[#10262a]/75 dark:bg-white/[0.08] dark:text-zinc-300"
                        }`}
                      >
                        {meta?.icon ?? <MapPin size={16} />}
                      </span>
                      <AnimatePresence>
                        {active && (
                          <motion.span
                            initial={{ scale: 0, rotate: -45 }}
                            animate={{ scale: 1, rotate: 0 }}
                            exit={{ scale: 0 }}
                            transition={spring}
                            className="grid h-5 w-5 place-items-center rounded-full bg-[#f28c28] text-[#120b02]"
                          >
                            <Check size={12} strokeWidth={3} />
                          </motion.span>
                        )}
                      </AnimatePresence>
                    </div>
                    <div>
                      <span className="block text-sm font-semibold leading-tight">{name}</span>
                      <span className={`mt-0.5 block text-[11px] ${active ? "text-white/70" : "opacity-55"}`}>{meta?.vibe}</span>
                    </div>
                  </motion.button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-3 pt-0.5">
              <span className="text-xs opacity-55">{user ? "2-day sample itinerary" : "No sign-in needed"}</span>
              <motion.button
                type="button"
                whileTap={reduce ? undefined : { scale: 0.96 }}
                onClick={loadDemo}
                className="btn flex items-center gap-1.5 !px-5 !py-2.5 text-sm"
              >
                Explore {place}
                <ArrowRight size={15} />
              </motion.button>
            </div>
          </motion.section>

          {/* Editorial Trip Builder Card */}
          <motion.form
            id="plan"
            onSubmit={create}
            initial={reduce ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="glass scroll-mt-4 space-y-5"
          >
            <div className="flex items-end justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#b35c0a] dark:text-[#f5a454]">Custom itinerary</p>
                <h3 className="serif mt-0.5 text-[2rem] leading-none">Design your own trip</h3>
              </div>
              {tripDaysPreview > 0 && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-black/[0.06] px-2.5 py-1 text-xs font-medium dark:bg-white/[0.08]">
                  <CalendarDays size={13} className="opacity-70" />
                  {tripDaysPreview}d · {size}p
                </span>
              )}
            </div>

            <div className="space-y-4">
              {/* Destination */}
              <div>
                <label htmlFor="dest-input" className="mb-1.5 block text-xs font-medium tracking-wide text-[#10262a]/70 dark:text-zinc-400">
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
              <DateRangePicker start={dates[0]} end={dates[1]} onChange={(s, e) => setDates([s, e])} />

              {/* Budget & People */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="budget-input" className="mb-1.5 block text-xs font-medium tracking-wide text-[#10262a]/70 dark:text-zinc-400">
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
                  <span className="text-xs font-medium tracking-wide text-[#10262a]/70 dark:text-zinc-400">Interests</span>
                  <span className="text-[11px] opacity-50">{tags.length} selected</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {TAG_NAMES.map(t => {
                    const active = tags.includes(t);
                    return (
                      <motion.button
                        type="button"
                        key={t}
                        whileTap={reduce ? undefined : { scale: 0.93 }}
                        aria-pressed={active}
                        onClick={() => setTags(active ? tags.filter(y => y !== t) : [...tags, t])}
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${
                          active
                            ? "border-[#10262a] bg-[#10262a] text-white shadow-sm dark:border-[#f28c28] dark:bg-[#f28c28] dark:text-[#120b02]"
                            : "border-black/[0.12] bg-white/60 text-[#10262a]/80 hover:border-black/25 dark:border-white/[0.12] dark:bg-white/[0.03] dark:text-zinc-300 dark:hover:border-white/25"
                        }`}
                      >
                        <span className={active ? "opacity-100" : "opacity-65"}>{TAG_ICONS[t]}</span>
                        {t}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </div>

            <motion.button
              type="submit"
              disabled={busy}
              whileTap={reduce ? undefined : { scale: 0.98 }}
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
            </motion.button>
          </motion.form>
        </>
      )}

      {tab !== "home" && tab !== "settings" && !trip && (
        <section className="glass-subtle space-y-3 py-8 text-center">
          <span className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-black/[0.06] dark:bg-white/[0.08]">
            <Compass size={22} className="opacity-70" />
          </span>
          <div>
            <p className="font-semibold">No trip yet</p>
            <p className="mt-0.5 text-sm opacity-60">Open Plan to create one or try a demo destination.</p>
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
              {trip.dest}, <span className="font-normal opacity-70">{trip.mood.toLowerCase()}</span>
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
                  d === i + 1
                    ? "bg-[#10262a] text-white dark:bg-[#f28c28] dark:text-[#120b02]"
                    : "bg-black/5 hover:bg-black/10 dark:bg-white/[0.08] dark:hover:bg-white/[0.14]"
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
                      <p className="text-xs opacity-60">{s.tag}</p>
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
            <p className="text-sm opacity-70">
              of {money(trip.budget * 100)} budget{trip.members.length > 0 && ` · avg ${money(Math.round(total / trip.members.length))} each`}
            </p>
            <ul className="mt-3 divide-y divide-black/[0.06] dark:divide-white/[0.07]">
              {trip.members.map(m => (
                <li key={m} className="flex justify-between py-2 text-sm">
                  <span className="font-medium">{m}</span>
                  <span className="opacity-75">
                    share {money(trip.expenses.reduce((s, e) => s + (e.shares[m] || 0), 0))},{" "}
                    <span className={bal.net[m] >= 0 ? "font-semibold text-emerald-700 dark:text-emerald-400" : "font-semibold text-amber-700 dark:text-amber-400"}>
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
              <p className="text-sm opacity-65">Everyone is settled up.</p>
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
                <p className="text-xs opacity-60">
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
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-5"
        >
          {/* Profile Card */}
          <section className="glass-subtle space-y-4">
            <div className="flex items-center gap-3.5">
              <UserAvatar user={user} size="md" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="truncate text-base font-semibold">{user ? user.name : "Not signed in"}</h2>
                  {user?.provider === "google" && (
                    <span className="shrink-0 rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#f5a454]">
                      Google
                    </span>
                  )}
                </div>
                <p className="flex items-center gap-1.5 truncate text-xs opacity-60">
                  <span className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${user ? "bg-emerald-400" : "bg-amber-400"}`} />
                  {user?.email ?? (user ? "Guest profile · saved on this device" : "Sign in with Google or continue as guest")}
                </p>
              </div>
              {user && <SignOutButton onClick={handleSignOut} />}
            </div>
            {!user && (
              <>
                <GoogleSignIn onSignIn={handleSignIn} dark={dark} />
                <button
                  type="button"
                  onClick={() => setShowSignIn(true)}
                  className="flex w-full items-center justify-center gap-1 text-[11px] font-medium text-[#b35c0a] opacity-80 transition hover:opacity-100 dark:text-[#f5a454]"
                >
                  Open full sign-in screen
                  <ArrowRight size={12} />
                </button>
              </>
            )}
          </section>

          {/* Preferences Grouped List Card */}
          <section className="glass-subtle overflow-hidden !p-0">
            <div className="border-b border-black/[0.06] px-5 py-3 dark:border-white/[0.07]">
              <h2 className="text-[11px] font-semibold uppercase tracking-[0.14em] opacity-50">Preferences</h2>
            </div>

            <div className="divide-y divide-black/[0.06] dark:divide-white/[0.07]">
              {/* Appearance toggle row with radial circular ripple */}
              <div className="flex items-center justify-between gap-4 px-5 py-4">
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[#10262a]/[0.07] text-[#10262a] dark:bg-[#f28c28]/15 dark:text-[#f5a454]">
                    <Palette size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">Appearance</p>
                    <p className="truncate text-xs opacity-55">{dark ? "Obsidian dark mode" : "Light mode"}</p>
                  </div>
                </div>
                <ToggleSwitch checked={dark} onChange={(next, ev) => toggleTheme(next, ev)} label="Toggle dark mode" />
              </div>

              {/* Saved trip data row */}
              <div className="flex items-center justify-between gap-4 px-5 py-4">
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-red-500/10 text-red-600 dark:bg-red-500/15 dark:text-red-400">
                    <Trash2 size={18} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">Saved trip data</p>
                    <p className="truncate text-xs opacity-55">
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
        </motion.div>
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
            className="fixed inset-0 z-40 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-4"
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
              className="max-h-[90vh] w-full max-w-md space-y-3.5 overflow-y-auto rounded-t-3xl border border-black/10 bg-[#f8fafb] p-5 text-[#10262a] shadow-2xl dark:border-white/[0.12] dark:bg-[#121215] dark:text-zinc-100 sm:rounded-3xl"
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
              <div className="space-y-2 rounded-2xl border border-black/[0.07] bg-white/60 p-3 dark:border-white/[0.07] dark:bg-white/[0.03]">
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

      {/* Full-screen Animated Sign-In Page */}
      <AnimatePresence>
        {showSignIn && <SignInPage dark={dark} onSignIn={handleSignIn} onClose={() => setShowSignIn(false)} />}
      </AnimatePresence>

      {/* Arc-inspired Welcome Splash Screen after Sign-In */}
      <AnimatePresence>
        {splashUser && <WelcomeSplash user={splashUser} dark={dark} onDone={() => setSplashUser(null)} />}
      </AnimatePresence>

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
