import { eq, or, sql } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";
import { getDb, isDatabaseConfigured } from "@/db";
import { shipments } from "@/db/schema";
import { findDemoShipment } from "@/lib/demoShipments";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const rawQuery = request.nextUrl.searchParams.get("q") ?? "";
  const code = rawQuery.trim().toUpperCase().replace(/[^A-Z0-9]/g, "");

  if (code.length < 4 || code.length > 32) {
    return NextResponse.json(
      { ok: false, error: "validation" },
      { status: 400 }
    );
  }

  if (isDatabaseConfigured()) {
    try {
      const db = getDb();
      const [row] = await db
        .select()
        .from(shipments)
        .where(
          or(
            eq(sql`upper(${shipments.vin})`, code),
            eq(sql`upper(${shipments.containerNumber})`, code)
          )
        )
        .limit(1);

      if (row) {
        return NextResponse.json(
          {
            ok: true,
            shipment: {
              vin: row.vin,
              containerNumber: row.containerNumber ?? "Pending",
              vehicle: row.vehicle,
              originPort: row.originPort,
              destinationPort: row.destinationPort,
              stageIndex: Math.max(0, Math.min(3, row.stageIndex)),
              eta: row.eta,
            },
          },
          { status: 200 }
        );
      }
    } catch {
      // Fall through to demo lookup if DB table isn't migrated yet
    }
  }

  const demo = findDemoShipment(code);
  if (demo) {
    return NextResponse.json({ ok: true, shipment: demo }, { status: 200 });
  }

  return NextResponse.json(
    { ok: false, error: "not_found" },
    { status: 404 }
  );
}
