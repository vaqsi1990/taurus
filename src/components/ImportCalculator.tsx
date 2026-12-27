"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { useTranslations } from "next-intl";
import { SpotlightCard } from "@/components/SpotlightCard";

export type Auction = "copart" | "iaai" | "manheim";
export type LocationKey =
  | "nj"
  | "md"
  | "ga"
  | "jax"
  | "fl"
  | "tx"
  | "dal"
  | "il"
  | "mi"
  | "ca"
  | "sac"
  | "wa";
export type VehicleType = "sedan" | "suv" | "pickup";
export type Port = "poti" | "batumi";
export type FuelType = "petrol" | "hybrid" | "electric";

const LOCATIONS: Record<LocationKey, { towing: number; ocean: number }> = {
  nj: { towing: 340, ocean: 1150 },
  md: { towing: 360, ocean: 1165 },
  ga: { towing: 380, ocean: 1180 },
  jax: { towing: 395, ocean: 1195 },
  fl: { towing: 420, ocean: 1220 },
  tx: { towing: 520, ocean: 1350 },
  dal: { towing: 590, ocean: 1350 },
  il: { towing: 640, ocean: 1320 },
  mi: { towing: 610, ocean: 1320 },
  ca: { towing: 480, ocean: 1580 },
  sac: { towing: 550, ocean: 1620 },
  wa: { towing: 520, ocean: 1650 },
};

const TYPE_ADJUSTMENT: Record<VehicleType, number> = {
  sedan: 0,
  suv: 180,
  pickup: 360,
};

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 11 }, (_, i) => CURRENT_YEAR - i);
const ENGINE_OPTIONS = [1500, 1800, 2000, 2400, 2500, 3000, 3500, 4000, 4400, 5000];

const SERVICE_FEE = 450;
const GEL_PER_USD = 2.72;
const FIXED_CUSTOMS_FEES_GEL = 480; // clearance + declaration + plates + MIA registration + acts

function calcAuctionFee(bid: number, auction: Auction): number {
  const base =
    bid < 2500
      ? 395
      : bid < 5000
        ? 525
        : bid < 10000
          ? 645
          : bid < 15000
            ? 745
            : bid < 25000
              ? 885
              : Math.round(bid * 0.04 + 120);
  if (auction === "iaai") return base + 25;
  if (auction === "manheim") return Math.max(295, Math.round(base * 0.78));
  return base;
}

/**
 * Georgian customs clearance estimate (Law No. 1477, LHD passenger vehicles)
 */
function calcGeorgiaCustoms(
  year: number,
  engineCc: number,
  fuel: FuelType
): {
  exciseGel: number;
  dutyGel: number;
  fixedFeesGel: number;
  totalGel: number;
  totalUsd: number;
} {
  if (fuel === "electric") {
    const totalGel = FIXED_CUSTOMS_FEES_GEL;
    return {
      exciseGel: 0,
      dutyGel: 0,
      fixedFeesGel: FIXED_CUSTOMS_FEES_GEL,
      totalGel,
      totalUsd: Math.round(totalGel / GEL_PER_USD),
    };
  }

  const age = Math.max(0, CURRENT_YEAR - year);
  const exciseRate =
    fuel === "hybrid" ? (age <= 6 ? 0.9 : 2.7) : age <= 6 ? 1.5 : 4.5;
  const exciseGel = Math.round(engineCc * exciseRate);
  const dutyGel = Math.round(engineCc * 0.05 + engineCc * age * 0.0025);
  const totalGel = exciseGel + dutyGel + FIXED_CUSTOMS_FEES_GEL;

  return {
    exciseGel,
    dutyGel,
    fixedFeesGel: FIXED_CUSTOMS_FEES_GEL,
    totalGel,
    totalUsd: Math.round(totalGel / GEL_PER_USD),
  };
}

function formatUsd(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`;
}

function formatGel(amount: number): string {
  return `${amount.toLocaleString("en-US")} ₾`;
}

export function ImportCalculator() {
  const t = useTranslations("Calculator");
  const [auction, setAuction] = useState<Auction>("copart");
  const [location, setLocation] = useState<LocationKey>("nj");
  const [vehicleType, setVehicleType] = useState<VehicleType>("sedan");
  const [port, setPort] = useState<Port>("poti");
  const [bid, setBid] = useState<number>(8500);
  const [includeCustoms, setIncludeCustoms] = useState<boolean>(true);
  const [year, setYear] = useState<number>(2021);
  const [engineCc, setEngineCc] = useState<number>(2500);
  const [fuel, setFuel] = useState<FuelType>("hybrid");

  useEffect(() => {
    function onPrefillCalc(event: Event) {
      const custom = event as CustomEvent<{
        auction?: Auction;
        location?: LocationKey;
        vehicleType?: VehicleType;
        port?: Port;
        bid?: number;
        year?: number;
        engineCc?: number;
        fuel?: FuelType;
      }>;
      if (custom.detail?.auction) setAuction(custom.detail.auction);
      if (custom.detail?.location) setLocation(custom.detail.location);
      if (custom.detail?.vehicleType) setVehicleType(custom.detail.vehicleType);
      if (custom.detail?.port) setPort(custom.detail.port);
      if (typeof custom.detail?.bid === "number") setBid(custom.detail.bid);
      if (typeof custom.detail?.year === "number") setYear(custom.detail.year);
      if (
        typeof custom.detail?.engineCc === "number" &&
        ENGINE_OPTIONS.includes(custom.detail.engineCc)
      ) {
        setEngineCc(custom.detail.engineCc);
      }
      if (custom.detail?.fuel) setFuel(custom.detail.fuel);
    }

    window.addEventListener("prefill-calculator", onPrefillCalc);
    return () =>
      window.removeEventListener("prefill-calculator", onPrefillCalc);
  }, []);

  const breakdown = useMemo(() => {
    const safeBid = Number.isFinite(bid)
      ? Math.max(500, Math.min(80000, bid))
      : 8500;
    const auctionFee = calcAuctionFee(safeBid, auction);
    const hub = LOCATIONS[location];
    const inlandTowing =
      hub.towing + Math.round(TYPE_ADJUSTMENT[vehicleType] * 0.35);
    const oceanFreight =
      hub.ocean +
      Math.round(TYPE_ADJUSTMENT[vehicleType] * 0.65) +
      (port === "batumi" ? 80 : 0);
    const feesTotal = auctionFee + SERVICE_FEE;
    const shippingTotal = inlandTowing + oceanFreight;
    const portSubtotal = safeBid + feesTotal + shippingTotal;
    const customs = calcGeorgiaCustoms(year, engineCc, fuel);
    const customsUsd = includeCustoms ? customs.totalUsd : 0;
    const grandTotal = portSubtotal + customsUsd;

    return {
      safeBid,
      auctionFee,
      inlandTowing,
      oceanFreight,
      portSubtotal,
      customs,
      grandTotal,
      bidPct: (safeBid / grandTotal) * 100,
      shipPct: (shippingTotal / grandTotal) * 100,
      feePct: (feesTotal / grandTotal) * 100,
      customsPct: (customsUsd / grandTotal) * 100,
    };
  }, [auction, location, vehicleType, port, bid, includeCustoms, year, engineCc, fuel]);

  function handleRequestExact() {
    const engineLabel = fuel === "electric" ? "EV" : `${(engineCc / 1000).toFixed(1)}L`;
    const summary = `${auction.toUpperCase()} · ${t(`locations.${location}`)} · ${year} ${engineLabel} (${t(`fuels.${fuel}`)}) → ${t(`ports.${port}`)} (Bid ${formatUsd(breakdown.safeBid)})`;
    window.dispatchEvent(
      new CustomEvent("prefill-quote", {
        detail: {
          carInfo: summary,
          budget: formatUsd(breakdown.grandTotal),
        },
      })
    );
    window.dispatchEvent(
      new CustomEvent("smooth-scroll-to", {
        detail: { target: "#contact" },
      })
    );
  }

  return (
    <section
      id="calculator"
      className="relative scroll-mt-16 border-y border-zinc-200 bg-zinc-50/80 py-10 sm:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col justify-between gap-2.5 border-b border-zinc-200 pb-4 sm:gap-4 sm:pb-8 md:flex-row md:items-end"
        >
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#DE000F] uppercase">
              {t("eyebrow")}
            </p>
            <h2 className="mt-2.5 text-3xl font-semibold tracking-tight text-[#0E1116] sm:text-4xl lg:text-5xl">
              {t("title")}
            </h2>
          </div>
          <p className="max-w-md text-sm leading-relaxed text-zinc-600">
            {t("subtitle")}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="mt-5 sm:mt-10"
        >
          <SpotlightCard accent="silver">
            <div className="grid lg:grid-cols-12">
              {/* Controls */}
              <div className="p-4 sm:p-10 lg:col-span-7">
                <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
                  <div>
                    <label className="block text-xs font-medium tracking-wider text-zinc-500 uppercase">
                      {t("auctionLabel")}
                    </label>
                    <div className="mt-2 inline-flex w-full rounded-lg border border-zinc-200 bg-zinc-50 p-1">
                      {(["copart", "iaai", "manheim"] as const).map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setAuction(item)}
                          aria-pressed={auction === item}
                          className={`flex-1 cursor-pointer rounded-md py-2 text-[11px] font-semibold tracking-wider uppercase transition ${
                            auction === item
                              ? "bg-zinc-950 text-white shadow-xs"
                              : "text-zinc-600 hover:text-zinc-950"
                          }`}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium tracking-wider text-zinc-500 uppercase">
                      {t("portLabel")}
                    </label>
                    <div className="mt-2 inline-flex w-full rounded-lg border border-zinc-200 bg-zinc-50 p-1">
                      {(["poti", "batumi"] as const).map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setPort(item)}
                          aria-pressed={port === item}
                          className={`flex-1 cursor-pointer rounded-md py-2 text-xs font-semibold transition ${
                            port === item
                              ? "bg-zinc-950 text-white shadow-xs"
                              : "text-zinc-600 hover:text-zinc-950"
                          }`}
                        >
                          {t(`ports.${item}`)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="calc-location"
                      className="block text-xs font-medium tracking-wider text-zinc-500 uppercase"
                    >
                      {t("locationLabel")}
                    </label>
                    <select
                      id="calc-location"
                      value={location}
                      onChange={(e) =>
                        setLocation(e.target.value as LocationKey)
                      }
                      className="mt-2 w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-900 transition outline-none focus:border-zinc-950"
                    >
                      {(Object.keys(LOCATIONS) as LocationKey[]).map((key) => (
                        <option key={key} value={key}>
                          {t(`locations.${key}`)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium tracking-wider text-zinc-500 uppercase">
                      {t("vehicleTypeLabel")}
                    </label>
                    <select
                      aria-label={t("vehicleTypeLabel")}
                      value={vehicleType}
                      onChange={(e) =>
                        setVehicleType(e.target.value as VehicleType)
                      }
                      className="mt-2 w-full rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-900 transition outline-none focus:border-zinc-950"
                    >
                      {(["sedan", "suv", "pickup"] as const).map((type) => (
                        <option key={type} value={type}>
                          {t(`types.${type}`)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <div className="flex items-center justify-between gap-4">
                      <label
                        htmlFor="calc-bid"
                        className="block text-xs font-medium tracking-wider text-zinc-500 uppercase"
                      >
                        {t("bidLabel")}
                      </label>
                      <div className="relative w-36">
                        <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-zinc-400">
                          $
                        </span>
                        <input
                          id="calc-bid"
                          type="number"
                          min={500}
                          max={80000}
                          step={250}
                          value={bid}
                          onChange={(e) => setBid(Number(e.target.value) || 0)}
                          className="w-full rounded-lg border border-zinc-200 bg-white py-2 pr-3 pl-7 text-right font-mono text-sm font-semibold text-zinc-950 tabular-nums outline-none focus:border-zinc-950"
                        />
                      </div>
                    </div>
                    <input
                      type="range"
                      min={1000}
                      max={60000}
                      step={250}
                      value={Math.min(60000, Math.max(1000, bid))}
                      onChange={(e) => setBid(Number(e.target.value))}
                      className="mt-3.5 h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-[#B5B5BF]/50 accent-[#DE000F]"
                      aria-label={t("bidLabel")}
                    />
                    <div className="mt-1.5 flex justify-between font-mono text-[11px] text-zinc-400 tabular-nums">
                      <span>$1,000</span>
                      <span>$30,000</span>
                      <span>$60,000</span>
                    </div>
                  </div>

                  {/* Georgian Customs Block */}
                  <div className="rounded-xl border border-zinc-200 bg-zinc-50/80 p-3 sm:col-span-2 sm:p-4">
                    <label className="flex cursor-pointer items-center justify-between gap-3">
                      <span className="text-sm font-semibold text-zinc-950">
                        {t("includeCustomsLabel")}
                      </span>
                      <input
                        type="checkbox"
                        checked={includeCustoms}
                        onChange={(e) => setIncludeCustoms(e.target.checked)}
                        className="h-4 w-4 cursor-pointer accent-[#DE000F]"
                      />
                    </label>

                    {includeCustoms && (
                      <div className="mt-3 grid gap-3 sm:mt-4 sm:grid-cols-3 sm:gap-4">
                        <div>
                          <label
                            htmlFor="calc-year"
                            className="block text-[11px] font-medium tracking-wide text-zinc-500 uppercase"
                          >
                            {t("yearLabel")}
                          </label>
                          <select
                            id="calc-year"
                            value={year}
                            onChange={(e) => setYear(Number(e.target.value))}
                            className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 font-mono text-sm font-medium text-zinc-900 outline-none focus:border-zinc-950"
                          >
                            {YEARS.map((y) => (
                              <option key={y} value={y}>
                                {y}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="calc-fuel"
                            className="block text-[11px] font-medium tracking-wide text-zinc-500 uppercase"
                          >
                            {t("fuelLabel")}
                          </label>
                          <select
                            id="calc-fuel"
                            value={fuel}
                            onChange={(e) => setFuel(e.target.value as FuelType)}
                            className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm font-medium text-zinc-900 outline-none focus:border-zinc-950"
                          >
                            <option value="petrol">{t("fuels.petrol")}</option>
                            <option value="hybrid">{t("fuels.hybrid")}</option>
                            <option value="electric">
                              {t("fuels.electric")}
                            </option>
                          </select>
                        </div>

                        <div>
                          <label
                            htmlFor="calc-engine"
                            className="block text-[11px] font-medium tracking-wide text-zinc-500 uppercase"
                          >
                            {t("engineLabel")}
                          </label>
                          <select
                            id="calc-engine"
                            value={engineCc}
                            disabled={fuel === "electric"}
                            onChange={(e) =>
                              setEngineCc(Number(e.target.value))
                            }
                            className="mt-1.5 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 font-mono text-sm font-medium text-zinc-900 outline-none focus:border-zinc-950 disabled:cursor-not-allowed disabled:bg-zinc-100 disabled:text-zinc-400"
                          >
                            {ENGINE_OPTIONS.map((cc) => (
                              <option key={cc} value={cc}>
                                {(cc / 1000).toFixed(1)}L ({cc} cc)
                              </option>
                            ))}
                          </select>
                        </div>

                        {fuel === "electric" && (
                          <p className="text-xs font-semibold text-emerald-700 sm:col-span-3">
                            {t("evExemptNote")}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Readout */}
              <div className="flex flex-col justify-between border-t border-zinc-200 bg-zinc-50/70 p-4 sm:p-10 lg:col-span-5 lg:border-t-0 lg:border-l">
                <div>
                  <div className="flex items-center justify-between border-b border-zinc-200 pb-3 sm:pb-4">
                    <h3 className="text-xs font-semibold tracking-[0.14em] text-zinc-500 uppercase">
                      {t("breakdownTitle")}
                    </h3>
                    <span className="font-mono text-[11px] font-semibold text-[#054E9B] uppercase">
                      {auction} · {t(`ports.${port}`)}
                    </span>
                  </div>

                  {/* 4-segment proportional visual bar */}
                  <div className="mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-zinc-200 sm:mt-5">
                    <motion.div
                      animate={{ width: `${breakdown.bidPct}%` }}
                      transition={{ duration: 0.35, ease: "easeOut" }}
                      className="h-full bg-[#0E1116]"
                    />
                    <motion.div
                      animate={{ width: `${breakdown.shipPct}%` }}
                      transition={{ duration: 0.35, ease: "easeOut" }}
                      className="h-full bg-[#054E9B]"
                    />
                    <motion.div
                      animate={{ width: `${breakdown.feePct}%` }}
                      transition={{ duration: 0.35, ease: "easeOut" }}
                      className="h-full bg-[#DE000F]"
                    />
                    {includeCustoms && (
                      <motion.div
                        animate={{ width: `${breakdown.customsPct}%` }}
                        transition={{ duration: 0.35, ease: "easeOut" }}
                        className="h-full bg-emerald-600"
                      />
                    )}
                  </div>

                  <dl className="mt-4 space-y-2 text-sm sm:mt-5 sm:space-y-2.5">
                    <div className="flex items-center justify-between">
                      <dt className="flex items-center gap-2 text-zinc-600">
                        <span className="h-2 w-2 rounded-full bg-[#0E1116]" />
                        {t("bidPrice")}
                      </dt>
                      <dd className="font-mono font-medium text-[#0E1116] tabular-nums">
                        {formatUsd(breakdown.safeBid)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="flex items-center gap-2 text-zinc-600">
                        <span className="h-2 w-2 rounded-full bg-[#054E9B]" />
                        {t("inlandTowing")}
                      </dt>
                      <dd className="font-mono font-medium text-[#0E1116] tabular-nums">
                        {formatUsd(breakdown.inlandTowing)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="flex items-center gap-2 text-zinc-600">
                        <span className="h-2 w-2 rounded-full bg-[#5F7187]" />
                        {t("oceanFreight")}
                      </dt>
                      <dd className="font-mono font-medium text-[#0E1116] tabular-nums">
                        {formatUsd(breakdown.oceanFreight)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="flex items-center gap-2 text-zinc-600">
                        <span className="h-2 w-2 rounded-full bg-[#DE000F]" />
                        {t("auctionFee")}
                      </dt>
                      <dd className="font-mono font-medium text-[#0E1116] tabular-nums">
                        {formatUsd(breakdown.auctionFee)}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between">
                      <dt className="flex items-center gap-2 text-zinc-600">
                        <span className="h-2 w-2 rounded-full bg-[#B5B5BF]" />
                        {t("serviceFee")}
                      </dt>
                      <dd className="font-mono font-medium text-[#0E1116] tabular-nums">
                        {formatUsd(SERVICE_FEE)}
                      </dd>
                    </div>
                  </dl>

                  {includeCustoms && (
                    <div className="mt-4 rounded-xl border border-emerald-200/80 bg-emerald-50/70 p-3.5 text-xs">
                      <div className="flex items-center justify-between font-semibold text-emerald-950">
                        <span className="flex items-center gap-1.5">
                          <span className="h-2 w-2 rounded-full bg-emerald-600" />
                          {t("customsTotalLabel")}
                        </span>
                        <span className="font-mono tabular-nums">
                          {formatGel(breakdown.customs.totalGel)} (~
                          {formatUsd(breakdown.customs.totalUsd)})
                        </span>
                      </div>
                      <div className="mt-2 space-y-1 text-[11px] text-emerald-800/90">
                        <div className="flex justify-between">
                          <span>{t("customsExciseLabel")}</span>
                          <span className="font-mono">
                            {formatGel(breakdown.customs.exciseGel)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>{t("customsDutyLabel")}</span>
                          <span className="font-mono">
                            {formatGel(breakdown.customs.dutyGel)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span>{t("customsFeesLabel")}</span>
                          <span className="font-mono">
                            {formatGel(breakdown.customs.fixedFeesGel)}
                          </span>
                        </div>
                      </div>
                      <p className="mt-2 border-t border-emerald-200/70 pt-1.5 text-[10px] text-emerald-700">
                        {t("gelRateNote")}
                      </p>
                    </div>
                  )}

                  <div className="mt-4 border-t border-zinc-200 pt-4 sm:mt-6 sm:pt-5">
                    {includeCustoms && (
                      <div className="mb-2 flex items-center justify-between text-xs text-zinc-500">
                        <span>{t("portSubtotalLabel")}</span>
                        <span className="font-mono font-medium tabular-nums">
                          {formatUsd(breakdown.portSubtotal)}
                        </span>
                      </div>
                    )}
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-sm font-semibold text-zinc-800">
                        {includeCustoms
                          ? t("turnkeyTotalLabel")
                          : t("totalLabel")}
                      </span>
                      <motion.span
                        key={breakdown.grandTotal}
                        initial={{ opacity: 0.6, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.22 }}
                        className="font-mono text-3xl font-bold tracking-tight text-zinc-950 tabular-nums sm:text-4xl"
                      >
                        {formatUsd(breakdown.grandTotal)}
                      </motion.span>
                    </div>
                    <p className="mt-2.5 text-[11px] leading-relaxed text-zinc-500">
                      {t("disclaimer")}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleRequestExact}
                  className="mt-4 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#DE000F] px-5 py-3.5 text-sm font-semibold text-[#FCFEFB] shadow-md shadow-[#310003]/20 transition hover:bg-[#CC040F] sm:mt-7"
                >
                  {t("requestExactCta")}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </SpotlightCard>
        </motion.div>
      </div>
    </section>
  );
}
