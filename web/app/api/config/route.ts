import { NextResponse } from "next/server";
import { signupEnabled } from "@/server/lib/config";

export const dynamic = "force-dynamic";

export function GET() {
  return NextResponse.json({ signupEnabled: signupEnabled() });
}
