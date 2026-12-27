import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, verifySessionToken } from "@/lib/auth";
import { createInquiry, listRecentInquiries } from "@/lib/inquiryStore";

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

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const sessionUser = token ? verifySessionToken(token) : null;
  if (!sessionUser) {
    return NextResponse.json(
      { ok: false, error: "unauthorized" },
      { status: 401 }
    );
  }

  try {
    const items = await listRecentInquiries(sessionUser.id, 10);
    return NextResponse.json({ ok: true, inquiries: items }, { status: 200 });
  } catch {
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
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

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const sessionUser = token ? verifySessionToken(token) : null;

  try {
    const created = await createInquiry({
      userId: sessionUser?.id ?? null,
      name,
      phone,
      carInfo,
      budget,
      locale,
    });

    return NextResponse.json(
      { ok: true, persisted: true, notified, id: created.id },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  }
}
