"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, TrendingDown } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import type {
  Auction,
  FuelType,
  LocationKey,
  VehicleType,
} from "@/components/ImportCalculator";

type ShowcaseCar = {
  key: "giulia" | "prius" | "tesla";
  image: string;
  auction: Auction;
  lot: string;
  location: LocationKey;
  vehicleType: VehicleType;
  bid: number;
  delivered: number;
  marketPrice: number;
  year: number;
  engineCc: number;
  fuel: FuelType;
};

const SHOWCASE_CARS: ShowcaseCar[] = [
  {
    key: "giulia",
    image: "/images/cars/alfa-giulia.jpg",
    auction: "copart",
    lot: "49821304",
    location: "ga",
    vehicleType: "sedan",
    bid: 7350,
    delivered: 10000,
    marketPrice: 14800,
    year: 2021,
    engineCc: 2000,
    fuel: "petrol",
  },
  {
    key: "prius",
    image: "/images/cars/toyota-prius.jpg",
    auction: "iaai",
    lot: "38710429",
    location: "nj",
    vehicleType: "sedan",
    bid: 9090,
    delivered: 11700,
    marketPrice: 16200,
    year: 2022,
    engineCc: 1800,
    fuel: "hybrid",
  },
  {
    key: "tesla",
    image: "/images/cars/tesla-model3.jpg",
    auction: "manheim",
    lot: "51042887",
    location: "fl",
    vehicleType: "sedan",
    bid: 11850,
    delivered: 14500,
    marketPrice: 20500,
    year: 2021,
    engineCc: 2000,
    fuel: "electric",
  },
];

function formatUsd(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`;
}

export function ImportShowcase() {
  const t = useTranslations("Showcase");
  const [activeKey, setActiveKey] = useState<ShowcaseCar["key"]>("giulia");

  const activeCar =
    SHOWCASE_CARS.find((c) => c.key === activeKey) ?? SHOWCASE_CARS[0];
  const activeSavings = activeCar.marketPrice - activeCar.delivered;

  function handleLoadInCalculator(car: ShowcaseCar) {
    window.dispatchEvent(
      new CustomEvent("prefill-calculator", {
        detail: {
          auction: car.auction,
          location: car.location,
          vehicleType: car.vehicleType,
          port: "poti",
          bid: car.bid,
          year: car.year,
          engineCc: car.engineCc,
          fuel: car.fuel,
        },
      })
    );
    window.dispatchEvent(
      new CustomEvent("smooth-scroll-to", {
        detail: { target: "#calculator" },
      })
    );
  }

  return (
    <section id="examples" className="scroll-mt-16 bg-white py-10 sm:py-24">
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

        <div className="mt-5 grid gap-4 sm:mt-10 sm:gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Left: Large Photo Stage with Real Savings Comparison */}
          <div className="flex flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-zinc-50/70 shadow-[0_18px_50px_-24px_rgba(15,23,42,0.16)] lg:col-span-7">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-200">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCar.key}
                  initial={{ opacity: 0, scale: 1.04 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                >
                  <Image
                    src={activeCar.image}
                    alt={t(`cars.${activeCar.key}.name`)}
                    fill
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover"
                  />
                </motion.div>
              </AnimatePresence>

              <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-2">
                <span
                  className={`rounded-lg px-3 py-1 text-[11px] font-bold tracking-wider text-[#FCFEFB] uppercase shadow-sm ${
                    activeCar.auction === "copart"
                      ? "bg-[#054E9B]"
                      : activeCar.auction === "iaai"
                        ? "bg-[#DE000F]"
                        : "bg-[#25262B]"
                  }`}
                >
                  {activeCar.auction}
                </span>
                <span className="rounded-lg border border-zinc-200/80 bg-[#FCFEFB]/95 px-3 py-1 font-mono text-[11px] font-medium text-[#0E1116] shadow-sm backdrop-blur-md">
                  {t("lotPrefix")} #{activeCar.lot}
                </span>
              </div>

              <div className="pointer-events-none absolute top-4 right-4 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1 text-xs font-bold text-white shadow-md">
                <TrendingDown className="h-3.5 w-3.5" />
                {t("savingsLabel")} ~{formatUsd(activeSavings)}
              </div>
            </div>

            <div className="flex flex-1 flex-col justify-between gap-4 p-4 sm:gap-6 sm:p-8">
              <div>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-2xl font-semibold tracking-tight text-zinc-950">
                    {t(`cars.${activeCar.key}.name`)}
                  </h3>
                  <span className="text-xs font-medium text-zinc-500">
                    {t(`cars.${activeCar.key}.hub`)}
                  </span>
                </div>
                <p className="mt-1.5 text-xs font-medium text-zinc-500">
                  {t(`cars.${activeCar.key}.specs`)}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-zinc-600">
                  {t(`cars.${activeCar.key}.note`)}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3.5 border-t border-zinc-200 pt-4 sm:gap-5 sm:pt-5">
                <div className="grid grid-cols-3 gap-3 sm:gap-7">
                  <div>
                    <p className="text-[10px] font-medium tracking-wide text-zinc-500 uppercase">
                      {t("auctionBidLabel")}
                    </p>
                    <p className="mt-0.5 font-mono text-base font-medium text-zinc-700 tabular-nums sm:text-lg">
                      {formatUsd(activeCar.bid)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-medium tracking-wide text-zinc-500 uppercase">
                      {t("deliveredLabel")}
                    </p>
                    <p className="mt-0.5 font-mono text-base font-bold text-zinc-950 tabular-nums sm:text-lg">
                      {formatUsd(activeCar.delivered)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-medium tracking-wide text-zinc-500 uppercase">
                      {t("marketPriceLabel")}
                    </p>
                    <p className="mt-0.5 font-mono text-base font-medium text-zinc-400 line-through tabular-nums sm:text-lg">
                      {formatUsd(activeCar.marketPrice)}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleLoadInCalculator(activeCar)}
                  className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#DE000F] px-5 py-3 text-xs font-semibold tracking-wider text-[#FCFEFB] uppercase shadow-md shadow-[#310003]/20 transition hover:bg-[#CC040F]"
                >
                  {t("loadInCalcCta")}
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right: Interactive Selector List */}
          <div className="flex flex-col gap-3 lg:col-span-5">
            {SHOWCASE_CARS.map((car) => {
              const isActive = car.key === activeCar.key;
              const savings = car.marketPrice - car.delivered;
              return (
                <button
                  key={car.key}
                  type="button"
                  onClick={() => setActiveKey(car.key)}
                  aria-pressed={isActive}
                  className={`relative flex cursor-pointer items-center gap-3 overflow-hidden rounded-2xl border p-2.5 text-left transition sm:gap-4 sm:p-3.5 ${
                    isActive
                      ? "border-zinc-300 bg-white shadow-[0_14px_35px_-16px_rgba(15,23,42,0.16)]"
                      : "border-zinc-200/80 bg-zinc-50/60 hover:border-zinc-300 hover:bg-white"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-y-0 left-0 w-1 bg-[#DE000F] transition-all duration-300 ease-out ${
                      isActive
                        ? "scale-y-100 opacity-100"
                        : "scale-y-50 opacity-0"
                    }`}
                  />

                  <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-zinc-200">
                    <Image
                      src={car.image}
                      alt={t(`cars.${car.key}.name`)}
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[10px] font-bold tracking-wider uppercase ${
                          car.auction === "copart"
                            ? "text-[#054E9B]"
                            : car.auction === "iaai"
                              ? "text-[#DE000F]"
                              : "text-[#25262B]"
                        }`}
                      >
                        {car.auction} · {car.year}
                      </span>
                      <span className="rounded bg-emerald-50 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-700">
                        -{formatUsd(savings)}
                      </span>
                    </div>
                    <h4 className="mt-0.5 truncate text-base font-semibold text-zinc-950">
                      {t(`cars.${car.key}.name`)}
                    </h4>
                    <div className="mt-1 flex items-baseline gap-2 font-mono text-xs tabular-nums">
                      <span className="font-semibold text-zinc-950">
                        {formatUsd(car.delivered)}
                      </span>
                      <span className="text-zinc-400 line-through">
                        {formatUsd(car.marketPrice)}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}

            <a
              href="#contact"
              className="group mt-auto flex items-center justify-between gap-3 rounded-2xl border border-dashed border-zinc-300 bg-zinc-50/70 p-3.5 transition hover:border-[#dc2626]/50 hover:bg-red-50/40 sm:gap-4 sm:p-5"
            >
              <div>
                <p className="text-sm font-semibold text-zinc-950">
                  {t("customCardTitle")}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                  {t("customCardDesc")}
                </p>
              </div>
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-zinc-900 shadow-xs ring-1 ring-zinc-200 transition group-hover:bg-[#dc2626] group-hover:text-white group-hover:ring-[#dc2626]">
                <ArrowRight className="h-4 w-4" />
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
