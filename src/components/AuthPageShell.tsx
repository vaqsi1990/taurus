import Image from "next/image";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { AuthForm } from "@/components/AuthForm";
import { Navbar } from "@/components/Navbar";
import { Link } from "@/i18n/navigation";

export async function AuthPageShell({
  mode,
}: {
  mode: "sign-in" | "register";
}) {
  const t = await getTranslations("Auth");

  return (
    <div className="min-h-screen bg-zinc-50/70 text-zinc-900">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 pt-20 pb-10 sm:px-6 sm:pt-28 sm:pb-16 lg:px-8 lg:pt-32">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-600 transition hover:text-zinc-950"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("backHome")}
        </Link>

        <div className="mt-6 grid items-stretch gap-8 lg:grid-cols-12">
          {/* Editorial visual panel matching client bull banner */}
          <div className="relative hidden overflow-hidden rounded-3xl bg-[#0E1116] text-[#FCFEFB] shadow-xl lg:col-span-5 lg:flex lg:flex-col lg:justify-end">
            <Image
              src="/images/hero-main.jpg"
              alt="Taurus Auto"
              fill
              quality={90}
              sizes="42vw"
              className="object-cover object-[70%_center] opacity-90"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0E1116]/95 via-[#310003]/40 to-[#0E1116]/25"
            />

            <div className="relative z-10 p-8">
              <p className="inline-flex items-center gap-2 rounded-full border border-[#FCFEFB]/20 bg-[#0E1116]/60 px-3 py-1 text-[11px] font-semibold tracking-[0.16em] text-[#FCFEFB] uppercase backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-[#DE000F]" />
                {t("sideEyebrow")}
              </p>
              <h2 className="mt-4 text-2xl font-bold tracking-tight text-white">
                {t("sideTitle")}
              </h2>
              <ul className="mt-5 space-y-3 text-sm text-zinc-200">
                {(["p1", "p2", "p3"] as const).map((key) => (
                  <li key={key} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                    <span>{t(`sidePoints.${key}`)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Auth form */}
          <div className="lg:col-span-7">
            <AuthForm mode={mode} />
          </div>
        </div>
      </main>
    </div>
  );
}
