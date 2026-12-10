import { NextResponse } from "next/server";
import { getSnapshot } from "@/lib/data";

export async function GET() {
  try {
    return NextResponse.json(getSnapshot());
  } catch {
    return NextResponse.json({ error: "Snapshot not found" }, { status: 404 });
  }
}
