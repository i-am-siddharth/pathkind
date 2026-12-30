"use client";
import { useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Compass } from "lucide-react";
import { GoogleSignIn, UserProfile } from "@/components/GoogleAuth";

const EASE = [0.22, 1, 0.36, 1] as const;

export default function SignInPage({
  dark,
  onSignIn,
  onClose,
}: {
  dark: boolean;
  onSignIn: (profile: UserProfile) => void;
  onClose: () => void;
}) {
  const reduce = useReducedMotion();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-label="Sign in to PathKind"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3, ease: EASE }}
      className="fixed inset-0 z-50 flex min-h-screen flex-col items-center justify-between overflow-y-auto overflow-x-hidden bg-[#f2f5f7] px-5 py-[max(1.25rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] text-[#10262a] dark:bg-[#060608] dark:text-zinc-100"
    >
      {/* Subtle drifting ambient gradient (no awkward strokes or lines) */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 flex items-center justify-center overflow-hidden">
        <motion.div
          animate={reduce ? undefined : { x: [-40, 40, -40], y: [-30, 20, -30], scale: [1, 1.12, 1] }}
          transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
          className="h-[34rem] w-[34rem] rounded-full opacity-60 blur-[110px] dark:opacity-45"
          style={{
            background: dark
              ? "radial-gradient(circle, rgba(242,140,40,0.45) 0%, rgba(244,63,94,0.18) 50%, transparent 72%)"
              : "radial-gradient(circle, rgba(242,140,40,0.34) 0%, rgba(47,140,138,0.22) 52%, transparent 74%)",
          }}
        />
      </div>

      {/* Top Bar */}
      <div className="relative z-10 flex w-full max-w-md items-center justify-between">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-1.5 rounded-full border border-black/[0.08] bg-white/75 px-3.5 py-2 text-xs font-semibold backdrop-blur-md transition hover:bg-white active:scale-95 dark:border-white/[0.12] dark:bg-white/[0.06] dark:hover:bg-white/[0.12]"
        >
          <ArrowLeft size={14} />
          Back
        </button>
        <span className="text-sm font-bold tracking-tight opacity-80">
          Path<span className="text-[#c8660a] dark:text-[#f28c28]">Kind</span>
        </span>
      </div>

      {/* Center Stage */}
      <div className="relative z-10 my-auto flex w-full max-w-sm flex-col items-center py-8 text-center">
        {/* Clean Brand Mark */}
        <motion.div
          initial={reduce ? false : { scale: 0.65, rotate: -90, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: "spring", stiffness: 280, damping: 22, delay: 0.05 }}
          className="mb-7 grid h-14 w-14 place-items-center rounded-2xl bg-[#10262a] text-[#f28c28] shadow-xl shadow-[#10262a]/20 dark:bg-[#f28c28] dark:text-[#120b02] dark:shadow-[#f28c28]/25"
        >
          <Compass size={28} strokeWidth={2.2} />
        </motion.div>

        <motion.h1
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.14, duration: 0.5, ease: EASE }}
          className="text-[2.25rem] font-semibold leading-[1.08] tracking-tight"
        >
          Sign in to <em className="serif font-normal text-[#c8660a] dark:text-[#f5a454]">PathKind</em>
        </motion.h1>
        <motion.p
          initial={reduce ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22, duration: 0.45, ease: EASE }}
          className="mt-2.5 text-sm opacity-60"
        >
          Continue with your Google account.
        </motion.p>

        {/* Minimal Frosted Auth Card */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.28, duration: 0.5, ease: EASE }}
          className="mt-8 w-full space-y-4 rounded-[1.75rem] border border-black/[0.07] bg-white/85 p-5 shadow-xl shadow-slate-900/10 backdrop-blur-2xl dark:border-white/[0.1] dark:bg-[#111114]/90 dark:shadow-black/70"
        >
          <div className="flex w-full justify-center">
            <div className="w-full">
              <GoogleSignIn onSignIn={onSignIn} dark={dark} />
            </div>
          </div>

          <p className="border-t border-black/[0.06] pt-3.5 text-[11px] opacity-50 dark:border-white/[0.07]">
            Your trips are stored locally on this device.
          </p>
        </motion.div>
      </div>

      {/* Footer skip */}
      <motion.div
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.45, duration: 0.4 }}
        className="relative z-10"
      >
        <button
          type="button"
          onClick={onClose}
          className="rounded-full px-4 py-2 text-xs font-medium opacity-55 transition hover:opacity-100"
        >
          Continue without signing in
        </button>
      </motion.div>
    </motion.div>
  );
}
