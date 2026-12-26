"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { LogOut, Menu, User, X } from "lucide-react";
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

const NAV_HASHES = ["#examples", "#process", "#calculator", "#contact"] as const;

export function Navbar() {
  const t = useTranslations("Nav");
  const pathname = usePathname();
  const isHome = pathname === "/";

  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeHash, setActiveHash] = useState<string | null>(null);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [hoverIndicator, setHoverIndicator] = useState({
    left: 0,
    width: 0,
    visible: false,
  });
  const [activeIndicator, setActiveIndicator] = useState({
    left: 0,
    width: 0,
    visible: false,
  });
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});

  const overDarkHero = isHome && !scrolled;

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
      }
    }

    function handleResize() {
      if (window.innerWidth >= 768) {
        setOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("resize", handleResize, { passive: true });
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("resize", handleResize);
    };
  }, [open]);

  const measureLink = useCallback((hash: string | null) => {
    if (!hash) return null;
    const el = linkRefs.current[hash];
    if (!el) return null;
    return { left: el.offsetLeft, width: el.offsetWidth };
  }, []);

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

  useEffect(() => {
    let rafId = 0;

    function updateScrollState() {
      const y = window.scrollY;
      setScrolled(y > 40);

      if (!isHome) {
        setActiveHash(null);
        return;
      }

      const triggerY = window.innerHeight * 0.35;
      let current: string | null = null;
      for (const hash of NAV_HASHES) {
        const el = document.getElementById(hash.slice(1));
        if (!el) continue;
        if (el.getBoundingClientRect().top <= triggerY) {
          current = hash;
        }
      }
      setActiveHash(current);
    }

    function scheduleUpdate() {
      if (rafId) window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(updateScrollState);
    }

    updateScrollState();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, [isHome]);

  useEffect(() => {
    function syncActiveIndicator() {
      if (!isHome || !activeHash) {
        setActiveIndicator((prev) =>
          prev.visible ? { ...prev, visible: false } : prev
        );
        return;
      }
      const rect = measureLink(activeHash);
      if (!rect) {
        setActiveIndicator((prev) =>
          prev.visible ? { ...prev, visible: false } : prev
        );
        return;
      }
      setActiveIndicator({
        left: rect.left,
        width: rect.width,
        visible: true,
      });
    }

    syncActiveIndicator();
    window.addEventListener("resize", syncActiveIndicator, { passive: true });
    let cancelled = false;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (!cancelled) syncActiveIndicator();
      });
    }
    return () => {
      cancelled = true;
      window.removeEventListener("resize", syncActiveIndicator);
    };
  }, [activeHash, isHome, measureLink]);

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

  const wrapperClass = overDarkHero
    ? "px-0 pt-0"
    : "px-3 pt-2.5 sm:px-6 sm:pt-3";

  const barClass = overDarkHero
    ? "max-w-full rounded-none border-b border-white/10 bg-gradient-to-b from-[#0E1116]/85 via-[#0E1116]/45 to-transparent backdrop-blur-[2px]"
    : "max-w-7xl rounded-2xl border border-[#B5B5BF]/55 bg-[#FCFEFB]/92 shadow-[0_16px_44px_-16px_rgba(14,17,22,0.22)] backdrop-blur-xl";

  const innerPadding = overDarkHero
    ? "mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
    : "px-4 sm:px-5 lg:px-6";

  const linkTextClass = (isActive: boolean) =>
    overDarkHero
      ? isActive
        ? "text-[#FCFEFB]"
        : "text-[#FCFEFB]/85 hover:text-[#FCFEFB]"
      : isActive
        ? "text-[#0E1116]"
        : "text-[#25262B]/80 hover:text-[#0E1116]";

  const hoverPillClass = overDarkHero ? "bg-white/12" : "bg-[#0E1116]/[0.06]";

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ease-out ${wrapperClass}`}
      >
      <div
        className={`mx-auto transition-all duration-300 ease-out ${barClass}`}
      >
        <div
          className={`flex h-16 items-center justify-between gap-3 transition-all duration-300 lg:h-[72px] ${innerPadding}`}
        >
          <Link
            href="/"
            className="shrink-0 transition hover:opacity-85"
            aria-label={t("brand")}
          >
            <TaurusLogo size="md" theme={overDarkHero ? "dark" : "light"} />
          </Link>

          {/* Strictly 4 links with sliding hover pill + active crimson laser line */}
          <nav
            className="relative hidden items-center gap-1 md:flex lg:gap-1.5"
            aria-label="Primary navigation"
            onMouseLeave={() =>
              setHoverIndicator((prev) => ({ ...prev, visible: false }))
            }
          >
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute top-0 bottom-0 left-0 rounded-xl transition-[transform,width,opacity,background-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${hoverPillClass} ${
                hoverIndicator.visible ? "opacity-100" : "opacity-0"
              }`}
              style={{
                width: `${hoverIndicator.width}px`,
                transform: `translate3d(${hoverIndicator.left}px, 0, 0)`,
              }}
            />
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute bottom-1 left-0 z-10 h-[2px] rounded-full bg-[#DE000F] shadow-[0_0_8px_rgba(222,0,15,0.65)] transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                activeIndicator.visible ? "opacity-100" : "opacity-0"
              }`}
              style={{
                width: `${Math.max(0, activeIndicator.width - 24)}px`,
                transform: `translate3d(${activeIndicator.left + 12}px, 0, 0)`,
              }}
            />
            {links.map((link) => {
              const isActive = isHome && activeHash === link.hash;
              const className = `relative whitespace-nowrap rounded-xl px-3 py-2 text-[15px] font-medium transition-colors duration-200 lg:px-4 lg:text-[18px] ${linkTextClass(isActive)}`;

              const handleMouseEnter = () => {
                const rect = measureLink(link.hash);
                if (!rect) return;
                setHoverIndicator({
                  left: rect.left,
                  width: rect.width,
                  visible: true,
                });
              };

              return isHome ? (
                <a
                  key={link.hash}
                  ref={(el) => {
                    linkRefs.current[link.hash] = el;
                  }}
                  href={link.hash}
                  onMouseEnter={handleMouseEnter}
                  className={className}
                >
                  <span className="relative z-10">{link.label}</span>
                </a>
              ) : (
                <Link
                  key={link.hash}
                  ref={(el) => {
                    linkRefs.current[link.hash] = el;
                  }}
                  href={`/${link.hash}`}
                  onMouseEnter={handleMouseEnter}
                  className={className}
                >
                  <span className="relative z-10">{link.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <LanguageSwitcher
              variant={overDarkHero ? "dark" : "light"}
              direction="down"
            />

            {user ? (
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  href="/dashboard"
                  className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[14px] font-medium transition lg:text-[15px] ${
                    overDarkHero
                      ? "border-white/20 bg-white/10 text-[#FCFEFB] hover:bg-white/20"
                      : "border-[#B5B5BF]/60 bg-zinc-50 text-[#0E1116] hover:border-[#DE000F]/50 hover:bg-red-50/40"
                  }`}
                >
                  <User className="h-4 w-4 text-[#DE000F]" />
                  <span className="max-w-[100px] truncate">{firstName}</span>
                </Link>
                <button
                  type="button"
                  onClick={() => void handleSignOut()}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[14px] font-medium transition lg:text-[15px] ${
                    overDarkHero
                      ? "border-white/20 text-[#FCFEFB]/90 hover:bg-white/10"
                      : "border-[#B5B5BF]/60 text-[#25262B] hover:border-[#0E1116] hover:text-[#0E1116]"
                  }`}
                >
                  <LogOut className="h-4 w-4" />
                  <span className="hidden xl:inline">{t("signOut")}</span>
                </button>
              </div>
            ) : (
              <div className="hidden items-center gap-1.5 sm:flex">
                <Link
                  href="/sign-in"
                  className={`whitespace-nowrap rounded-xl px-2.5 py-2 text-[15px] font-medium transition lg:px-3 lg:text-[16px] ${
                    overDarkHero
                      ? "text-[#FCFEFB]/90 hover:bg-white/10 hover:text-[#FCFEFB]"
                      : "text-[#25262B] hover:bg-[#0E1116]/[0.06] hover:text-[#0E1116]"
                  }`}
                >
                  {t("signIn")}
                </Link>
                <Link
                  href="/register"
                  className="whitespace-nowrap rounded-xl bg-[#DE000F] px-3.5 py-2 text-[15px] font-semibold text-[#FCFEFB] shadow-sm shadow-[#310003]/30 transition hover:bg-[#CC040F] lg:px-4 lg:text-[16px]"
                >
                  {t("register")}
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setOpen((prev) => !prev)}
              className={`inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border transition md:hidden ${
                overDarkHero
                  ? "border-white/20 text-[#FCFEFB] hover:bg-white/10"
                  : "border-[#B5B5BF]/60 text-[#0E1116] hover:bg-zinc-100"
              }`}
              aria-label="Toggle menu"
              aria-expanded={open}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>
      </header>

      {/* Mobile dimmed backdrop */}
      <div
        aria-hidden="true"
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-[60] bg-[#0E1116]/65 backdrop-blur-sm transition-opacity duration-300 md:hidden ${
          open
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
      />

      {/* Mobile right-side slide-in drawer */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        aria-hidden={!open}
        className={`fixed inset-y-0 right-0 z-[70] flex w-[min(84vw,320px)] flex-col border-l border-white/10 bg-[#0E1116]/96 text-[#FCFEFB] shadow-[-20px_0_60px_rgba(0,0,0,0.55)] backdrop-blur-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:hidden ${
          open
            ? "pointer-events-auto translate-x-0"
            : "pointer-events-none translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
          <TaurusLogo size="sm" theme="dark" />
          <button
            type="button"
            onClick={() => setOpen(false)}
            tabIndex={open ? undefined : -1}
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl border border-white/15 bg-white/5 text-[#FCFEFB] transition hover:bg-white/15"
            aria-label="Close menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav
          className="flex flex-1 flex-col gap-1.5 overflow-y-auto px-4 py-5"
          aria-label="Mobile navigation"
        >
          {links.map((link) => {
            const isActive = isHome && activeHash === link.hash;
            const linkClass = `flex items-center justify-between rounded-xl px-4 py-3 text-[15px] font-medium transition ${
              isActive
                ? "bg-white/10 text-[#FCFEFB]"
                : "text-[#FCFEFB]/80 hover:bg-white/8 hover:text-[#FCFEFB]"
            }`;
            const content = (
              <>
                <span>{link.label}</span>
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 rounded-full bg-[#DE000F] shadow-[0_0_8px_rgba(222,0,15,0.75)]"
                  />
                )}
              </>
            );

            return isHome ? (
              <a
                key={link.hash}
                href={link.hash}
                onClick={() => setOpen(false)}
                tabIndex={open ? undefined : -1}
                className={linkClass}
              >
                {content}
              </a>
            ) : (
              <Link
                key={link.hash}
                href={`/${link.hash}`}
                onClick={() => setOpen(false)}
                tabIndex={open ? undefined : -1}
                className={linkClass}
              >
                {content}
              </Link>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4">
          {user ? (
            <div className="flex flex-col gap-2.5">
              <Link
                href="/dashboard"
                onClick={() => setOpen(false)}
                tabIndex={open ? undefined : -1}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/5 px-4 py-2.5 text-[15px] font-medium text-[#FCFEFB] transition hover:bg-white/10"
              >
                <User className="h-4 w-4 text-[#DE000F]" />
                <span className="truncate">{user.fullName}</span>
              </Link>
              <button
                type="button"
                onClick={() => void handleSignOut()}
                tabIndex={open ? undefined : -1}
                className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-white/15 bg-transparent px-4 py-2.5 text-[14px] font-medium text-[#FCFEFB]/85 transition hover:bg-white/10 hover:text-[#FCFEFB]"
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
                tabIndex={open ? undefined : -1}
                className="inline-flex justify-center rounded-xl border border-white/20 bg-white/5 px-4 py-2.5 text-[15px] font-semibold text-[#FCFEFB] transition hover:bg-white/10"
              >
                {t("signIn")}
              </Link>
              <Link
                href="/register"
                onClick={() => setOpen(false)}
                tabIndex={open ? undefined : -1}
                className="inline-flex justify-center rounded-xl bg-[#DE000F] px-4 py-2.5 text-[15px] font-semibold text-[#FCFEFB] transition hover:bg-[#CC040F]"
              >
                {t("register")}
              </Link>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
