import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { supabase, type DbUser } from "@/lib/supabase";

export async function PATCH(request: NextRequest) {
  try {
    const { userId, currentPassword, nextQuestion, nextAnswer } = await request.json() as {
      userId: string; currentPassword: string; nextQuestion: string; nextAnswer: string;
    };

    const { data: row } = await supabase.from("users").select("password_hash").eq("id", userId).single();
    if (!row) return NextResponse.json({ ok: false, message: "Usuario no encontrado." });
    const user = row as Pick<DbUser, "password_hash">;
    const valid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!valid) return NextResponse.json({ ok: false, message: "Contraseña incorrecta." });

    const answerHash = await bcrypt.hash(nextAnswer.trim().toLowerCase(), 10);
    await supabase.from("users").update({ sec_question: nextQuestion, sec_answer_hash: answerHash }).eq("id", userId);
    return NextResponse.json({ ok: true, message: "Pregunta de seguridad actualizada." });
  } catch {
    return NextResponse.json({ ok: false, message: "Error interno." }, { status: 500 });
  }
}
