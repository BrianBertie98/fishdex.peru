import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get("userId");
    if (!userId) return NextResponse.json({ state: null }, { status: 400 });

    const { data } = await supabase.from("fish_state").select("state_data").eq("user_id", userId).single();
    return NextResponse.json({ state: data?.state_data ?? null });
  } catch {
    return NextResponse.json({ state: null }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { userId, state } = await request.json() as { userId: string; state: unknown };

    // Upsert full fish state
    await supabase.from("fish_state").upsert({ user_id: userId, state_data: state }, { onConflict: "user_id" });

    // Update fish_summary in users table (lightweight summary for community/admin)
    const s = state as { caught?: Record<string, unknown>; catchLog?: unknown[] };
    await supabase.from("users").update({
      fish_summary: { caught: s.caught ?? {}, catchLog: s.catchLog ?? [] }
    }).eq("id", userId);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get("userId");
    if (!userId) return NextResponse.json({ ok: false }, { status: 400 });

    await supabase.from("fish_state").delete().eq("user_id", userId);
    await supabase.from("users").update({ fish_summary: {} }).eq("id", userId);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
