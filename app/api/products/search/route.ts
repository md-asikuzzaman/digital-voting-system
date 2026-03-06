import { NextResponse } from "next/server";

/**
 * @route GET /api/products/search?q={query}
 * @desc Search for products
 */
export async function GET() {
  return NextResponse.json(
    { success: false, error: "Products are removed" },
    { status: 404 },
  );
}
