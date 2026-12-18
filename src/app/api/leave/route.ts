import { NextRequest, NextResponse } from "next/server";
import { seedLeave } from "@/lib/seed";

export function GET(req: NextRequest) {
  const orgId = req.nextUrl.searchParams.get("orgId");
  const status = req.nextUrl.searchParams.get("status");
  let leave = seedLeave;
  if (orgId) leave = leave.filter((l) => l.orgId === orgId);
  if (status) leave = leave.filter((l) => l.status === status);
  return NextResponse.json({ leave, count: leave.length });
}
