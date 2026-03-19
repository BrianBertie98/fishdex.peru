import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { supabase, type DbUser } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  try {
    const { userId, answer } = await request.json() as { userId: string; answer: string };
    const { data: row } = await supabase.from("users").select("sec_answer_hash").eq("id", userId).single();
    if (!row) return NextResponse.json({ ok: false });
    const user = row as Pick<DbUser, "sec_answer_hash">;
    if (!user.sec_answer_hash) return NextResponse.json({ ok: false });
    const valid = await bcrypt.compare(answer.trim().toLowerCase(), user.sec_answer_hash);
    return NextResponse.json({ ok: valid });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
