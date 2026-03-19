import { NextRequest, NextResponse } from "next/server";
import { supabase, type DbUser } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  try {
    const { username } = await request.json() as { username: string };
    const { data: row } = await supabase
      .from("users").select("id, sec_question")
      .ilike("username", username.trim()).single();
    if (!row) return NextResponse.json({ ok: false, message: "No existe ningún usuario con ese nombre." });
    const user = row as Pick<DbUser, "id" | "sec_question">;
    if (!user.sec_question)
      return NextResponse.json({ ok: false, message: "Esta cuenta no tiene pregunta de seguridad configurada." });
    return NextResponse.json({ ok: true, userId: user.id, question: user.sec_question });
  } catch {
    return NextResponse.json({ ok: false, message: "Error interno." }, { status: 500 });
  }
}
