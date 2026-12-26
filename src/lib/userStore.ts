import { promises as fs } from "fs";
import path from "path";
import { eq } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db";
import { users } from "@/db/schema";
import type { DealerLevel } from "@/lib/auth";

export type StoredUser = {
  id: number;
  fullName: string;
  email: string;
  phone: string;
  dealerLevel: DealerLevel;
  passwordHash: string;
  createdAt: string;
};

const LOCAL_DIR = path.join(process.cwd(), ".local-data");
const LOCAL_FILE = path.join(LOCAL_DIR, "users.json");

function normalizeDealerLevel(value: string): DealerLevel {
  return value === "experienced" ? "experienced" : "beginner";
}

async function readLocalUsers(): Promise<StoredUser[]> {
  try {
    const raw = await fs.readFile(LOCAL_FILE, "utf8");
    const parsed = JSON.parse(raw) as StoredUser[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function writeLocalUsers(list: StoredUser[]): Promise<void> {
  await fs.mkdir(LOCAL_DIR, { recursive: true });
  await fs.writeFile(LOCAL_FILE, JSON.stringify(list, null, 2), "utf8");
}

export async function findUserByEmail(
  email: string
): Promise<StoredUser | null> {
  const normalized = email.trim().toLowerCase();

  if (isDatabaseConfigured()) {
    const db = getDb();
    const [row] = await db
      .select()
      .from(users)
      .where(eq(users.email, normalized))
      .limit(1);

    if (!row) return null;
    return {
      id: row.id,
      fullName: row.fullName,
      email: row.email,
      phone: row.phone,
      dealerLevel: normalizeDealerLevel(row.dealerLevel),
      passwordHash: row.passwordHash,
      createdAt: row.createdAt.toISOString(),
    };
  }

  const list = await readLocalUsers();
  return list.find((u) => u.email === normalized) ?? null;
}

export async function createUser(input: {
  fullName: string;
  email: string;
  phone: string;
  dealerLevel: DealerLevel;
  passwordHash: string;
}): Promise<StoredUser> {
  const normalizedEmail = input.email.trim().toLowerCase();

  if (isDatabaseConfigured()) {
    const db = getDb();
    const [created] = await db
      .insert(users)
      .values({
        fullName: input.fullName,
        email: normalizedEmail,
        phone: input.phone,
        dealerLevel: input.dealerLevel,
        passwordHash: input.passwordHash,
      })
      .returning();

    return {
      id: created.id,
      fullName: created.fullName,
      email: created.email,
      phone: created.phone,
      dealerLevel: normalizeDealerLevel(created.dealerLevel),
      passwordHash: created.passwordHash,
      createdAt: created.createdAt.toISOString(),
    };
  }

  const list = await readLocalUsers();
  const nextId =
    list.reduce((max, item) => (item.id > max ? item.id : max), 0) + 1;
  const created: StoredUser = {
    id: nextId,
    fullName: input.fullName,
    email: normalizedEmail,
    phone: input.phone,
    dealerLevel: input.dealerLevel,
    passwordHash: input.passwordHash,
    createdAt: new Date().toISOString(),
  };
  list.push(created);
  await writeLocalUsers(list);
  return created;
}
