import { NextResponse } from "next/server";
import { searchLibrary, ENC_CATEGORIES } from "@/lib/enc";

export function GET(request) {
  const { searchParams } = new URL(request.url);
  if (searchParams.get("categories") === "1") {
    return NextResponse.json({ categories: ENC_CATEGORIES });
  }
  const result = searchLibrary({
    q: searchParams.get("q") || "",
    cat: searchParams.get("cat") || "",
    page: Number(searchParams.get("page") || 1),
  });
  return NextResponse.json(result);
}
