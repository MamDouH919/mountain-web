"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useTranslations } from "next-intl";

import { RevealGroup, RevealItem } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/shared/section-heading";

// The ridge passes through each camp, at the start of its text column.
const ridge =
  "M8 282L70 236L104 254L176 196L222 224L308 186L372 138L410 160L486 104L536 138L608 112L668 70L704 92L784 40L826 66L908 14L968 74L1010 58L1086 142L1128 128L1200 206";
const camps = [
  { step: "s1", x: 8, y: 282 },
  { step: "s2", x: 308, y: 186 },
  { step: "s3", x: 608, y: 112 },
  { step: "s4", x: 908, y: 14 },
] as const;

/** The four-step process, drawn as a climb that follows the scroll. */
export function Ascent({ className }: { className?: string }) {
  const t = useTranslations("About");
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.8", "end 0.75"] });
  const clipPath = useTransform(scrollYProgress, (p) => `inset(-12px ${(1 - p) * 100}% -12px -12px)`);

  return (
    <section className={className}>
      <div className="mx-auto max-w-6xl">
        <SectionHeading eyebrow={t("approachTitle")} title={t("approachHeading")} />

        <div ref={ref} className="mt-14 md:mt-6">
          {/* Mirrored in Arabic so the climb follows the reading direction. */}
          <div aria-hidden className="relative hidden h-72 md:block rtl:-scale-x-100">
            <svg viewBox="0 0 1200 300" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
              <defs>
                <linearGradient id="ridge-fill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="white" stopOpacity="0.09" />
                  <stop offset="1" stopColor="white" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={`${ridge}V300H8Z`} fill="url(#ridge-fill)" />
              <path d={ridge} fill="none" stroke="white" strokeOpacity="0.2" vectorEffect="non-scaling-stroke" />
            </svg>
            <motion.div className="absolute inset-0 motion-reduce:[clip-path:none]!" style={{ clipPath }}>
              <svg viewBox="0 0 1200 300" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
                <path d={ridge} fill="none" stroke="var(--brand)" strokeWidth="2" vectorEffect="non-scaling-stroke" />
              </svg>
              {camps.map(({ step, x, y }) => (
                <span
                  key={step}
                  className="absolute size-3.5 -translate-1/2 rounded-full bg-brand ring-4 ring-black"
                  style={{ left: `${x / 12}%`, top: `${y / 3}%` }}
                />
              ))}
            </motion.div>
          </div>

          <RevealGroup className="grid border-s border-white/15 md:mt-8 md:grid-cols-4 md:border-s-0">
            {camps.map(({ step }, i) => (
              <RevealItem key={step} className="relative ps-7 pb-10 last:pb-0 md:ps-0 md:pe-8 md:pb-0">
                <span aria-hidden className="absolute start-0 top-1.5 size-2.5 -translate-x-1/2 rounded-full bg-brand md:hidden rtl:translate-x-1/2" />
                <h3 className="text-xl font-semibold tracking-tight text-white sm:text-2xl rtl:tracking-normal">
                  <span className="sr-only">{i + 1}. </span>
                  {t(`approach.${step}.title`)}
                </h3>
                <p className="mt-3 max-w-xs leading-relaxed text-white/60">{t(`approach.${step}.body`)}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </div>
      </div>
    </section>
  );
}
