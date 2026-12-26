"use client";

import { motion, useScroll, useSpring } from "motion/react";

export function ScrollTelemetry() {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2.5px] bg-zinc-200/60">
      <motion.div
        style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
        className="h-full w-full bg-gradient-to-r from-[#dc2626] via-red-500 to-rose-400"
      />
    </div>
  );
}
