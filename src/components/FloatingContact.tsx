"use client";

import { MessageCircle, Phone } from "lucide-react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import { COMPANY } from "@/lib/company";

export function FloatingContact() {
  const t = useTranslations("Floating");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="fixed right-4 bottom-4 z-40 flex items-center gap-2 sm:right-6 sm:bottom-6"
    >
      <a
        href={`tel:+${COMPANY.phoneDigits}`}
        aria-label={t("callLabel")}
        className="inline-flex h-12 items-center gap-2 rounded-full border border-[#B5B5BF]/60 bg-[#FCFEFB]/95 px-4 text-sm font-semibold text-[#0E1116] shadow-lg shadow-[#0E1116]/10 backdrop-blur-md transition hover:border-[#0E1116] hover:bg-white"
      >
        <Phone className="h-4 w-4 text-[#DE000F]" />
        <span className="hidden sm:inline">{t("callLabel")}</span>
      </a>
      <a
        href={`https://wa.me/${COMPANY.phoneDigits}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t("whatsappLabel")}
        className="inline-flex h-12 items-center gap-2 rounded-full bg-[#25D366] px-5 text-sm font-semibold text-white shadow-lg shadow-emerald-900/20 transition hover:bg-[#1ebe5b]"
      >
        <MessageCircle className="h-4 w-4" />
        <span>{t("whatsappLabel")}</span>
      </a>
    </motion.div>
  );
}
