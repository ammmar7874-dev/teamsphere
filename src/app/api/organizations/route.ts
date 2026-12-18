import { NextResponse } from "next/server";
import { organizations } from "@/lib/seed";

export function GET() {
  return NextResponse.json({ organizations });
}
