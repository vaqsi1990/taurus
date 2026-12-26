import { ShieldCheck } from "lucide-react";
import { getTranslations } from "next-intl/server";

const PARTNERS = [
  { key: "copart", name: "Copart", barClass: "bg-[#054E9B]", textClass: "text-[#054E9B]" },
  { key: "iaai", name: "IAAI", barClass: "bg-[#DE000F]", textClass: "text-[#DE000F]" },
  { key: "manheim", name: "Manheim", barClass: "bg-[#0E1116]", textClass: "text-[#0E1116]" },
  { key: "carfax", name: "CARFAX", barClass: "bg-[#054E9B]", textClass: "text-[#054E9B]" },
  { key: "ocean", name: "MSC · Maersk", barClass: "bg-[#5F7187]", textClass: "text-[#25262B]" },
  { key: "ports", name: "Poti · Batumi", barClass: "bg-[#DE000F]", textClass: "text-[#0E1116]" },
] as const;

export async function AuctionMarquee() {
  const t = await getTranslations("Partners");

  return (
    <section
      id="partners"
      className="border-b border-zinc-200 bg-zinc-50/70 py-10 sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#DE000F] uppercase">
              {t("eyebrow")}
            </p>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#0E1116] sm:text-3xl">
              {t("title")}
            </h2>
          </div>

          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#25262B] shadow-2xs">
            <ShieldCheck className="h-4 w-4 text-[#054E9B]" />
            {t("badge")}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 sm:mt-8 sm:grid-cols-3 sm:gap-4 lg:grid-cols-6">
          {PARTNERS.map((partner) => (
            <div
              key={partner.key}
              className="group relative overflow-hidden rounded-2xl border border-zinc-200/90 bg-white px-3.5 py-4 text-center transition duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_14px_32px_-16px_rgba(14,17,22,0.18)] sm:px-4 sm:py-5"
            >
              <span
                aria-hidden="true"
                className={`mx-auto block h-1 w-8 rounded-full ${partner.barClass}`}
              />
              <p
                className={`mt-3 text-base font-extrabold tracking-tight sm:text-lg ${partner.textClass}`}
              >
                {partner.name}
              </p>
              <p className="mt-1 text-[11px] font-medium text-zinc-500">
                {t(`items.${partner.key}`)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
