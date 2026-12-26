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
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[3px] bg-[#0E1116]/10">
      <motion.div
        style={{ scaleX: smoothProgress, transformOrigin: "0% 50%" }}
        className="h-full w-full bg-gradient-to-r from-[#DE000F] via-[#CC040F] to-[#054E9B]"
      />
    </div>
  );
}
