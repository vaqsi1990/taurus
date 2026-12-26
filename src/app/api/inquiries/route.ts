import { NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import { inquiries } from "@/db/schema";

export const dynamic = "force-dynamic";

const ALLOWED_LOCALES = new Set(["ka", "en", "ru"]);

type InquiryBody = {
  name?: unknown;
  phone?: unknown;
  carInfo?: unknown;
  budget?: unknown;
  locale?: unknown;
};

function cleanString(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

async function sendTelegramAlert(payload: {
  name: string;
  phone: string;
  carInfo: string;
  budget: string | null;
  locale: string;
}): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) return false;

  const lines = [
    "🚗 New Taurus Auto Lead",
    `Name: ${payload.name}`,
    `Phone: ${payload.phone}`,
    `Vehicle: ${payload.carInfo}`,
    payload.budget ? `Budget: ${payload.budget}` : null,
    `Lang: ${payload.locale.toUpperCase()}`,
  ].filter(Boolean);

  try {
    const res = await fetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: lines.join("\n"),
        }),
        signal: AbortSignal.timeout(5000),
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  let body: InquiryBody;
  try {
    body = (await request.json()) as InquiryBody;
  } catch {
    return NextResponse.json(
      { ok: false, error: "validation" },
      { status: 400 }
    );
  }

  const name = cleanString(body.name, 120);
  const phone = cleanString(body.phone, 40);
  const carInfo = cleanString(body.carInfo, 500);
  const budget = cleanString(body.budget, 60) || null;
  const rawLocale = cleanString(body.locale, 8);
  const locale = ALLOWED_LOCALES.has(rawLocale) ? rawLocale : "ka";

  if (name.length < 2 || phone.length < 6 || carInfo.length < 2) {
    return NextResponse.json(
      { ok: false, error: "validation" },
      { status: 400 }
    );
  }

  const notified = await sendTelegramAlert({
    name,
    phone,
    carInfo,
    budget,
    locale,
  });

  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { ok: true, persisted: false, notified },
      { status: 200 }
    );
  }

  try {
    const db = getDb();
    const [inserted] = await db
      .insert(inquiries)
      .values({ name, phone, carInfo, budget, locale })
      .returning({ id: inquiries.id });

    return NextResponse.json(
      { ok: true, persisted: true, notified, id: inserted?.id ?? null },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  }
}
