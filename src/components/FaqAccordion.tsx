"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";

const FAQ_KEYS = ["q1", "q2", "q3", "q4"] as const;

export function FaqAccordion() {
  const t = useTranslations("Faq.items");
  const [openKey, setOpenKey] = useState<(typeof FAQ_KEYS)[number] | null>("q1");

  return (
    <div className="divide-y divide-zinc-200 border-t border-b border-zinc-200">
      {FAQ_KEYS.map((key) => {
        const isOpen = openKey === key;
        return (
          <div key={key}>
            <button
              type="button"
              onClick={() => setOpenKey(isOpen ? null : key)}
              aria-expanded={isOpen}
              className="flex w-full cursor-pointer items-center justify-between gap-4 py-4 text-left transition hover:text-zinc-950 sm:gap-6 sm:py-6"
            >
              <span className="text-base font-medium text-zinc-900">
                {t(`${key}.question`)}
              </span>
              {isOpen ? (
                <Minus className="h-4 w-4 shrink-0 text-[#DE000F]" />
              ) : (
                <Plus className="h-4 w-4 shrink-0 text-[#5F7187]" />
              )}
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  key={`faq-answer-${key}`}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="max-w-2xl pb-4 text-sm leading-relaxed text-zinc-600 sm:pb-6">
                    {t(`${key}.answer`)}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
