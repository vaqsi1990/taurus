import { promises as fs } from "fs";
import path from "path";
import { desc, eq } from "drizzle-orm";
import { getDb, isDatabaseConfigured } from "@/db";
import { inquiries } from "@/db/schema";

export type StoredInquiry = {
  id: number;
  userId: number | null;
  name: string;
  phone: string;
  carInfo: string;
  budget: string | null;
  locale: string;
  createdAt: string;
};

const LOCAL_DIR = path.join(process.cwd(), ".local-data");
const LOCAL_FILE = path.join(LOCAL_DIR, "inquiries.json");

async function readLocalInquiries(): Promise<StoredInquiry[]> {
  try {
    const raw = await fs.readFile(LOCAL_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<StoredInquiry>[];
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => ({
      id: typeof item.id === "number" ? item.id : 0,
      userId: typeof item.userId === "number" ? item.userId : null,
      name: typeof item.name === "string" ? item.name : "",
      phone: typeof item.phone === "string" ? item.phone : "",
      carInfo: typeof item.carInfo === "string" ? item.carInfo : "",
      budget: typeof item.budget === "string" ? item.budget : null,
      locale: typeof item.locale === "string" ? item.locale : "ka",
      createdAt:
        typeof item.createdAt === "string"
          ? item.createdAt
          : new Date().toISOString(),
    }));
  } catch {
    return [];
  }
}

async function writeLocalInquiries(list: StoredInquiry[]): Promise<void> {
  await fs.mkdir(LOCAL_DIR, { recursive: true });
  await fs.writeFile(LOCAL_FILE, JSON.stringify(list, null, 2), "utf8");
}

export async function createInquiry(input: {
  userId?: number | null;
  name: string;
  phone: string;
  carInfo: string;
  budget: string | null;
  locale: string;
}): Promise<StoredInquiry> {
  const userId = typeof input.userId === "number" ? input.userId : null;

  if (isDatabaseConfigured()) {
    const db = getDb();
    const [inserted] = await db
      .insert(inquiries)
      .values({
        userId,
        name: input.name,
        phone: input.phone,
        carInfo: input.carInfo,
        budget: input.budget,
        locale: input.locale,
      })
      .returning();

    return {
      id: inserted.id,
      userId: inserted.userId ?? null,
      name: inserted.name,
      phone: inserted.phone,
      carInfo: inserted.carInfo,
      budget: inserted.budget,
      locale: inserted.locale,
      createdAt: inserted.createdAt.toISOString(),
    };
  }

  const list = await readLocalInquiries();
  const nextId =
    list.reduce((max, item) => (item.id > max ? item.id : max), 0) + 1;
  const created: StoredInquiry = {
    id: nextId,
    userId,
    name: input.name,
    phone: input.phone,
    carInfo: input.carInfo,
    budget: input.budget,
    locale: input.locale,
    createdAt: new Date().toISOString(),
  };
  list.unshift(created);
  await writeLocalInquiries(list);
  return created;
}

export async function listRecentInquiries(
  userId: number,
  limit = 10
): Promise<StoredInquiry[]> {
  if (isDatabaseConfigured()) {
    const db = getDb();
    const rows = await db
      .select()
      .from(inquiries)
      .where(eq(inquiries.userId, userId))
      .orderBy(desc(inquiries.createdAt))
      .limit(limit);

    return rows.map((row) => ({
      id: row.id,
      userId: row.userId ?? null,
      name: row.name,
      phone: row.phone,
      carInfo: row.carInfo,
      budget: row.budget,
      locale: row.locale,
      createdAt: row.createdAt.toISOString(),
    }));
  }

  const list = await readLocalInquiries();
  return list.filter((item) => item.userId === userId).slice(0, limit);
}
