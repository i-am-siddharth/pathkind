"use client";
import { useEffect, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Compass } from "lucide-react";
import { UserAvatar, UserProfile } from "@/components/GoogleAuth";

const EASE = [0.22, 1, 0.36, 1] as const;

export function getGreetingWord() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

export function getFirstName(name?: string) {
  if (!name) return "";
  return name.trim().split(/\s+/)[0] || name;
}

export default function WelcomeSplash({
  user,
  dark = false,
  onDone,
}: {
  user: UserProfile;
  dark?: boolean;
  onDone: () => void;
}) {
  const reduce = useReducedMotion();
  const firstName = useMemo(() => getFirstName(user.name), [user.name]);
  const greeting = useMemo(() => getGreetingWord(), []);

  useEffect(() => {
    const duration = reduce ? 1100 : 2500;
    const t = window.setTimeout(onDone, duration);
    return () => window.clearTimeout(t);
  }, [onDone, reduce]);

  return (
    <motion.div
      role="status"
      aria-live="polite"
      onClick={onDone}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={
        reduce
          ? { opacity: 0, transition: { duration: 0.25 } }
          : {
              scale: 1.03,
              opacity: 0,
              filter: "blur(6px)",
              transition: { duration: 0.52, ease: EASE },
            }
      }
      transition={{ duration: 0.32, ease: EASE }}
      className="fixed inset-0 z-[70] flex cursor-pointer select-none flex-col items-center justify-center overflow-hidden bg-[#f4f6f7] px-6 text-center text-[#10262a] dark:bg-[#060608] dark:text-white"
    >
      {/* Theme-matched centered aurora bloom (flex-centered so Framer transforms never offset it) */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 flex items-center justify-center overflow-hidden">
        <motion.div
          initial={reduce ? false : { scale: 0.55, opacity: 0 }}
          animate={{ scale: [0.75, 1.25, 1.1], opacity: [0, 0.95, 0.78] }}
          transition={{ duration: 2.1, ease: EASE }}
          className="h-[36rem] w-[36rem] rounded-full"
          style={{
            background: dark
              ? "radial-gradient(circle at 42% 45%, rgba(242,140,40,0.48) 0%, rgba(244,63,94,0.28) 38%, rgba(99,102,241,0.22) 64%, transparent 78%)"
              : "radial-gradient(circle at 40% 42%, rgba(242,140,40,0.42) 0%, rgba(251,191,36,0.34) 36%, rgba(47,140,138,0.24) 64%, transparent 78%)",
            filter: "blur(76px)",
          }}
        />
        {/* Crisp centered orbital ring bloom */}
        <motion.div
          initial={reduce ? false : { scale: 0.4, opacity: 0.6 }}
          animate={{ scale: 2.6, opacity: 0 }}
          transition={{ duration: 1.8, delay: 0.12, ease: EASE }}
          className="absolute h-40 w-40 rounded-full border border-[#10262a]/15 dark:border-white/25"
        />
        <motion.div
          initial={reduce ? false : { scale: 0.4, opacity: 0.7 }}
          animate={{ scale: 2.0, opacity: 0 }}
          transition={{ duration: 1.5, delay: 0.28, ease: EASE }}
          className="absolute h-40 w-40 rounded-full border border-[#f28c28]/45"
        />
      </div>

      {/* Centered Foreground Lockup */}
      <div className="relative z-10 flex flex-col items-center">
        {/* Clean avatar with subtle corner PathKind compass badge */}
        <motion.div
          initial={reduce ? false : { scale: 0.55, opacity: 0, y: 10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 260, damping: 20, delay: 0.1 }}
          className="relative mb-6"
        >
          <div className="rounded-[1.35rem] ring-4 ring-white/80 shadow-xl dark:ring-white/10">
            <UserAvatar user={user} size="lg" />
          </div>
          <motion.span
            initial={reduce ? false : { scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: "spring", stiffness: 320, damping: 20, delay: 0.3 }}
            className="absolute -bottom-1.5 -right-1.5 grid h-7 w-7 place-items-center rounded-xl bg-[#10262a] text-[#f28c28] shadow-md ring-2 ring-[#f4f6f7] dark:bg-[#f28c28] dark:text-[#120b02] dark:ring-[#060608]"
          >
            <Compass size={14} strokeWidth={2.5} />
          </motion.span>
        </motion.div>

        <motion.p
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 0.6, y: 0 }}
          transition={{ delay: 0.32, duration: 0.45, ease: EASE }}
          className="text-xs font-semibold uppercase tracking-[0.24em]"
        >
          {greeting}
        </motion.p>

        <motion.h2
          initial={reduce ? false : { opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.44, duration: 0.6, ease: EASE }}
          className="mt-2 text-5xl font-semibold leading-[1.05] tracking-tight sm:text-6xl"
        >
          <em className="serif font-normal text-[#c8660a] dark:text-[#ffd089]">{firstName}</em>
        </motion.h2>

        {/* Minimal progress hairline */}
        <div className="mt-7 h-[2px] w-24 overflow-hidden rounded-full bg-black/10 dark:bg-white/15">
          <motion.div
            initial={{ scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: reduce ? 1 : 2.35, ease: "linear" }}
            className="h-full origin-left rounded-full bg-gradient-to-r from-[#f28c28] to-[#c8660a] dark:from-[#f28c28] dark:to-[#ffd089]"
          />
        </div>
      </div>
    </motion.div>
  );
}
