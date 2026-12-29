import { markPath, markViewBox } from "@/lib/mountain-mark";

/** The flat logo mark. Decorative: always pair it with the brand name. */
export function MountainMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox={markViewBox} fill="currentColor" fillRule="evenodd" className={className}>
      <path d={markPath} />
    </svg>
  );
}
