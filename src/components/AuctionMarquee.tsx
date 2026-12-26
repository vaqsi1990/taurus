"use client";

import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";

const ITEMS = [
  "COPART DIRECT",
  "IAAI LICENSED",
  "MANHEIM AUCTION",
  "POTI PORT",
  "BATUMI PORT",
  "CARFAX VERIFIED",
  "INSURED CONTAINER",
  "USA → GEORGIA",
  "24/7 TRACKING",
];

export function AuctionMarquee() {
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 350,
  });
  const skewX = useTransform(smoothVelocity, [-1800, 1800], [-6, 6]);

  return (
    <div
      aria-hidden="true"
      className="relative overflow-hidden border-y border-zinc-200 bg-zinc-50/80 py-4 select-none"
    >
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-white to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-white to-transparent" />

      <motion.div style={{ skewX }} className="will-change-transform">
        <div className="animate-taurus-marquee flex w-max items-center">
          {[...ITEMS, ...ITEMS].map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex items-center gap-8 pr-8 text-xs font-semibold tracking-[0.26em] text-zinc-700 uppercase sm:text-sm"
            >
              <span>{item}</span>
              <span className="h-1.5 w-1.5 rotate-45 bg-[#dc2626]" />
            </span>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
