"use client";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import HeroFlight from "@/components/HeroFlight";

export default function HeroSection({ onPlanClick }: { onPlanClick: () => void }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  // Subtle multi-layer parallax depths strictly within the hero frame
  const bgY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, 64]);
  const bgScale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1, 1.07]);
  const b0Y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, -34]);
  const b0X = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, -10]);
  const b1Y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, -56]);
  const b1X = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, 12]);
  const contentY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [0, -24]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.9], reduce ? [1, 1] : [1, 0.72]);

  return (
    <motion.section
      ref={ref}
      initial={reduce ? false : { opacity: 0, y: 18, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex min-h-[76vh] flex-col justify-end overflow-hidden rounded-[2rem] p-5 text-white shadow-xl shadow-slate-900/20 dark:shadow-black/70"
    >
      {/* Parallax backdrop */}
      <motion.div
        aria-hidden="true"
        style={{ y: bgY, scale: bgScale }}
        className="hero-bg pointer-events-none absolute -inset-4 will-change-transform"
      />

      {/* Curved plane flight clipped inside hero */}
      <HeroFlight />

      {/* Parallax floating pills */}
      <motion.span
        style={{ y: b0Y, x: b0X }}
        initial={reduce ? false : { opacity: 0, y: -12, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.25, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="bubble b0 will-change-transform"
      >
        Plan together
      </motion.span>
      <motion.span
        style={{ y: b1Y, x: b1X }}
        initial={reduce ? false : { opacity: 0, y: -12, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ delay: 0.38, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="bubble b1 will-change-transform"
      >
        Split fairly
      </motion.span>

      {/* Foreground headline & CTA with gentle parallax lift */}
      <motion.div style={{ y: contentY, opacity: contentOpacity }} className="relative z-10 will-change-transform">
        <svg aria-hidden viewBox="0 0 300 72" className="mb-1 w-full opacity-95">
          <path
            className="trail"
            d="M10 58 C80 8 145 80 205 34 S270 18 290 14"
            fill="none"
            stroke="white"
            strokeWidth="2.5"
            strokeDasharray="6 6"
            strokeLinecap="round"
          />
          <circle cx="10" cy="58" r="6.5" fill="#c6e52f" />
          <circle cx="290" cy="14" r="6.5" fill="#c6e52f" />
        </svg>
        <h2 className="text-[2.75rem] font-semibold leading-[1.04] tracking-tight">
          <em className="serif font-normal">Wander</em> with friends, settle up <em className="serif font-normal">without fuss</em>
        </h2>
        <p className="mb-5 mt-3 text-[0.95rem] text-white/85">Plan the days, map the stops and split the bill.</p>
        <motion.button
          type="button"
          whileHover={reduce ? undefined : { y: -2 }}
          whileTap={reduce ? undefined : { scale: 0.96 }}
          className="cta"
          onClick={onPlanClick}
        >
          <span>
            <ArrowUpRight size={19} strokeWidth={2.3} />
          </span>
          Plan a trip
        </motion.button>
      </motion.div>
    </motion.section>
  );
}
