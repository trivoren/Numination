import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

const SUPABASE_URL =
  "https://whxqciwphwgzcshejpty.supabase.co";

const PUBLISHABLE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  "sb_publishable_mrKTw0QGiuikjTb6SY0Hgg_Nak0QLk7";

export async function GET() {
  const checkedAt = new Date().toISOString();

  try {
    const response = await fetch(
      `${SUPABASE_URL}/functions/v1/api/health`,
      {
        headers: {
          apikey: PUBLISHABLE_KEY,
          Accept: "application/json",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
      }
    );

    const data = await response.json().catch(() => ({}));

    return NextResponse.json({
      ok: response.ok && data.status === "ok",
      component: "Supabase Edge Function",
      status: data.status || "unavailable",
      timestamp: data.timestamp || null,
      checkedAt,
      httpStatus: response.status,
    });
  } catch {
    return NextResponse.json({
      ok: false,
      component: "Supabase Edge Function",
      status: "unreachable",
      timestamp: null,
      checkedAt,
      error: "No se pudo consultar el endpoint de salud.",
    });
  }
}