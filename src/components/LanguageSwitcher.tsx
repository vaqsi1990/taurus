"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Globe } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { type Locale } from "@/i18n/routing";

const LANGUAGES: { code: Locale; short: string; label: string }[] = [
  { code: "ka", short: "KA", label: "ქართული" },
  { code: "en", short: "EN", label: "English" },
  { code: "ru", short: "RU", label: "Русский" },
];

export function LanguageSwitcher({
  variant = "dark",
  direction = "down",
}: {
  variant?: "dark" | "light";
  direction?: "down" | "up";
}) {
  const locale = useLocale() as Locale;
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const current =
    LANGUAGES.find((lang) => lang.code === locale) ?? LANGUAGES[0];

  useEffect(() => {
    if (!open) return;

    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  function handleSelect(nextLocale: Locale) {
    setOpen(false);
    if (nextLocale === locale) return;
    router.replace(pathname, { locale: nextLocale });
  }

  const triggerClass =
    variant === "dark"
      ? "border-white/15 bg-white/5 text-zinc-100 hover:border-white/30 hover:bg-white/10"
      : "border-zinc-200 bg-white text-zinc-800 hover:border-zinc-300 hover:bg-zinc-50";

  const menuClass =
    variant === "dark"
      ? "border-white/15 bg-[#0e1118]/95 text-zinc-100 shadow-2xl shadow-black/70"
      : "border-zinc-200 bg-white text-zinc-900 shadow-xl shadow-zinc-900/10";

  const optionBaseClass =
    variant === "dark" ? "hover:bg-white/10" : "hover:bg-zinc-100";

  const optionActiveClass =
    variant === "dark"
      ? "bg-white/10 text-white"
      : "bg-zinc-100 text-zinc-950";

  const positionClass =
    direction === "up" ? "bottom-full mb-2 origin-bottom" : "top-full mt-2 origin-top";

  return (
    <div ref={containerRef} className="relative inline-block text-left">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="Select language"
        className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-[15px] font-medium tracking-wide transition ${triggerClass}`}
      >
        <Globe className="h-4 w-4 opacity-80" />
        <span>{current.short}</span>
        <ChevronDown
          className={`h-4 w-4 opacity-70 transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            key="language-listbox"
            role="listbox"
            aria-label="Languages"
            initial={{ opacity: 0, scale: 0.96, y: direction === "up" ? 6 : -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: direction === "up" ? 6 : -6 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className={`absolute right-0 z-50 min-w-[172px] overflow-hidden rounded-xl border p-1.5 backdrop-blur-xl ${positionClass} ${menuClass}`}
          >
            {LANGUAGES.map((lang) => {
              const isActive = lang.code === locale;
              return (
                <li key={lang.code} role="option" aria-selected={isActive}>
                  <button
                    type="button"
                    onClick={() => handleSelect(lang.code)}
                    className={`flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-[15px] font-medium transition ${optionBaseClass} ${
                      isActive ? optionActiveClass : ""
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className="w-6 font-mono text-xs opacity-60">
                        {lang.short}
                      </span>
                      <span>{lang.label}</span>
                    </span>
                    {isActive && (
                      <Check className="h-4 w-4 shrink-0 text-[#e11d2e]" />
                    )}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
