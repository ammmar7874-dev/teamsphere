import { NextRequest, NextResponse } from "next/server";
import { seedEmployees } from "@/lib/seed";

// Demo mode: serves seeded data. Production: replace with a PostgreSQL
// query scoped by organization_id (see db/schema.sql).
export function GET(req: NextRequest) {
  const orgId = req.nextUrl.searchParams.get("orgId");
  const department = req.nextUrl.searchParams.get("department");
  let employees = seedEmployees;
  if (orgId) employees = employees.filter((e) => e.orgId === orgId);
  if (department) employees = employees.filter((e) => e.department === department);
  return NextResponse.json({ employees, count: employees.length });
}
