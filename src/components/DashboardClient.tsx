"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  Calculator,
  CheckCircle2,
  Loader2,
  MessageCircle,
  Package,
  Ship,
  UserCheck,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { SessionUser } from "@/lib/auth";
import { COMPANY } from "@/lib/company";

type InquiryRow = {
  id: number;
  name: string;
  phone: string;
  carInfo: string;
  budget: string | null;
  createdAt: string;
};

const DEMO_SHIPMENTS = [
  {
    vehicle: "2021 Alfa Romeo Giulia",
    vin: "58ABZ1B19MU104821",
    container: "MSCU4829104",
    route: "Savannah, GA → Poti, GE",
    stageIndex: 2,
    eta: "11 days",
  },
  {
    vehicle: "2022 Toyota Prius Hybrid",
    vin: "4T1G11AK4NU642910",
    container: "HLXU9041227",
    route: "New York, NJ → Batumi, GE",
    stageIndex: 3,
    eta: "Arrived",
  },
];

export function DashboardClient() {
  const t = useTranslations("Dashboard");
  const tAuth = useTranslations("Auth");
  const tHero = useTranslations("Hero");
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<SessionUser | null>(null);
  const [inquiries, setInquiries] = useState<InquiryRow[]>([]);

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const meRes = await fetch("/api/auth/me", { cache: "no-store" });
        const meData = (await meRes.json()) as {
          authenticated?: boolean;
          user?: SessionUser | null;
        };

        if (!active) return;

        if (!meData.authenticated || !meData.user) {
          setUser(null);
          setInquiries([]);
          setLoading(false);
          return;
        }

        setUser(meData.user);

        const inqRes = await fetch("/api/inquiries", { cache: "no-store" });
        if (inqRes.ok) {
          const inqData = (await inqRes.json()) as {
            inquiries?: InquiryRow[];
          };
          if (active && Array.isArray(inqData.inquiries)) {
            setInquiries(inqData.inquiries);
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-[#DE000F]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md rounded-3xl border border-zinc-200 bg-white p-10 text-center shadow-sm">
        <UserCheck className="mx-auto h-10 w-10 text-[#DE000F]" />
        <p className="mt-4 text-base font-medium text-zinc-900">
          {t("signInRequired")}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/sign-in"
            className="rounded-xl bg-[#DE000F] px-6 py-3 text-sm font-semibold text-[#FCFEFB] transition hover:bg-[#CC040F]"
          >
            {t("goSignIn")}
          </Link>
          <Link
            href="/register"
            className="rounded-xl border border-zinc-300 bg-white px-6 py-3 text-sm font-semibold text-zinc-900 transition hover:border-zinc-950"
          >
            {tAuth("createAccountLink")}
          </Link>
        </div>
      </div>
    );
  }

  const tierLabel =
    user.dealerLevel === "experienced"
      ? tAuth("experienceStep.experiencedTitle")
      : tAuth("experienceStep.beginnerTitle");

  return (
    <div className="space-y-8">
      {/* Header banner */}
      <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {t("dealerTierLabel")}: {tierLabel}
            </div>
            <h1 className="mt-3 text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
              {t("welcome")}, {user.fullName}
            </h1>
            <p className="mt-1 text-sm text-zinc-500">
              {user.email} · {user.phone}
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/#calculator"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-semibold text-zinc-900 transition hover:border-zinc-950"
            >
              <Calculator className="h-4 w-4 text-[#054E9B]" />
              {t("openCalcCta")}
            </Link>
            <a
              href={`https://wa.me/${COMPANY.phoneDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1ebe5b]"
            >
              <MessageCircle className="h-4 w-4" />
              {t("whatsappManager")}
            </a>
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Active Shipments */}
        <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
          <div className="flex items-center gap-2.5 border-b border-zinc-200 pb-4">
            <Ship className="h-5 w-5 text-[#054E9B]" />
            <h2 className="text-lg font-bold text-zinc-950">
              {t("activeShipmentsTitle")}
            </h2>
          </div>

          <div className="mt-5 space-y-5">
            {DEMO_SHIPMENTS.map((ship) => (
              <div
                key={ship.vin}
                className="rounded-2xl border border-zinc-200 bg-zinc-50/70 p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-zinc-950">
                      {ship.vehicle}
                    </h3>
                    <p className="mt-0.5 font-mono text-xs text-zinc-500">
                      VIN: {ship.vin} · {ship.container}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      ship.stageIndex >= 3
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-sky-100 text-sky-800"
                    }`}
                  >
                    {ship.stageIndex >= 3
                      ? t("statusArrived")
                      : t("statusTransit")}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-600">
                  <span>{ship.route}</span>
                  <span className="font-semibold text-zinc-900">
                    {tHero("trackEta")}: {ship.eta}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-4 gap-2">
                  {(["s0", "s1", "s2", "s3"] as const).map((stageKey, idx) => {
                    const done = idx <= ship.stageIndex;
                    return (
                      <div key={stageKey} className="space-y-1.5">
                        <div
                          className={`h-1.5 rounded-full ${
                            done ? "bg-emerald-500" : "bg-zinc-200"
                          }`}
                        />
                        <div className="flex items-center gap-1">
                          <CheckCircle2
                            className={`h-3 w-3 shrink-0 ${
                              done ? "text-emerald-600" : "text-zinc-300"
                            }`}
                          />
                          <span
                            className={`truncate text-[10px] font-medium ${
                              done ? "text-zinc-900" : "text-zinc-400"
                            }`}
                          >
                            {tHero(`trackStages.${stageKey}`)}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Quote Requests */}
        <section className="flex flex-col rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-5">
          <div className="flex items-center justify-between gap-2 border-b border-zinc-200 pb-4">
            <div className="flex items-center gap-2.5">
              <Package className="h-5 w-5 text-[#DE000F]" />
              <h2 className="text-lg font-bold text-zinc-950">
                {t("recentInquiriesTitle")}
              </h2>
            </div>
          </div>

          {inquiries.length === 0 ? (
            <div className="flex flex-1 flex-col items-start justify-center py-8">
              <p className="text-sm leading-relaxed text-zinc-500">
                {t("noInquiries")}
              </p>
              <Link
                href="/#contact"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#DE000F] px-5 py-2.5 text-sm font-semibold text-[#FCFEFB] transition hover:bg-[#CC040F]"
              >
                {t("newQuoteCta")}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <div className="mt-5 space-y-3">
              {inquiries.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-zinc-200 bg-zinc-50/70 p-4"
                >
                  <p className="text-sm font-semibold text-zinc-950">
                    {item.carInfo}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
                    <span>{item.name}</span>
                    {item.budget && (
                      <span className="font-mono font-semibold text-zinc-900">
                        {item.budget}
                      </span>
                    )}
                  </div>
                </div>
              ))}
              <Link
                href="/#contact"
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#DE000F] px-5 py-3 text-sm font-semibold text-[#FCFEFB] transition hover:bg-[#CC040F]"
              >
                {t("newQuoteCta")}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
