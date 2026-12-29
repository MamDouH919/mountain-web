"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { motion, useReducedMotion, useScroll, useTransform, type Variants } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { MountainMark } from "@/components/shared/mountain-mark";
import { Link } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

// WebGL only exists in the browser, so skip SSR and keep three.js out of the
// initial JS bundle.
const HeroScene = dynamic(() => import("@/components/three/hero-scene"), {
  ssr: false,
});

const ease = [0.22, 1, 0.36, 1] as const;

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.25 } },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease } },
};

// Whole lines slide up from behind a mask. Animating per letter would break
// Arabic ligatures, so the line is the smallest unit.
const lineReveal: Variants = {
  hidden: { y: "110%" },
  show: { y: "0%", transition: { duration: 1.1, ease } },
};

export function Hero() {
  const t = useTranslations("Hero");
  const reducedMotion = useReducedMotion() ?? false;
  const [sceneReady, setSceneReady] = useState(false);

  // Subtle parallax: the scene drifts and fades as the hero scrolls away.
  const { scrollY } = useScroll();
  const sceneY = useTransform(scrollY, [0, 800], [0, 160]);
  const sceneOpacity = useTransform(scrollY, [0, 600], [1, 0.2]);

  const stats = [
    { value: "07", label: t("stats.services") },
    { value: t("stats.responseValue"), label: t("stats.response") },
    { value: t("stats.basedValue"), label: t("stats.based") },
  ];

  return (
    <section className="relative isolate flex min-h-svh flex-col justify-center overflow-hidden bg-black">
      {/* Backdrop: a faint grid fading out from the centre, plus a brand glow
          behind the object. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-20 opacity-[0.35] [background-image:linear-gradient(to_right,rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:72px_72px] [mask-image:radial-gradient(ellipse_70%_60%_at_50%_45%,black,transparent)]"
      />
      <div
        aria-hidden
        className="absolute top-1/2 -z-20 size-[42rem] -translate-y-1/2 bg-radial-[closest-side] from-brand/20 to-transparent end-[-12rem] max-lg:hidden lg:end-[-2rem]"
      />

      {/* 3D object. Above the copy on mobile; on desktop it sits
          on the inline-end side, so it flips with the text in Arabic. */}
      <motion.div
        aria-hidden
        style={{ y: sceneY, opacity: sceneOpacity }}
        className="absolute inset-x-0 top-20 -z-10 h-[34svh] lg:inset-y-0 lg:start-[45%] lg:h-auto"
      >
        {/* Flat mark until WebGL is up, and for good where it isn't available. */}
        <div
          className={cn(
            "absolute inset-0 flex items-center justify-center transition-opacity duration-700",
            sceneReady && "opacity-0",
          )}
        >
          <MountainMark className="w-3/5 text-white/15" />
        </div>
        <motion.div
          className="size-full"
          initial={{ opacity: 0 }}
          animate={sceneReady ? { opacity: 1 } : {}}
          transition={{ duration: 1.2, ease }}
        >
          <HeroScene reducedMotion={reducedMotion} onReady={() => setSceneReady(true)} />
        </motion.div>
      </motion.div>

      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="w-full px-6 pt-[calc(34svh+6rem)] pb-16 sm:px-8 lg:pt-28 lg:pb-20"
      >
        <div className="mx-auto max-w-6xl">
          <motion.p
            variants={fadeUp}
            className="mb-6 lg:mb-8 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium tracking-wide text-white/70 backdrop-blur"
          >
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-brand opacity-75" />
              <span className="relative inline-flex size-1.5 rounded-full bg-brand" />
            </span>
            {t("eyebrow")}
          </motion.p>

          <h1 className="max-w-3xl text-[clamp(2.5rem,5.7vw,5.25rem)] leading-[0.95] font-semibold tracking-[-0.04em] text-white rtl:max-w-4xl rtl:text-[clamp(2.25rem,5.6vw,4.75rem)] rtl:leading-[1.25] rtl:tracking-normal">
            <span className="block overflow-hidden pb-[0.08em] rtl:pb-[0.22em]">
              <motion.span variants={lineReveal} className="block">
                {t("titleLine1")}
              </motion.span>
            </span>
            <span className="block overflow-hidden pb-[0.08em] rtl:pb-[0.22em]">
              <motion.span
                variants={lineReveal}
                className="block bg-gradient-to-r from-white via-white/80 to-white/40 bg-clip-text text-transparent rtl:bg-gradient-to-l"
              >
                {t("titleLine2")}
              </motion.span>
            </span>
          </h1>

          <motion.p
            variants={fadeUp}
            className="mt-8 max-w-xl text-base leading-relaxed text-white/60 sm:text-lg"
          >
            {t("subtitle")}
          </motion.p>

          <motion.div variants={fadeUp} className="mt-10 flex flex-wrap items-center gap-3">
            <Link
              href="/contact"
              className="group inline-flex h-12 items-center gap-2 rounded-full bg-brand ps-6 pe-2 text-sm font-semibold text-brand-foreground shadow-[0_0_40px_-8px_var(--brand)] transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              {t("primaryCta")}
              <span className="flex size-8 items-center justify-center rounded-full bg-black/90 text-white transition-transform duration-300 group-hover:rotate-45 rtl:-scale-x-100 rtl:group-hover:-rotate-45">
                <ArrowUpRight className="size-4" />
              </span>
            </Link>
            <Link
              href="/work"
              className="inline-flex h-12 items-center rounded-full border border-white/15 px-6 text-sm font-medium text-white/85 backdrop-blur transition-colors hover:border-white/35 hover:bg-white/[0.04] hover:text-white"
            >
              {t("secondaryCta")}
            </Link>
          </motion.div>

          <motion.dl
            variants={fadeUp}
            className="mt-12 grid max-w-lg lg:mt-16 grid-cols-3 gap-6 border-t border-white/10 pt-6"
          >
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="text-xs text-white/60">{s.label}</dt>
                <dd className="mt-1 text-lg font-semibold tracking-tight text-white sm:text-xl">{s.value}</dd>
              </div>
            ))}
          </motion.dl>
        </div>
      </motion.div>

      <motion.div
        aria-hidden
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.8, duration: 1 }}
        className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 text-[10px] tracking-[0.3em] text-white/50 uppercase lg:flex rtl:tracking-normal"
      >
        {t("scroll")}
        <span className="relative h-10 w-px overflow-hidden bg-white/15">
          <motion.span
            className="absolute inset-x-0 top-0 h-1/2 bg-white/70"
            animate={reducedMotion ? undefined : { y: ["-100%", "200%"] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          />
        </span>
      </motion.div>
    </section>
  );
}
