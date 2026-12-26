import {
  ArrowRight,
  Clock,
  Container,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Ship,
  Star,
  Zap,
} from "lucide-react";

function FacebookIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z" />
    </svg>
  );
}
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AuctionMarquee } from "@/components/AuctionMarquee";
import { FaqAccordion } from "@/components/FaqAccordion";
import { FloatingContact } from "@/components/FloatingContact";
import { HeroStage } from "@/components/HeroStage";
import { ImportCalculator } from "@/components/ImportCalculator";
import { ImportShowcase } from "@/components/ImportShowcase";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { Navbar } from "@/components/Navbar";
import { QuoteForm } from "@/components/QuoteForm";
import { ScrollJourney } from "@/components/ScrollJourney";
import { ScrollTelemetry } from "@/components/ScrollTelemetry";
import { SmoothScrollProvider } from "@/components/SmoothScrollProvider";
import { SpotlightCard } from "@/components/SpotlightCard";
import { TaurusLogo } from "@/components/TaurusLogo";
import { Link } from "@/i18n/navigation";
import { COMPANY } from "@/lib/company";

const REVIEW_KEYS = ["r1", "r2", "r3"] as const;
const DEALER_PILLARS = [
  { key: "consolidation", Icon: Container },
  { key: "freight", Icon: Ship },
  { key: "insurance", Icon: ShieldCheck },
  { key: "ev", Icon: Zap },
] as const;

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const tNav = await getTranslations("Nav");
  const tDealer = await getTranslations("DealerProgram");
  const tReviews = await getTranslations("Reviews");
  const tQuote = await getTranslations("Quote");
  const tFaq = await getTranslations("Faq");
  const tFooter = await getTranslations("Footer");

  return (
    <SmoothScrollProvider>
      <div className="min-h-screen overflow-x-clip bg-white text-zinc-900">
        <ScrollTelemetry />
        <Navbar />
        <FloatingContact />

        <main>
          {/* Photorealistic big full-bleed hero + 2-tab Quote & Live VIN Tracking dock */}
          <HeroStage />

         
         

          {/* Interactive split showcase with real Tbilisi market savings */}
          <ImportShowcase />

          {/* How It Works — preserved crimson laser timeline on white */}
          <ScrollJourney />

          {/* Full US Shipping + Georgian Customs (განბაჟება) Calculator */}
          <ImportCalculator />

          {/* Partner Auto Dealer Program & Transparent Logistics (obsidian anchor band) */}
          <section
            id="dealer-program"
            className="relative scroll-mt-16 overflow-hidden border-y border-[#25262B] bg-[#0E1116] py-10 text-[#FCFEFB] sm:py-24"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-28 right-0 h-[420px] w-[520px] rounded-full bg-[#310003] opacity-90 blur-3xl"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 left-0 h-[320px] w-[420px] rounded-full bg-[#054E9B]/20 blur-3xl"
            />

            <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:gap-6 sm:pb-8 lg:flex-row lg:items-end">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold tracking-[0.2em] text-[#DE000F] uppercase">
                    {tDealer("eyebrow")}
                  </p>
                  <h2 className="mt-2.5 text-3xl font-semibold tracking-tight text-[#FCFEFB] sm:text-4xl lg:text-5xl">
                    {tDealer("title")}
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[#B5B5BF] sm:text-base">
                    {tDealer("subtitle")}
                  </p>
                </div>

                <Link
                  href="/register"
                  className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#DE000F] px-6 py-3.5 text-sm font-semibold text-[#FCFEFB] shadow-lg shadow-[#310003]/50 transition hover:bg-[#CC040F]"
                >
                  {tDealer("cta")}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-6 grid gap-3 sm:mt-10 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
                {DEALER_PILLARS.map(({ key, Icon }) => (
                  <div
                    key={key}
                    className="rounded-2xl border border-white/10 bg-[#25262B]/65 p-4 backdrop-blur-sm transition hover:border-white/25 hover:bg-[#25262B] sm:p-6"
                  >
                    <span
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-[#0E1116] ${
                        key === "ev" ? "text-[#38bdf8]" : "text-[#DE000F]"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-3 text-base font-semibold text-[#FCFEFB] sm:mt-4">
                      {tDealer(`pillars.${key}.title`)}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#B5B5BF] sm:mt-2">
                      {tDealer(`pillars.${key}.desc`)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Verified Client Deliveries & Reviews */}
          <section
            id="reviews"
            className="scroll-mt-16 bg-white py-10 sm:py-24"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="flex flex-col justify-between gap-3 border-b border-zinc-200 pb-5 sm:gap-4 sm:pb-8 md:flex-row md:items-end">
                <div className="max-w-2xl">
                  <p className="text-xs font-semibold tracking-[0.2em] text-[#DE000F] uppercase">
                    {tReviews("eyebrow")}
                  </p>
                  <h2 className="mt-2.5 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl lg:text-5xl">
                    {tReviews("title")}
                  </h2>
                </div>
                <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-4 py-2 text-xs font-semibold text-zinc-800">
                  <span className="flex items-center gap-0.5 text-amber-500">
                    <Star className="h-3.5 w-3.5 fill-amber-500" />
                    <Star className="h-3.5 w-3.5 fill-amber-500" />
                    <Star className="h-3.5 w-3.5 fill-amber-500" />
                    <Star className="h-3.5 w-3.5 fill-amber-500" />
                    <Star className="h-3.5 w-3.5 fill-amber-500" />
                  </span>
                  <span>{tReviews("ratingSummary")}</span>
                </div>
              </div>

              <div className="mt-6 grid gap-3.5 sm:mt-10 sm:gap-6 md:grid-cols-3">
                {REVIEW_KEYS.map((key) => (
                  <SpotlightCard key={key} accent="silver" className="p-4 sm:p-7">
                    <div className="flex h-full flex-col justify-between gap-4 sm:gap-6">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-md bg-emerald-50 px-2.5 py-1 font-mono text-xs font-bold text-emerald-700">
                            -{tReviews(`items.${key}.saved`)}
                          </span>
                          <span className="text-xs font-medium text-zinc-500">
                            {tReviews(`items.${key}.days`)}
                          </span>
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-zinc-700 sm:mt-4">
                          &ldquo;{tReviews(`items.${key}.quote`)}&rdquo;
                        </p>
                      </div>

                      <div className="border-t border-zinc-200 pt-3 sm:pt-4">
                        <p className="text-sm font-semibold text-zinc-950">
                          {tReviews(`items.${key}.name`)}{" "}
                          <span className="font-normal text-zinc-400">
                            · {tReviews(`items.${key}.city`)}
                          </span>
                        </p>
                        <p className="mt-0.5 text-xs font-medium text-[#DE000F]">
                          {tReviews(`items.${key}.car`)}
                        </p>
                      </div>
                    </div>
                  </SpotlightCard>
                ))}
              </div>
            </div>
          </section>

          {/* Contact, Direct Call/WhatsApp/Facebook, Office Map & Quote Form */}
          <section
            id="contact"
            className="scroll-mt-16 border-t border-zinc-200 bg-zinc-50/80 py-10 sm:py-28"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid gap-6 sm:gap-12 lg:grid-cols-12 lg:items-start">
                <div className="lg:col-span-5">
                  <p className="text-xs font-semibold tracking-[0.2em] text-[#DE000F] uppercase">
                    {tQuote("eyebrow")}
                  </p>
                  <h2 className="mt-2.5 text-3xl font-semibold tracking-tight text-zinc-950 sm:text-4xl lg:text-5xl">
                    {tQuote("title")}
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 sm:mt-4 sm:text-base">
                    {tQuote("subtitle")}
                  </p>

                  {/* Instant direct buttons */}
                  <div className="mt-4 flex flex-wrap gap-3 sm:mt-6">
                    <a
                      href={`tel:+${COMPANY.phoneDigits}`}
                      className="inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-5 py-3 text-sm font-semibold text-zinc-900 transition hover:border-zinc-950"
                    >
                      <Phone className="h-4 w-4 text-[#DE000F]" />
                      {tQuote("callButton")}
                    </a>
                    <a
                      href={COMPANY.facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-xl border border-[#1877F2]/30 bg-white px-5 py-3 text-sm font-semibold text-[#1877F2] transition hover:bg-[#1877F2]/5"
                    >
                      <FacebookIcon className="h-4 w-4" />
                      {tQuote("facebookButton")}
                    </a>
                  </div>

                  <div className="mt-5 divide-y divide-zinc-200 border-t border-b border-zinc-200 sm:mt-8">
                    <div className="flex items-center gap-4 py-2.5 sm:py-3.5">
                      <MapPin className="h-4 w-4 shrink-0 text-[#DE000F]" />
                      <div>
                        <p className="text-[11px] font-medium tracking-wider text-zinc-500 uppercase">
                          {tQuote("officeLabel")}
                        </p>
                        <p className="text-sm font-semibold text-zinc-950">
                          {tQuote("officeValue")}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 py-2.5 sm:py-3.5">
                      <Phone className="h-4 w-4 shrink-0 text-[#DE000F]" />
                      <div>
                        <p className="text-[11px] font-medium tracking-wider text-zinc-500 uppercase">
                          {tQuote("phoneLabel")}
                        </p>
                        <a
                          href={`tel:+${COMPANY.phoneDigits}`}
                          className="font-mono text-sm font-semibold text-zinc-950 hover:text-[#DE000F]"
                        >
                          {COMPANY.phoneDisplay}
                        </a>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 py-2.5 sm:py-3.5">
                      <Mail className="h-4 w-4 shrink-0 text-[#DE000F]" />
                      <div>
                        <p className="text-[11px] font-medium tracking-wider text-zinc-500 uppercase">
                          {tQuote("emailLabel")}
                        </p>
                        <a
                          href={`mailto:${COMPANY.email}`}
                          className="text-sm font-semibold text-zinc-950 hover:text-[#DE000F]"
                        >
                          {COMPANY.email}
                        </a>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 py-2.5 sm:py-3.5">
                      <Clock className="h-4 w-4 shrink-0 text-[#DE000F]" />
                      <div>
                        <p className="text-[11px] font-medium tracking-wider text-zinc-500 uppercase">
                          {tQuote("hoursLabel")}
                        </p>
                        <p className="text-sm font-semibold text-zinc-950">
                          {tQuote("hoursValue")}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Lazy-loaded map centered on 71a Vazha-Pshavela Ave, Tbilisi */}
                  <div className="mt-4 overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100 sm:mt-6">
                    <iframe
                      title="Taurus Auto — 71a Vazha-Pshavela Ave, Tbilisi"
                      src={COMPANY.mapEmbedUrl}
                      loading="lazy"
                      className="h-40 w-full border-0 sm:h-48"
                    />
                  </div>
                </div>

                <div className="lg:col-span-7">
                  <QuoteForm />
                </div>
              </div>
            </div>
          </section>

          {/* Minimal 2-column FAQ */}
          <section
            id="faq"
            className="scroll-mt-16 border-t border-zinc-200 bg-white py-10 sm:py-24"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid gap-5 sm:gap-10 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <p className="text-xs font-semibold tracking-[0.2em] text-[#DE000F] uppercase">
                    {tFaq("eyebrow")}
                  </p>
                  <h2 className="mt-2.5 text-3xl font-semibold tracking-tight text-zinc-950">
                    {tFaq("title")}
                  </h2>
                </div>
                <div className="lg:col-span-8">
                  <FaqAccordion />
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* Branded Obsidian Footer */}
        <footer className="border-t border-[#25262B] bg-[#0E1116] text-[#B5B5BF]">
          <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-14 lg:px-8">
            <div className="grid gap-6 sm:gap-10 md:grid-cols-12">
              <div className="md:col-span-5">
                <TaurusLogo size="sm" theme="dark" />
                <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#B5B5BF]">
                  {tFooter("description")}
                </p>
                <a
                  href={COMPANY.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook — Taurus Auto"
                  title="Facebook — Taurus Auto"
                  className="mt-4 inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#1877F2] text-white shadow-xs transition hover:bg-[#1465d1]"
                >
                  <FacebookIcon className="h-5 w-5" />
                </a>
              </div>

              <div className="md:col-span-3">
                <h3 className="text-xs font-semibold tracking-wider text-[#FCFEFB] uppercase">
                  {tFooter("navigationTitle")}
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm">
                  <li>
                    <a
                      href="#examples"
                      className="transition hover:text-[#FCFEFB]"
                    >
                      {tNav("examples")}
                    </a>
                  </li>
                  <li>
                    <a
                      href="#process"
                      className="transition hover:text-[#FCFEFB]"
                    >
                      {tNav("process")}
                    </a>
                  </li>
                  <li>
                    <a
                      href="#calculator"
                      className="transition hover:text-[#FCFEFB]"
                    >
                      {tNav("calculator")}
                    </a>
                  </li>
                  <li>
                    <a
                      href="#reviews"
                      className="transition hover:text-[#FCFEFB]"
                    >
                      {tNav("reviews")}
                    </a>
                  </li>
                  <li>
                    <a href="#faq" className="transition hover:text-[#FCFEFB]">
                      {tNav("faq")}
                    </a>
                  </li>
                </ul>
              </div>

              <div className="md:col-span-4">
                <h3 className="text-xs font-semibold tracking-wider text-[#FCFEFB] uppercase">
                  {tFooter("contactTitle")}
                </h3>
                <ul className="mt-4 space-y-2.5 text-sm">
                  <li>{tQuote("officeValue")}</li>
                  <li>
                    <a
                      href={`tel:+${COMPANY.phoneDigits}`}
                      className="font-mono font-medium text-[#FCFEFB] hover:text-[#DE000F]"
                    >
                      {COMPANY.phoneDisplay}
                    </a>
                  </li>
                  <li>
                    <a
                      href={`mailto:${COMPANY.email}`}
                      className="font-medium text-[#FCFEFB] hover:text-[#DE000F]"
                    >
                      {COMPANY.email}
                    </a>
                  </li>
                </ul>
                <div className="mt-6">
                  <LanguageSwitcher variant="dark" direction="up" />
                </div>
              </div>
            </div>

            <div className="mt-7 border-t border-white/10 pt-4 text-xs text-[#5F7187] sm:mt-12 sm:pt-6">
              {tFooter("copyright")}
            </div>
          </div>
        </footer>
      </div>
    </SmoothScrollProvider>
  );
}
