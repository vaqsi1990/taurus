"use client";

import { useRef } from "react";
import { Gavel, SearchCheck, Ship, Truck } from "lucide-react";
import { motion, useScroll, useSpring } from "motion/react";
import { useTranslations } from "next-intl";
import { SpotlightCard } from "@/components/SpotlightCard";

const STEPS = [
  { key: "step1", Icon: SearchCheck },
  { key: "step2", Icon: Gavel },
  { key: "step3", Icon: Truck },
  { key: "step4", Icon: Ship },
] as const;

export function ScrollJourney() {
  const t = useTranslations("Process");
  const trackRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start 75%", "end 65%"],
  });

  const lineScale = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
  });

  return (
    <section
      id="process"
      className="relative scroll-mt-16 overflow-x-clip border-t border-zinc-200/80 bg-white py-10 sm:py-32"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.2em] text-[#DE000F] uppercase">
            {t("eyebrow")}
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#0E1116] sm:mt-3 sm:text-4xl lg:text-5xl">
            {t("title")}
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 sm:mt-4 sm:text-base">
            {t("subtitle")}
          </p>
        </div>

        <div ref={trackRef} className="relative mt-8 sm:mt-20">
          {/* Base track */}
          <div
            aria-hidden="true"
            className="absolute top-0 bottom-0 left-3.5 w-[2px] bg-zinc-200 md:left-1/2 md:-translate-x-1/2"
          />

          {/* Glowing scroll-drawn crimson laser line */}
          <motion.div
            aria-hidden="true"
            style={{ scaleY: lineScale, transformOrigin: "50% 0%" }}
            className="absolute top-0 bottom-0 left-3.5 w-[2.5px] bg-gradient-to-b from-[#DE000F] via-[#CC040F] to-[#054E9B] shadow-[0_0_14px_rgba(222,0,15,0.45)] md:left-1/2 md:-translate-x-1/2"
          />

          <div className="space-y-4 sm:space-y-14">
            {STEPS.map(({ key, Icon }, index) => {
              const isLeft = index % 2 === 0;
              return (
                <div
                  key={key}
                  className="relative grid items-center gap-6 md:grid-cols-2 md:gap-12"
                >
                  {/* Node dot */}
                  <motion.span
                    initial={{ scale: 0.4, opacity: 0.4 }}
                    whileInView={{ scale: 1, opacity: 1 }}
                    viewport={{ once: true, amount: 0.6 }}
                    transition={{ duration: 0.4 }}
                    className="absolute top-7 left-3.5 z-10 flex h-4 w-4 -translate-x-1/2 items-center justify-center rounded-full border-2 border-[#DE000F] bg-[#FCFEFB] shadow-[0_0_14px_rgba(222,0,15,0.45)] md:top-1/2 md:left-1/2 md:-translate-y-1/2"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#DE000F]" />
                  </motion.span>

                  <motion.div
                    initial={{ opacity: 0, y: 36, filter: "blur(6px)" }}
                    whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                    viewport={{ once: true, amount: 0.35 }}
                    transition={{
                      duration: 0.65,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className={`pl-9 md:pl-0 ${
                      isLeft
                        ? "md:col-start-1 md:pr-6"
                        : "md:col-start-2 md:pl-6"
                    }`}
                  >
                    <SpotlightCard accent="crimson" className="p-4 sm:p-7">
                      <div className="flex items-center justify-between">
                        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#DE000F]/15 bg-[#DE000F]/8 text-[#DE000F]">
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="font-mono text-sm font-semibold tracking-widest text-[#5F7187]">
                          {t(`steps.${key}.num`)}
                        </span>
                      </div>
                      <h3 className="mt-3 text-xl font-semibold tracking-tight text-[#0E1116] sm:mt-5">
                        {t(`steps.${key}.title`)}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-zinc-600 sm:mt-2.5">
                        {t(`steps.${key}.description`)}
                      </p>
                    </SpotlightCard>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
