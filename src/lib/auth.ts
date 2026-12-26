import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "crypto";

export const SESSION_COOKIE_NAME = "taurus_session";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export type DealerLevel = "beginner" | "experienced";

export type SessionUser = {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  dealerLevel: DealerLevel;
};

type TokenPayload = SessionUser & {
  exp: number;
};

function getAuthSecret(): string {
  return (
    process.env.AUTH_SECRET?.trim() || "taurus-auto-local-dev-secret-change-me"
  );
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const parts = stored.split(":");
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;

  const keyBuf = Buffer.from(keyHex, "hex");
  const derivedBuf = scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return timingSafeEqual(keyBuf, derivedBuf);
}

function base64UrlEncode(input: string): string {
  return Buffer.from(input, "utf8").toString("base64url");
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, "base64url").toString("utf8");
}

function sign(data: string): string {
  return createHmac("sha256", getAuthSecret())
    .update(data)
    .digest("base64url");
}

export function signSessionToken(user: SessionUser): string {
  const payload: TokenPayload = {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    dealerLevel: user.dealerLevel,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE,
  };
  const encoded = base64UrlEncode(JSON.stringify(payload));
  const signature = sign(encoded);
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string): SessionUser | null {
  try {
    const parts = token.split(".");
    if (parts.length !== 2) return null;
    const [encoded, signature] = parts;
    if (!encoded || !signature) return null;

    const expected = sign(encoded);
    const sigBuf = Buffer.from(signature, "utf8");
    const expBuf = Buffer.from(expected, "utf8");
    if (sigBuf.length !== expBuf.length) return null;
    if (!timingSafeEqual(sigBuf, expBuf)) return null;

    const payload = JSON.parse(base64UrlDecode(encoded)) as Partial<TokenPayload>;
    if (
      typeof payload.id !== "number" ||
      typeof payload.email !== "string" ||
      typeof payload.fullName !== "string" ||
      typeof payload.phone !== "string" ||
      typeof payload.exp !== "number"
    ) {
      return null;
    }

    if (payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    const dealerLevel: DealerLevel =
      payload.dealerLevel === "experienced" ? "experienced" : "beginner";

    return {
      id: payload.id,
      fullName: payload.fullName,
      email: payload.email,
      phone: payload.phone,
      dealerLevel,
    };
  } catch {
    return null;
  }
}

export function getSessionCookieOptions(maxAge = SESSION_MAX_AGE) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    // Note: keep secure=true only over HTTPS so localhost production smoke tests also work cleanly
    secure: process.env.FORCE_SECURE_COOKIES === "true",
    maxAge,
  };
}
