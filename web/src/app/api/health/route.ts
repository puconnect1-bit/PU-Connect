import { connection, NextResponse } from "next/server";
import { getTursoClient } from "@/lib/turso";

export async function GET() {
  await connection();

  try {
    await getTursoClient().execute("SELECT 1");
    return NextResponse.json({ status: "ok", database: "connected" });
  } catch (error) {
    console.error("Turso health check failed:", error);
    return NextResponse.json(
      { status: "unavailable", database: "disconnected" },
      { status: 503 },
    );
  }
}
