import { NextResponse } from "next/server";

export function GET() {
  return NextResponse.json({
    ok: true,
    service: "teamsphere",
    mode: process.env.DATABASE_URL ? "production-db" : "seeded-demo",
    time: new Date().toISOString(),
  });
}
