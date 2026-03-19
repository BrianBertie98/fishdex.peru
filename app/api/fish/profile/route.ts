import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get("userId");
    if (!userId) return NextResponse.json({ avatar: null });
    const { data } = await supabase.from("users").select("avatar").eq("id", userId).single();
    return NextResponse.json({ avatar: (data as { avatar: string | null } | null)?.avatar ?? null });
  } catch {
    return NextResponse.json({ avatar: null }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { userId, avatar } = await request.json() as { userId: string; avatar: string | null };
    await supabase.from("users").update({ avatar }).eq("id", userId);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
