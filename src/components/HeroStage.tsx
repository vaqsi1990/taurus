"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  MessageCircle,
  PackageSearch,
  Search,
  Ship,
} from "lucide-react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { useTranslations } from "next-intl";
import type { Auction, Port } from "@/components/ImportCalculator";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { COMPANY } from "@/lib/company";

type TrackShipment = {
  vin: string;
  containerNumber: string;
  vehicle: string;
  originPort: string;
  destinationPort: string;
  stageIndex: number;
  eta: string;
  demo?: boolean;
};

type TrackState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "found"; shipment: TrackShipment }
  | { status: "not_found" };

const DEMO_CODES = ["58ABZ1B19MU104821", "TAURUS2026"] as const;
const STAGE_KEYS = ["s0", "s1", "s2", "s3"] as const;

export function HeroStage() {
  const t = useTranslations("Hero");
  const tCalc = useTranslations("Calculator");
  const { scrollToTarget } = useSmoothScroll();

  const [tab, setTab] = useState<"quote" | "track">("quote");
  const [auction, setAuction] = useState<Auction>("copart");
  const [port, setPort] = useState<Port>("poti");
  const [query, setQuery] = useState("");
  const [trackCode, setTrackCode] = useState("");
  const [trackState, setTrackState] = useState<TrackState>({ status: "idle" });
  const heroRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const imgScale = useTransform(scrollYProgress, [0, 1], [1, 1.07]);
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "5%"]);

  function handleDockSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const trimmed = query.trim();

    if (trimmed) {
      const portLabel = tCalc(`ports.${port}`);
      window.dispatchEvent(
        new CustomEvent("prefill-quote", {
          detail: {
            carInfo: `${auction.toUpperCase()} · ${portLabel} — ${trimmed}`,
          },
        })
      );
      scrollToTarget("#contact");
    } else {
      window.dispatchEvent(
        new CustomEvent("prefill-calculator", {
          detail: { auction, port },
        })
      );
      scrollToTarget("#calculator");
    }
  }

  async function lookupShipment(code: string) {
    const cleaned = code.trim();
    if (cleaned.length < 4) {
      setTrackState({ status: "not_found" });
      return;
    }

    setTrackCode(cleaned);
    setTrackState({ status: "loading" });

    try {
      const res = await fetch(
        `/api/track?q=${encodeURIComponent(cleaned)}`,
        { cache: "no-store" }
      );
      const data = (await res.json()) as {
        ok?: boolean;
        shipment?: TrackShipment;
      };
      if (!res.ok || !data.ok || !data.shipment) {
        setTrackState({ status: "not_found" });
        return;
      }
      setTrackState({ status: "found", shipment: data.shipment });
    } catch {
      setTrackState({ status: "not_found" });
    }
  }

  function handleTrackSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    void lookupShipment(trackCode);
  }

  return (
    <section id="hero" className="relative bg-white">
      {/* Big Full-Bleed Photorealistic Hero */}
      <div
        ref={heroRef}
        className="relative mt-16 flex min-h-[78vh] w-full flex-col justify-end overflow-hidden bg-[#0b1220] sm:min-h-[82vh] lg:mt-20 lg:min-h-[84vh]"
      >
        <motion.div
          style={{ scale: imgScale, y: imgY }}
          className="absolute inset-0 will-change-transform"
        >
          <Image
            src="/images/hero-studio.jpg"
            alt={t("bannerAlt")}
            fill
            priority
            sizes="100vw"
            className="object-cover object-right sm:object-center"
          />
        </motion.div>

        {/* Clean left/bottom editorial scrim keeping right-side cars vivid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#070b14]/88 via-[#070b14]/50 via-48% to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#070b14]/80 via-[#070b14]/20 via-35% to-transparent"
        />

        {/* Text on Left Negative Space */}
        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 pt-32 pb-24 sm:px-6 sm:pb-28 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-[0.14em] text-white uppercase backdrop-blur-md"
          >
            <span className="h-2 w-2 rounded-full bg-[#dc2626]" />
            {t("eyebrow")}
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.65,
              delay: 0.08,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mt-5 max-w-3xl text-2xl font-bold tracking-tight text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)] sm:text-3xl lg:text-[40px] lg:leading-[1.12]"
          >
            {t("title")}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.65,
              delay: 0.16,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mt-4 max-w-xl text-base leading-relaxed text-zinc-200/95 sm:text-lg"
          >
            {t("subtitle")}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.65,
              delay: 0.24,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <button
              type="button"
              onClick={() => scrollToTarget("#calculator")}
              className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#dc2626] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-red-950/40 transition hover:bg-[#b91c1c]"
            >
              {t("primaryCta")}
              <ArrowRight className="h-4 w-4" />
            </button>
            <a
              href={`https://wa.me/${COMPANY.phoneDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-emerald-400/40 bg-emerald-500/20 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-emerald-500/35"
            >
              <MessageCircle className="h-4 w-4 text-emerald-300" />
              {t("whatsappCta")}
            </a>
          </motion.div>
        </div>
      </div>

      {/* Overlapping Floating White 2-Tab Dock (Quote + Live VIN Tracking) */}
      <div className="relative z-20 mx-auto -mt-12 max-w-5xl px-4 pb-10 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.26, ease: [0.22, 1, 0.36, 1] }}
          className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-[0_24px_60px_-18px_rgba(15,23,42,0.18)]"
        >
          {/* Tabs */}
          <div className="flex border-b border-zinc-200 bg-zinc-50/80 px-2 pt-2">
            <button
              type="button"
              onClick={() => setTab("quote")}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-t-xl px-4 py-2.5 text-xs font-semibold tracking-wide transition sm:px-5 sm:text-sm ${
                tab === "quote"
                  ? "border-x border-t border-zinc-200 bg-white text-zinc-950"
                  : "text-zinc-500 hover:text-zinc-800"
              }`}
            >
              <Search className="h-4 w-4 text-[#dc2626]" />
              {t("tabs.quote")}
            </button>
            <button
              type="button"
              onClick={() => setTab("track")}
              className={`inline-flex cursor-pointer items-center gap-2 rounded-t-xl px-4 py-2.5 text-xs font-semibold tracking-wide transition sm:px-5 sm:text-sm ${
                tab === "track"
                  ? "border-x border-t border-zinc-200 bg-white text-zinc-950"
                  : "text-zinc-500 hover:text-zinc-800"
              }`}
            >
              <PackageSearch className="h-4 w-4 text-[#dc2626]" />
              {t("tabs.track")}
            </button>
          </div>

          <AnimatePresence mode="wait">
            {tab === "quote" ? (
              <motion.form
                key="quote-tab"
                onSubmit={handleDockSubmit}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="grid gap-2 p-2.5 md:grid-cols-12 md:items-center md:gap-0 md:divide-x md:divide-zinc-200"
              >
                <div className="px-3 py-1.5 md:col-span-2">
                  <label
                    htmlFor="hero-auction"
                    className="block text-[10px] font-semibold tracking-wider text-zinc-400 uppercase"
                  >
                    {tCalc("auctionLabel")}
                  </label>
                  <select
                    id="hero-auction"
                    value={auction}
                    onChange={(e) => setAuction(e.target.value as Auction)}
                    className="mt-0.5 w-full cursor-pointer bg-transparent text-sm font-semibold text-zinc-950 outline-none"
                  >
                    <option value="copart">Copart</option>
                    <option value="iaai">IAAI</option>
                    <option value="manheim">Manheim</option>
                  </select>
                </div>

                <div className="px-3 py-1.5 md:col-span-5">
                  <label
                    htmlFor="hero-query"
                    className="block text-[10px] font-semibold tracking-wider text-zinc-400 uppercase"
                  >
                    VIN / Lot
                  </label>
                  <div className="mt-0.5 flex items-center gap-2">
                    <Search className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                    <input
                      id="hero-query"
                      type="text"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={t("searchPlaceholder")}
                      className="w-full min-w-0 bg-transparent text-sm text-zinc-950 outline-none placeholder:text-zinc-400"
                    />
                  </div>
                </div>

                <div className="px-3 py-1.5 md:col-span-2">
                  <label
                    htmlFor="hero-port"
                    className="block text-[10px] font-semibold tracking-wider text-zinc-400 uppercase"
                  >
                    {tCalc("portLabel")}
                  </label>
                  <select
                    id="hero-port"
                    value={port}
                    onChange={(e) => setPort(e.target.value as Port)}
                    className="mt-0.5 w-full cursor-pointer bg-transparent text-sm font-semibold text-zinc-950 outline-none"
                  >
                    <option value="poti">{tCalc("ports.poti")}</option>
                    <option value="batumi">{tCalc("ports.batumi")}</option>
                  </select>
                </div>

                <div className="pt-1 md:col-span-3 md:pt-0 md:pl-2">
                  <button
                    type="submit"
                    className="inline-flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#dc2626] px-5 text-sm font-semibold text-white transition hover:bg-[#b91c1c]"
                  >
                    {t("searchCta")}
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </motion.form>
            ) : (
              <motion.div
                key="track-tab"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.18 }}
                className="p-3 sm:p-4"
              >
                <form
                  onSubmit={handleTrackSubmit}
                  className="flex flex-col gap-2 sm:flex-row"
                >
                  <div className="flex flex-1 items-center gap-2.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5 focus-within:border-zinc-900 focus-within:bg-white">
                    <Ship className="h-4 w-4 shrink-0 text-zinc-400" />
                    <input
                      id="hero-track-input"
                      type="text"
                      value={trackCode}
                      onChange={(e) => setTrackCode(e.target.value)}
                      placeholder={t("trackPlaceholder")}
                      className="w-full min-w-0 bg-transparent font-mono text-sm text-zinc-950 uppercase outline-none placeholder:font-sans placeholder:normal-case placeholder:text-zinc-400"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={trackState.status === "loading"}
                    className="inline-flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-zinc-950 px-6 text-sm font-semibold text-white transition hover:bg-zinc-800 disabled:opacity-60"
                  >
                    {trackState.status === "loading" ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        {t("trackLoading")}
                      </>
                    ) : (
                      t("trackCta")
                    )}
                  </button>
                </form>

                {/* Demo chips */}
                <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-zinc-500">
                  <span>{t("trackDemoLabel")}</span>
                  {DEMO_CODES.map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => void lookupShipment(code)}
                      className="cursor-pointer rounded-md border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-700 transition hover:border-[#dc2626] hover:text-[#dc2626]"
                    >
                      {code}
                    </button>
                  ))}
                </div>

                {/* Result panel */}
                {trackState.status === "not_found" && (
                  <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-medium text-amber-900">
                    {t("trackNotFound")}
                  </p>
                )}

                {trackState.status === "found" && (
                  <div className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-3">
                      <div>
                        <p className="text-sm font-bold text-zinc-950">
                          {trackState.shipment.vehicle}
                        </p>
                        <p className="font-mono text-[11px] text-zinc-500">
                          VIN: {trackState.shipment.vin} · {t("trackContainer")}:{" "}
                          {trackState.shipment.containerNumber}
                        </p>
                      </div>
                      <div className="text-right text-xs">
                        <span className="block text-zinc-500">
                          {t("trackRoute")}:{" "}
                          <strong className="text-zinc-900">
                            {trackState.shipment.originPort} →{" "}
                            {trackState.shipment.destinationPort}
                          </strong>
                        </span>
                        <span className="block font-semibold text-emerald-700">
                          {t("trackEta")}: {trackState.shipment.eta}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {STAGE_KEYS.map((stageKey, idx) => {
                        const completed = idx <= trackState.shipment.stageIndex;
                        return (
                          <div key={stageKey} className="flex items-center gap-2">
                            <CheckCircle2
                              className={`h-4 w-4 shrink-0 ${
                                completed ? "text-emerald-600" : "text-zinc-300"
                              }`}
                            />
                            <span
                              className={`text-xs font-medium ${
                                completed ? "text-zinc-950" : "text-zinc-400"
                              }`}
                            >
                              {t(`trackStages.${stageKey}`)}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
