// Products API removed - this endpoint is no longer used in the voting system
import { NextResponse } from "next/server";

export async function GET() {
  return NextResponse.json(
    { success: false, error: "Products feature removed" },
    { status: 404 },
  );
}

export async function POST() {
  return NextResponse.json(
    { success: false, error: "Products feature removed" },
    { status: 404 },
  );
}
