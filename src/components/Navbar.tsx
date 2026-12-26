"use client";

import { useEffect, useState } from "react";
import { LogOut, Menu, User, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { TaurusLogo } from "@/components/TaurusLogo";
import { Link, usePathname } from "@/i18n/navigation";

type SessionUser = {
  id: number;
  fullName: string;
  email: string;
  phone: string;
};

export function Navbar() {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  const isHome = pathname === "/";
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    let active = true;

    async function loadSession() {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as {
          authenticated?: boolean;
          user?: SessionUser | null;
        };
        if (active) {
          setUser(data.authenticated && data.user ? data.user : null);
        }
      } catch {
        if (active) setUser(null);
      }
    }

    void loadSession();
    window.addEventListener("auth-changed", loadSession);
    return () => {
      active = false;
      window.removeEventListener("auth-changed", loadSession);
    };
  }, []);

  async function handleSignOut() {
    setOpen(false);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
      window.dispatchEvent(new Event("auth-changed"));
    }
  }

  // Strictly 4 compact primary navigation links
  const links = [
    { hash: "#examples", label: t("examples") },
    { hash: "#process", label: t("process") },
    { hash: "#calculator", label: t("calculator") },
    { hash: "#contact", label: t("contact") },
  ];

  const firstName = user?.fullName.split(" ")[0] ?? "";

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-zinc-200/80 bg-white/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:h-20 lg:px-8">
        <Link
          href="/"
          className="shrink-0 transition hover:opacity-85"
          aria-label={t("brand")}
        >
          <TaurusLogo size="md" />
        </Link>

        {/* Exactly 4 compact nav links */}
        <nav
          className="hidden items-center gap-4 md:flex lg:gap-6"
          aria-label="Primary navigation"
        >
          {links.map((link) =>
            isHome ? (
              <a
                key={link.hash}
                href={link.hash}
                className="whitespace-nowrap text-[15px] font-medium text-zinc-600 transition hover:text-zinc-950 lg:text-[18px]"
              >
                {link.label}
              </a>
            ) : (
              <Link
                key={link.hash}
                href={`/${link.hash}`}
                className="whitespace-nowrap text-[15px] font-medium text-zinc-600 transition hover:text-zinc-950 lg:text-[18px]"
              >
                {link.label}
              </Link>
            )
          )}
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
          <LanguageSwitcher variant="light" direction="down" />

          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-1.5 text-[14px] font-medium text-zinc-900 transition hover:border-[#dc2626]/40 hover:bg-red-50/40 lg:text-[15px]"
              >
                <User className="h-4 w-4 text-[#dc2626]" />
                <span className="max-w-[100px] truncate">{firstName}</span>
              </Link>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-1.5 text-[14px] font-medium text-zinc-700 transition hover:border-zinc-400 hover:text-zinc-950 lg:text-[15px]"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden xl:inline">{t("signOut")}</span>
              </button>
            </div>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Link
                href="/sign-in"
                className="whitespace-nowrap rounded-lg px-2.5 py-2 text-[15px] font-medium text-zinc-700 transition hover:bg-zinc-100 hover:text-zinc-950 lg:px-3 lg:text-[16px]"
              >
                {t("signIn")}
              </Link>
              <Link
                href="/register"
                className="whitespace-nowrap rounded-lg bg-[#dc2626] px-3.5 py-2 text-[15px] font-semibold text-white transition hover:bg-[#b91c1c] lg:px-4 lg:text-[16px]"
              >
                {t("register")}
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-zinc-200 text-zinc-800 transition hover:bg-zinc-100 md:hidden"
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="overflow-hidden border-t border-zinc-200 bg-white/95 backdrop-blur-xl md:hidden"
          >
            <nav
              className="flex flex-col gap-1 px-4 py-4"
              aria-label="Mobile navigation"
            >
              {links.map((link) =>
                isHome ? (
                  <a
                    key={link.hash}
                    href={link.hash}
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-[15px] font-medium text-zinc-700 transition hover:bg-zinc-100 hover:text-zinc-950"
                  >
                    {link.label}
                  </a>
                ) : (
                  <Link
                    key={link.hash}
                    href={`/${link.hash}`}
                    onClick={() => setOpen(false)}
                    className="rounded-lg px-3 py-2.5 text-[15px] font-medium text-zinc-700 transition hover:bg-zinc-100 hover:text-zinc-950"
                  >
                    {link.label}
                  </Link>
                )
              )}

              <div className="mt-2 border-t border-zinc-200 pt-3">
                {user ? (
                  <div className="flex items-center justify-between gap-2 px-1">
                    <Link
                      href="/dashboard"
                      onClick={() => setOpen(false)}
                      className="inline-flex items-center gap-2 text-[15px] font-medium text-zinc-900 hover:text-[#dc2626]"
                    >
                      <User className="h-4 w-4 text-[#dc2626]" />
                      {user.fullName}
                    </Link>
                    <button
                      type="button"
                      onClick={() => void handleSignOut()}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-2 text-[14px] font-medium text-zinc-700 hover:bg-zinc-100"
                    >
                      <LogOut className="h-4 w-4" />
                      {t("signOut")}
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href="/sign-in"
                      onClick={() => setOpen(false)}
                      className="inline-flex justify-center rounded-lg border border-zinc-300 bg-white px-4 py-2.5 text-[15px] font-semibold text-zinc-900 transition hover:bg-zinc-50"
                    >
                      {t("signIn")}
                    </Link>
                    <Link
                      href="/register"
                      onClick={() => setOpen(false)}
                      className="inline-flex justify-center rounded-lg bg-[#dc2626] px-4 py-2.5 text-[15px] font-semibold text-white transition hover:bg-[#b91c1c]"
                    >
                      {t("register")}
                    </Link>
                  </div>
                )}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
