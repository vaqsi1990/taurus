"use client";

import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { SpotlightCard } from "@/components/SpotlightCard";

type SubmitState =
  | { status: "idle" }
  | { status: "submitting" }
  | { status: "success"; persisted: boolean }
  | { status: "error"; message: string };

export function QuoteForm() {
  const t = useTranslations("Quote.form");
  const locale = useLocale();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [carInfo, setCarInfo] = useState("");
  const [budget, setBudget] = useState("");
  const [state, setState] = useState<SubmitState>({ status: "idle" });

  useEffect(() => {
    function onPrefill(event: Event) {
      const custom = event as CustomEvent<{ carInfo?: string; budget?: string }>;
      if (custom.detail?.carInfo) {
        setCarInfo(custom.detail.carInfo);
      }
      if (custom.detail?.budget) {
        setBudget(custom.detail.budget);
      }
      setState({ status: "idle" });
    }

    window.addEventListener("prefill-quote", onPrefill);
    return () => window.removeEventListener("prefill-quote", onPrefill);
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (
      name.trim().length < 2 ||
      phone.trim().length < 6 ||
      carInfo.trim().length < 2
    ) {
      setState({ status: "error", message: t("errorValidation") });
      return;
    }

    setState({ status: "submitting" });

    try {
      const res = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          carInfo: carInfo.trim(),
          budget: budget.trim(),
          locale,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        persisted?: boolean;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        setState({
          status: "error",
          message:
            data.error === "validation"
              ? t("errorValidation")
              : t("errorServer"),
        });
        return;
      }

      setState({ status: "success", persisted: Boolean(data.persisted) });
      setName("");
      setPhone("");
      setCarInfo("");
      setBudget("");
    } catch {
      setState({ status: "error", message: t("errorServer") });
    }
  }

  if (state.status === "success") {
    return (
      <SpotlightCard accent="silver" className="p-5 sm:p-10">
        <CheckCircle2 className="h-9 w-9 text-emerald-600" />
        <p className="mt-4 text-base leading-relaxed text-zinc-900">
          {state.persisted ? t("successSaved") : t("successDemo")}
        </p>
        <button
          type="button"
          onClick={() => setState({ status: "idle" })}
          className="mt-6 cursor-pointer rounded-xl bg-zinc-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-800"
        >
          {t("newRequest")}
        </button>
      </SpotlightCard>
    );
  }

  return (
    <SpotlightCard accent="crimson" className="p-4 sm:p-10">
      <form onSubmit={handleSubmit} noValidate>
        <div className="grid gap-4 sm:grid-cols-2 sm:gap-6">
          <div>
            <label
              htmlFor="quote-name"
              className="block text-xs font-medium tracking-wider text-zinc-500 uppercase"
            >
              {t("nameLabel")}
            </label>
            <input
              id="quote-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t("namePlaceholder")}
              className="mt-2 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 transition outline-none placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white"
            />
          </div>

          <div>
            <label
              htmlFor="quote-phone"
              className="block text-xs font-medium tracking-wider text-zinc-500 uppercase"
            >
              {t("phoneLabel")}
            </label>
            <input
              id="quote-phone"
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder={t("phonePlaceholder")}
              className="mt-2 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 transition outline-none placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="quote-car"
              className="block text-xs font-medium tracking-wider text-zinc-500 uppercase"
            >
              {t("carLabel")}
            </label>
            <textarea
              id="quote-car"
              rows={3}
              required
              value={carInfo}
              onChange={(e) => setCarInfo(e.target.value)}
              placeholder={t("carPlaceholder")}
              className="mt-2 w-full resize-none rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 transition outline-none placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white"
            />
          </div>

          <div className="sm:col-span-2">
            <label
              htmlFor="quote-budget"
              className="block text-xs font-medium tracking-wider text-zinc-500 uppercase"
            >
              {t("budgetLabel")}
            </label>
            <input
              id="quote-budget"
              type="text"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder={t("budgetPlaceholder")}
              className="mt-2 w-full rounded-lg border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 transition outline-none placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white"
            />
          </div>
        </div>

        {state.status === "error" && (
          <p className="mt-5 rounded-lg bg-rose-50 px-4 py-2.5 text-sm font-medium text-rose-700 ring-1 ring-rose-200">
            {state.message}
          </p>
        )}

        <button
          type="submit"
          disabled={state.status === "submitting"}
          className="mt-5 inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#DE000F] px-5 py-3.5 text-sm font-semibold text-[#FCFEFB] shadow-md shadow-[#310003]/20 transition hover:bg-[#CC040F] disabled:cursor-not-allowed disabled:opacity-60 sm:mt-7"
        >
          {state.status === "submitting" ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {t("submitting")}
            </>
          ) : (
            <>
              {t("submit")}
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </SpotlightCard>
  );
}
