import { NextResponse } from "next/server";
import { getSql, isDatabaseConfigured } from "@/db";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { status: "unconfigured", database: "neon-postgresql" },
      { status: 200 }
    );
  }

  try {
    const sql = getSql();
    const rows = await sql`SELECT NOW() AS server_time`;
    return NextResponse.json(
      {
        status: "connected",
        database: "neon-postgresql",
        serverTime: rows[0]?.server_time ?? null,
      },
      { status: 200 }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown database error";
    return NextResponse.json(
      { status: "error", database: "neon-postgresql", message },
      { status: 500 }
    );
  }
}
