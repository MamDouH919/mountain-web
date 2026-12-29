"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "framer-motion";
import { useTranslations } from "next-intl";

/** A statement whose words light up in reading order as it scrolls past. */
export function Manifesto() {
  const t = useTranslations("Manifesto");
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.5"] });
  const words = t("text").split(" ");

  return (
    <section className="px-6 py-28 sm:px-8 sm:py-44">
      <p
        ref={ref}
        className="mx-auto max-w-5xl text-[clamp(1.75rem,4.4vw,3.75rem)] leading-[1.15] font-medium tracking-[-0.03em] text-white rtl:leading-[1.6] rtl:tracking-normal"
      >
        {words.map((word, i) => (
          // Whole words only: splitting letters would break Arabic ligatures.
          <Word key={i} progress={scrollYProgress} index={i} total={words.length}>
            {word}
          </Word>
        ))}
      </p>
    </section>
  );
}

function Word({
  children,
  progress,
  index,
  total,
}: {
  children: string;
  progress: MotionValue<number>;
  index: number;
  total: number;
}) {
  // Each word fades over the span of three, which softens the leading edge.
  const opacity = useTransform(progress, [index / (total + 2), (index + 3) / (total + 2)], [0.22, 1]);
  return (
    <>
      {/* In CSS, so reduced motion also wins over the server-rendered style. */}
      <motion.span style={{ opacity }} className="motion-reduce:opacity-100!">
        {children}
      </motion.span>{" "}
    </>
  );
}
