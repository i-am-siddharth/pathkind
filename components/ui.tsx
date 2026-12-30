"use client";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Calendar, Check, ChevronDown, ChevronLeft, ChevronRight, Minus, Moon, Plus, Sun, X } from "lucide-react";

const spring = { type: "spring", stiffness: 380, damping: 32 } as const;

export type SelectOption = {
  value: string;
  label: string;
  hint?: string;
  icon?: React.ReactNode;
};

export function CustomSelect({
  label,
  name,
  options,
  value,
  defaultValue,
  onChange,
  placeholder = "Select…",
  ariaLabel,
  className = "",
}: {
  label?: string;
  name?: string;
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (val: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}) {
  const isControlled = value !== undefined;
  const [internal, setInternal] = useState(defaultValue ?? options[0]?.value ?? "");
  const current = isControlled ? value : internal;
  const [open, setOpen] = useState(false);
  const [openUp, setOpenUp] = useState(false);
  const [activeIndex, setActiveIndex] = useState(() => Math.max(0, options.findIndex(o => o.value === current)));
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const labelId = useId();

  const selected = options.find(o => o.value === current);

  const selectValue = (val: string) => {
    if (!isControlled) setInternal(val);
    onChange?.(val);
    setOpen(false);
    btnRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    const rect = btnRef.current?.getBoundingClientRect();
    if (rect) {
      const spaceBelow = window.innerHeight - rect.bottom;
      setOpenUp(spaceBelow < 260 && rect.top > spaceBelow);
    }
    setActiveIndex(Math.max(0, options.findIndex(o => o.value === current)));
    const onOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); btnRef.current?.focus(); }
    };
    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, current, options]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp" || e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setOpen(true);
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex(i => (i + 1) % options.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex(i => (i - 1 + options.length) % options.length);
    } else if (e.key === "Home") {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActiveIndex(options.length - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      if (options[activeIndex]) selectValue(options[activeIndex].value);
    }
  };

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      {name && <input type="hidden" name={name} value={current} />}
      {label && (
        <span id={labelId} className="mb-1.5 block text-xs font-medium tracking-wide text-[#10262a]/70 dark:text-zinc-400">
          {label}
        </span>
      )}
      <button
        ref={btnRef}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        aria-labelledby={label ? labelId : undefined}
        aria-label={!label ? ariaLabel : undefined}
        onClick={() => setOpen(o => !o)}
        onKeyDown={handleKeyDown}
        className="field-modern flex h-12 w-full items-center justify-between gap-2 text-left"
      >
        <span className="flex min-w-0 items-center gap-2.5">
          {selected?.icon && (
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[#10262a]/[0.07] text-[#10262a] dark:bg-[#f28c28]/15 dark:text-[#f5a454]">
              {selected.icon}
            </span>
          )}
          <span className="min-w-0 truncate">
            <span className="block truncate text-[0.95rem] font-medium">{selected ? selected.label : placeholder}</span>
          </span>
        </span>
        <ChevronDown
          size={17}
          className={`shrink-0 opacity-60 transition-transform duration-200 ${open ? "rotate-180 opacity-100" : ""}`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            id={listId}
            role="listbox"
            initial={{ opacity: 0, y: openUp ? 6 : -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: openUp ? 4 : -4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className={`absolute left-0 right-0 z-40 max-h-64 overflow-y-auto rounded-2xl border border-black/10 bg-white/95 p-1.5 shadow-2xl shadow-slate-900/20 backdrop-blur-xl dark:border-white/[0.12] dark:bg-[#141418]/95 dark:shadow-black/70 ${
              openUp ? "bottom-full mb-2" : "top-full mt-2"
            }`}
          >
            {options.map((opt, idx) => {
              const isSelected = opt.value === current;
              const isActive = idx === activeIndex;
              return (
                <li
                  key={opt.value}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => selectValue(opt.value)}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                    isSelected
                      ? "bg-[#10262a] font-semibold text-white dark:bg-[#f28c28]/20 dark:text-[#ffb468]"
                      : isActive
                      ? "bg-black/[0.06] text-[#10262a] dark:bg-white/[0.08] dark:text-zinc-100"
                      : "text-[#10262a] dark:text-zinc-200"
                  }`}
                >
                  {opt.icon && (
                    <span
                      className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ${
                        isSelected
                          ? "bg-white/15 text-white dark:bg-[#f28c28]/25 dark:text-[#ffb468]"
                          : "bg-black/[0.05] text-[#10262a]/80 dark:bg-white/10 dark:text-zinc-300"
                      }`}
                    >
                      {opt.icon}
                    </span>
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate">{opt.label}</span>
                    {opt.hint && (
                      <span
                        className={`block truncate text-xs font-normal ${
                          isSelected ? "text-white/75 dark:text-[#ffb468]/75" : "text-[#10262a]/55 dark:text-zinc-400"
                        }`}
                      >
                        {opt.hint}
                      </span>
                    )}
                  </span>
                  {isSelected && <Check size={16} className="shrink-0" />}
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}

// Local ISO YYYY-MM-DD helpers without UTC drift
const toISO = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const parseISO = (iso: string) => {
  if (!iso) return null;
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
};

const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

const diffDays = (a: string, b: string) => {
  const da = parseISO(a), db = parseISO(b);
  if (!da || !db) return 0;
  return Math.round((db.getTime() - da.getTime()) / 864e5) + 1;
};

const fmtShort = (iso: string) => {
  const d = parseISO(iso);
  if (!d) return "Pick date";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

const fmtWeekday = (iso: string) => {
  const d = parseISO(iso);
  if (!d) return "";
  return d.toLocaleDateString("en-IN", { weekday: "short", year: "numeric" });
};

const WEEKDAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];

export function DateRangePicker({
  start,
  end,
  onChange,
  nameStart = "start",
  nameEnd = "end",
}: {
  start: string;
  end: string;
  onChange: (start: string, end: string) => void;
  nameStart?: string;
  nameEnd?: string;
}) {
  const [open, setOpen] = useState(false);
  const [pickingEnd, setPickingEnd] = useState(false);
  const [hint, setHint] = useState("");
  const todayISO = useMemo(() => toISO(new Date()), []);
  const initialView = useMemo(() => {
    const s = parseISO(start) ?? new Date();
    return new Date(s.getFullYear(), s.getMonth(), 1);
  }, [start]);
  const [view, setView] = useState<Date>(initialView);

  useEffect(() => {
    if (open) {
      const s = parseISO(start) ?? new Date();
      setView(new Date(s.getFullYear(), s.getMonth(), 1));
      setPickingEnd(false);
      setHint("");
    }
  }, [open, start]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  const days = useMemo(() => {
    const y = view.getFullYear(), m = view.getMonth();
    const first = new Date(y, m, 1);
    const offset = (first.getDay() + 6) % 7; // Monday = 0
    const total = new Date(y, m + 1, 0).getDate();
    const cells: (Date | null)[] = Array.from({ length: offset }, () => null);
    for (let i = 1; i <= total; i++) cells.push(new Date(y, m, i));
    return cells;
  }, [view]);

  const tripDays = start && end ? diffDays(start, end) : 0;

  const pickDate = (iso: string) => {
    setHint("");
    if (!pickingEnd) {
      onChange(iso, iso);
      setPickingEnd(true);
      return;
    }
    const [a, b] = iso < start ? [iso, start] : [start, iso];
    if (diffDays(a, b) > 92) {
      setHint("Keep trips within 3 months (92 days).");
      return;
    }
    onChange(a, b);
    setPickingEnd(false);
  };

  const applyPreset = (label: "weekend" | "3d" | "5d" | "nextweek") => {
    const now = new Date();
    let s = now, e = now;
    if (label === "weekend") {
      const day = now.getDay();
      const daysUntilSat = (6 - day + 7) % 7 || 7;
      s = addDays(now, daysUntilSat);
      e = addDays(s, 1);
    } else if (label === "3d") {
      s = now; e = addDays(now, 2);
    } else if (label === "5d") {
      s = now; e = addDays(now, 4);
    } else {
      const daysUntilMon = (8 - now.getDay()) % 7 || 7;
      s = addDays(now, daysUntilMon);
      e = addDays(s, 6);
    }
    onChange(toISO(s), toISO(e));
    setView(new Date(s.getFullYear(), s.getMonth(), 1));
    setPickingEnd(false);
    setHint("");
  };

  return (
    <>
      <input type="hidden" name={nameStart} value={start} />
      <input type="hidden" name={nameEnd} value={end} />
      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <span className="text-xs font-medium tracking-wide text-[#10262a]/70 dark:text-zinc-400">
            Trip dates
          </span>
          {tripDays > 0 && (
            <span className="rounded-full bg-[#10262a]/[0.08] px-2 py-0.5 text-[11px] font-semibold text-[#10262a] dark:bg-[#f28c28]/[0.18] dark:text-[#ffb468]">
              {tripDays} {tripDays === 1 ? "day" : "days"}{tripDays > 1 ? ` · ${tripDays - 1} ${tripDays === 2 ? "night" : "nights"}` : ""}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="field-modern flex w-full items-center gap-3 !px-3.5 !py-3 text-left"
        >
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#10262a]/[0.07] text-[#10262a] dark:bg-[#f28c28]/15 dark:text-[#f5a454]">
            <Calendar size={18} />
          </span>
          <span className="grid min-w-0 flex-1 grid-cols-[1fr_auto_1fr] items-center gap-2">
            <span className="min-w-0">
              <span className="block text-[10px] font-medium uppercase tracking-wider opacity-55">Start</span>
              <span className="block truncate text-[0.95rem] font-semibold">{fmtShort(start)}</span>
              <span className="block truncate text-[11px] opacity-55">{fmtWeekday(start)}</span>
            </span>
            <span className="h-px w-4 rounded-full bg-current opacity-25" aria-hidden="true" />
            <span className="min-w-0 text-right">
              <span className="block text-[10px] font-medium uppercase tracking-wider opacity-55">End</span>
              <span className="block truncate text-[0.95rem] font-semibold">{fmtShort(end)}</span>
              <span className="block truncate text-[11px] opacity-55">{fmtWeekday(end)}</span>
            </span>
          </span>
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Choose trip dates"
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 backdrop-blur-sm sm:items-center sm:p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={e => { if (e.target === e.currentTarget) setOpen(false); }}
          >
            <motion.div
              initial={{ y: 60, opacity: 0, scale: 0.98 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 50, opacity: 0, scale: 0.98 }}
              transition={spring}
              className="w-full max-w-md overflow-hidden rounded-t-3xl border border-black/10 bg-[#f8fafb] p-5 text-[#10262a] shadow-2xl dark:border-white/[0.12] dark:bg-[#121215] dark:text-zinc-100 sm:rounded-3xl"
            >
              {/* Header */}
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="serif text-2xl leading-none">Select trip dates</h3>
                  <p className="mt-1 text-xs opacity-65">
                    {pickingEnd ? "Now tap your return date" : "Tap start date, then return date"}
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close calendar"
                  onClick={() => setOpen(false)}
                  className="grid h-9 w-9 place-items-center rounded-full bg-black/[0.06] hover:bg-black/10 dark:bg-white/10 dark:hover:bg-white/15"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Quick presets */}
              <div className="mb-4 flex gap-1.5 overflow-x-auto pb-0.5">
                {([
                  ["weekend", "Weekend"],
                  ["3d", "3 days"],
                  ["5d", "5 days"],
                  ["nextweek", "Next week"],
                ] as const).map(([key, text]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => applyPreset(key)}
                    className="shrink-0 rounded-full border border-black/10 bg-white px-3 py-1.5 text-xs font-medium transition-colors hover:border-[#10262a]/40 dark:border-white/[0.12] dark:bg-white/[0.06] dark:hover:border-[#f28c28]/60 dark:hover:text-[#ffb468]"
                  >
                    {text}
                  </button>
                ))}
              </div>

              {/* Month nav */}
              <div className="mb-3 flex items-center justify-between">
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() => setView(v => new Date(v.getFullYear(), v.getMonth() - 1, 1))}
                  className="grid h-9 w-9 place-items-center rounded-full border border-black/10 bg-white hover:bg-black/5 dark:border-white/[0.12] dark:bg-white/[0.06] dark:hover:bg-white/10"
                >
                  <ChevronLeft size={18} />
                </button>
                <span className="text-sm font-semibold tracking-wide">
                  {view.toLocaleDateString("en-IN", { month: "long", year: "numeric" })}
                </span>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() => setView(v => new Date(v.getFullYear(), v.getMonth() + 1, 1))}
                  className="grid h-9 w-9 place-items-center rounded-full border border-black/10 bg-white hover:bg-black/5 dark:border-white/[0.12] dark:bg-white/[0.06] dark:hover:bg-white/10"
                >
                  <ChevronRight size={18} />
                </button>
              </div>

              {/* Weekday headers */}
              <div className="mb-1 grid grid-cols-7 text-center text-[11px] font-semibold uppercase tracking-wider opacity-50">
                {WEEKDAYS.map(w => <span key={w} className="py-1">{w}</span>)}
              </div>

              {/* Calendar grid */}
              <div className="grid grid-cols-7 gap-y-1">
                {days.map((dateObj, idx) => {
                  if (!dateObj) return <span key={`e-${idx}`} />;
                  const iso = toISO(dateObj);
                  const isStart = iso === start;
                  const isEnd = iso === end;
                  const inRange = Boolean(start && end && iso > start && iso < end);
                  const isToday = iso === todayISO;
                  const selected = isStart || isEnd;

                  return (
                    <div
                      key={iso}
                      className={`relative flex items-center justify-center py-0.5 ${
                        inRange ? "bg-[#10262a]/[0.09] dark:bg-[#f28c28]/[0.16]" : ""
                      } ${isStart && start !== end ? "rounded-l-full bg-[#10262a]/[0.09] dark:bg-[#f28c28]/[0.16]" : ""} ${
                        isEnd && start !== end ? "rounded-r-full bg-[#10262a]/[0.09] dark:bg-[#f28c28]/[0.16]" : ""
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => pickDate(iso)}
                        aria-label={dateObj.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                        aria-pressed={selected}
                        className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-medium transition-all active:scale-90 ${
                          selected
                            ? "bg-[#10262a] font-bold text-white shadow-md dark:bg-[#f28c28] dark:text-[#1d1205]"
                            : inRange
                            ? "text-[#10262a] dark:text-[#ffd19c]"
                            : isToday
                            ? "border border-[#f28c28] text-[#10262a] dark:text-[#f5a454]"
                            : "hover:bg-black/[0.06] dark:hover:bg-white/10"
                        }`}
                      >
                        {dateObj.getDate()}
                      </button>
                    </div>
                  );
                })}
              </div>

              {hint && <p className="mt-3 text-center text-xs font-medium text-red-600 dark:text-red-300">{hint}</p>}

              {/* Footer summary & confirm */}
              <div className="mt-4 flex items-center justify-between gap-3 border-t border-black/10 pt-4 dark:border-white/10">
                <div className="min-w-0 text-xs">
                  <span className="block font-semibold">
                    {fmtShort(start)} → {fmtShort(end)}
                  </span>
                  <span className="opacity-60">
                    {tripDays > 0 ? `${tripDays} ${tripDays === 1 ? "day" : "days"} selected` : "Pick dates"}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="btn !px-6 !py-2.5 text-sm"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function NumberStepper({
  label,
  name,
  value,
  min = 1,
  max = 50,
  onChange,
  suffix,
}: {
  label: string;
  name?: string;
  value: number;
  min?: number;
  max?: number;
  onChange: (n: number) => void;
  suffix?: string;
}) {
  return (
    <div>
      {name && <input type="hidden" name={name} value={value} />}
      <span className="mb-1.5 block text-xs font-medium tracking-wide text-[#10262a]/70 dark:text-zinc-400">
        {label}
      </span>
      <div className="field-modern flex h-12 items-center justify-between gap-1 !p-1.5">
        <button
          type="button"
          aria-label={`Decrease ${label.toLowerCase()}`}
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-black/[0.06] transition active:scale-90 disabled:opacity-35 dark:bg-white/10 dark:hover:bg-white/15"
        >
          <Minus size={16} />
        </button>
        <span className="min-w-0 text-center text-[0.95rem] font-semibold tabular-nums">
          {value}
          {suffix && <span className="ml-1 text-xs font-normal opacity-60">{suffix}</span>}
        </span>
        <button
          type="button"
          aria-label={`Increase ${label.toLowerCase()}`}
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-black/[0.06] transition active:scale-90 disabled:opacity-35 dark:bg-white/10 dark:hover:bg-white/15"
        >
          <Plus size={16} />
        </button>
      </div>
    </div>
  );
}

export function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean, e: React.MouseEvent<HTMLButtonElement>) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={e => onChange(!checked, e)}
      className={`relative flex h-8 w-14 shrink-0 items-center rounded-full p-1 transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f28c28] focus-visible:ring-offset-2 focus-visible:ring-offset-transparent ${
        checked ? "bg-[#f28c28]" : "bg-[#10262a]/20 dark:bg-white/20"
      }`}
    >
      <motion.span
        layout
        transition={spring}
        className={`grid h-6 w-6 place-items-center rounded-full bg-white text-[#10262a] shadow-md ${
          checked ? "ml-auto" : ""
        }`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={checked ? "moon" : "sun"}
            initial={{ rotate: -60, scale: 0.5, opacity: 0 }}
            animate={{ rotate: 0, scale: 1, opacity: 1 }}
            exit={{ rotate: 60, scale: 0.5, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="grid place-items-center"
          >
            {checked ? <Moon size={13} /> : <Sun size={13} />}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </button>
  );
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  destructive = false,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  destructive?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onCancel(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onCancel]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="alertdialog"
          aria-modal="true"
          aria-label={title}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={e => { if (e.target === e.currentTarget) onCancel(); }}
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-4 backdrop-blur-sm sm:items-center"
        >
          <motion.div
            initial={{ y: 36, opacity: 0, scale: 0.96 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 24, opacity: 0, scale: 0.97 }}
            transition={spring}
            className="w-full max-w-sm space-y-4 rounded-3xl border border-black/10 bg-white/95 p-5 text-[#10262a] shadow-2xl dark:border-white/[0.12] dark:bg-[#121215] dark:text-zinc-100"
          >
            <div className="space-y-1.5">
              <h3 className="text-lg font-semibold">{title}</h3>
              <p className="text-sm opacity-75">{description}</p>
            </div>
            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 rounded-full border border-black/[0.12] bg-black/[0.04] px-4 py-2.5 text-sm font-semibold hover:bg-black/[0.08] dark:border-white/15 dark:bg-white/[0.07] dark:hover:bg-white/[0.12]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className={`flex-1 rounded-full px-4 py-2.5 text-sm font-semibold transition active:scale-95 ${
                  destructive
                    ? "bg-red-500 text-white hover:bg-red-600"
                    : "bg-[#10262a] text-white dark:bg-[#f28c28] dark:text-[#1d1205]"
                }`}
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
