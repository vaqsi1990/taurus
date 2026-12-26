"use client";

import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Loader2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import type { DealerLevel } from "@/lib/auth";

export function AuthForm({ mode }: { mode: "sign-in" | "register" }) {
  const t = useTranslations("Auth");
  const router = useRouter();
  const isRegister = mode === "register";

  const [step, setStep] = useState<"experience" | "details">(
    isRegister ? "experience" : "details"
  );
  const [dealerLevel, setDealerLevel] = useState<DealerLevel | null>(null);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function mapError(code?: string): string {
    switch (code) {
      case "validation":
        return t("errors.validation");
      case "weak_password":
        return t("errors.weakPassword");
      case "email_exists":
        return t("errors.emailExists");
      case "invalid_credentials":
        return t("errors.invalidCredentials");
      case "db_unconfigured":
        return t("errors.dbUnconfigured");
      default:
        return t("errors.server");
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (isRegister) {
      if (!dealerLevel) {
        setStep("experience");
        return;
      }
      if (
        fullName.trim().length < 2 ||
        !email.trim().includes("@") ||
        phone.trim().length < 6
      ) {
        setError(t("errors.validation"));
        return;
      }
      if (password.length < 8) {
        setError(t("errors.weakPassword"));
        return;
      }
      if (password !== confirmPassword) {
        setError(t("errors.passwordMismatch"));
        return;
      }
    } else if (!email.trim() || !password) {
      setError(t("errors.validation"));
      return;
    }

    setSubmitting(true);

    try {
      const endpoint = isRegister ? "/api/auth/register" : "/api/auth/login";
      const payload = isRegister
        ? {
            fullName: fullName.trim(),
            email: email.trim(),
            phone: phone.trim(),
            dealerLevel,
            password,
          }
        : {
            email: email.trim(),
            password,
          };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as { ok?: boolean; error?: string };

      if (!res.ok || !data.ok) {
        setError(mapError(data.error));
        return;
      }

      window.dispatchEvent(new Event("auth-changed"));
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError(t("errors.server"));
    } finally {
      setSubmitting(false);
    }
  }

  const experienceOptions: {
    value: DealerLevel;
    title: string;
    description: string;
  }[] = [
    {
      value: "beginner",
      title: t("experienceStep.beginnerTitle"),
      description: t("experienceStep.beginnerDesc"),
    },
    {
      value: "experienced",
      title: t("experienceStep.experiencedTitle"),
      description: t("experienceStep.experiencedDesc"),
    },
  ];

  const selectedLabel =
    dealerLevel === "experienced"
      ? t("experienceStep.experiencedTitle")
      : t("experienceStep.beginnerTitle");

  return (
    <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-[0_18px_50px_-24px_rgba(15,23,42,0.12)] sm:p-10">
      <AnimatePresence mode="wait">
        {isRegister && step === "experience" ? (
          <motion.div
            key="experience-step"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            <div className="mx-auto max-w-md text-center">
              <h1 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
                {t("experienceStep.title")}
              </h1>
              <p className="mt-3 text-sm leading-relaxed text-zinc-500">
                {t("experienceStep.subtitle")}
              </p>
            </div>

            <div
              role="radiogroup"
              aria-label={t("experienceStep.title")}
              className="mt-8 space-y-4"
            >
              {experienceOptions.map((option) => {
                const selected = dealerLevel === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    onClick={() => setDealerLevel(option.value)}
                    className={`flex w-full cursor-pointer items-center gap-4 rounded-2xl border p-5 text-left transition ${
                      selected
                        ? "border-[#2ea44f] bg-emerald-50/40 ring-1 ring-[#2ea44f]/30"
                        : "border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50/60"
                    }`}
                  >
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition ${
                        selected
                          ? "border-[#2ea44f] bg-white"
                          : "border-zinc-300 bg-white"
                      }`}
                    >
                      {selected && (
                        <span className="h-2.5 w-2.5 rounded-full bg-[#2ea44f]" />
                      )}
                    </span>

                    <div>
                      <span className="block text-base font-bold text-zinc-950">
                        {option.title}
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-zinc-500 sm:text-sm">
                        {option.description}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={!dealerLevel}
              onClick={() => setStep("details")}
              className="mt-8 inline-flex w-full cursor-pointer items-center justify-center rounded-full bg-[#2ea44f] px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-emerald-600/20 transition hover:bg-[#268c42] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {t("experienceStep.continue")}
            </button>

            <div className="mt-6 border-t border-zinc-200 pt-5 text-center text-sm text-zinc-600">
              {t("haveAccountPrompt")}{" "}
              <Link
                href="/sign-in"
                className="font-semibold text-[#DE000F] hover:underline"
              >
                {t("signInLink")}
              </Link>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="details-step"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {isRegister && dealerLevel && (
              <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-4 py-2.5 text-xs">
                <span className="font-semibold text-emerald-900">
                  {selectedLabel}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setError(null);
                    setStep("experience");
                  }}
                  className="cursor-pointer font-semibold text-emerald-700 underline-offset-2 hover:underline"
                >
                  {t("experienceStep.change")}
                </button>
              </div>
            )}

            <h1 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
              {isRegister ? t("registerTitle") : t("signInTitle")}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">
              {isRegister ? t("registerSubtitle") : t("signInSubtitle")}
            </p>

            <form
              onSubmit={handleSubmit}
              className="mt-8 space-y-5"
              noValidate
            >
              {isRegister && (
                <div>
                  <label
                    htmlFor="auth-fullname"
                    className="block text-xs font-semibold tracking-wider text-zinc-500 uppercase"
                  >
                    {t("fullNameLabel")}
                  </label>
                  <input
                    id="auth-fullname"
                    type="text"
                    required
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={t("fullNamePlaceholder")}
                    className="mt-2 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 transition outline-none placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white"
                  />
                </div>
              )}

              <div className={isRegister ? "grid gap-5 sm:grid-cols-2" : ""}>
                <div>
                  <label
                    htmlFor="auth-email"
                    className="block text-xs font-semibold tracking-wider text-zinc-500 uppercase"
                  >
                    {t("emailLabel")}
                  </label>
                  <input
                    id="auth-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t("emailPlaceholder")}
                    className="mt-2 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 transition outline-none placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white"
                  />
                </div>

                {isRegister && (
                  <div>
                    <label
                      htmlFor="auth-phone"
                      className="block text-xs font-semibold tracking-wider text-zinc-500 uppercase"
                    >
                      {t("phoneLabel")}
                    </label>
                    <input
                      id="auth-phone"
                      type="tel"
                      required
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder={t("phonePlaceholder")}
                      className="mt-2 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 transition outline-none placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white"
                    />
                  </div>
                )}
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="block text-xs font-semibold tracking-wider text-zinc-500 uppercase"
                >
                  {t("passwordLabel")}
                </label>
                <div className="relative mt-2">
                  <input
                    id="auth-password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete={
                      isRegister ? "new-password" : "current-password"
                    }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t("passwordPlaceholder")}
                    className="w-full rounded-xl border border-zinc-200 bg-zinc-50 py-3 pr-11 pl-4 text-sm text-zinc-950 transition outline-none placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-zinc-400 transition hover:text-zinc-700"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {isRegister && (
                <div>
                  <label
                    htmlFor="auth-confirm-password"
                    className="block text-xs font-semibold tracking-wider text-zinc-500 uppercase"
                  >
                    {t("confirmPasswordLabel")}
                  </label>
                  <input
                    id="auth-confirm-password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={t("confirmPasswordPlaceholder")}
                    className="mt-2 w-full rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm text-zinc-950 transition outline-none placeholder:text-zinc-400 focus:border-zinc-950 focus:bg-white"
                  />
                </div>
              )}

              {error && (
                <p className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#DE000F] px-5 py-3.5 text-sm font-semibold text-[#FCFEFB] shadow-md shadow-[#310003]/20 transition hover:bg-[#CC040F] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {isRegister ? t("registering") : t("signingIn")}
                  </>
                ) : (
                  <>
                    {isRegister ? t("registerSubmit") : t("signInSubmit")}
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 border-t border-zinc-200 pt-5 text-center text-sm text-zinc-600">
              {isRegister ? (
                <>
                  {t("haveAccountPrompt")}{" "}
                  <Link
                    href="/sign-in"
                    className="font-semibold text-[#DE000F] hover:underline"
                  >
                    {t("signInLink")}
                  </Link>
                </>
              ) : (
                <>
                  {t("noAccountPrompt")}{" "}
                  <Link
                    href="/register"
                    className="font-semibold text-[#DE000F] hover:underline"
                  >
                    {t("createAccountLink")}
                  </Link>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
