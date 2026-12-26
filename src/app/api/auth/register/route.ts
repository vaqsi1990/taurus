import { NextResponse } from "next/server";
import {
  type DealerLevel,
  getSessionCookieOptions,
  hashPassword,
  SESSION_COOKIE_NAME,
  signSessionToken,
} from "@/lib/auth";
import { createUser, findUserByEmail } from "@/lib/userStore";

export const dynamic = "force-dynamic";

type RegisterBody = {
  fullName?: unknown;
  email?: unknown;
  phone?: unknown;
  dealerLevel?: unknown;
  password?: unknown;
};

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function parseDealerLevel(value: unknown): DealerLevel | null {
  if (value === "beginner" || value === "experienced") return value;
  return null;
}

export async function POST(request: Request) {
  let body: RegisterBody;
  try {
    body = (await request.json()) as RegisterBody;
  } catch {
    return NextResponse.json(
      { ok: false, error: "validation" },
      { status: 400 }
    );
  }

  const fullName = clean(body.fullName, 120);
  const email = clean(body.email, 160).toLowerCase();
  const phone = clean(body.phone, 40);
  const dealerLevel = parseDealerLevel(body.dealerLevel);
  const password = typeof body.password === "string" ? body.password : "";

  if (
    fullName.length < 2 ||
    !isValidEmail(email) ||
    phone.length < 6 ||
    !dealerLevel
  ) {
    return NextResponse.json(
      { ok: false, error: "validation" },
      { status: 400 }
    );
  }

  if (password.length < 8) {
    return NextResponse.json(
      { ok: false, error: "weak_password" },
      { status: 400 }
    );
  }

  try {
    const existing = await findUserByEmail(email);
    if (existing) {
      return NextResponse.json(
        { ok: false, error: "email_exists" },
        { status: 409 }
      );
    }

    const passwordHash = hashPassword(password);
    const created = await createUser({
      fullName,
      email,
      phone,
      dealerLevel,
      passwordHash,
    });

    const sessionUser = {
      id: created.id,
      fullName: created.fullName,
      email: created.email,
      phone: created.phone,
      dealerLevel: created.dealerLevel,
    };

    const token = signSessionToken(sessionUser);
    const response = NextResponse.json(
      { ok: true, user: sessionUser },
      { status: 201 }
    );
    response.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
    return response;
  } catch {
    return NextResponse.json({ ok: false, error: "server" }, { status: 500 });
  }
}
