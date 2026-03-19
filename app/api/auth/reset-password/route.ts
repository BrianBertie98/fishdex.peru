import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { supabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  try {
    const { userId, password } = await request.json() as { userId: string; password: string };
    const { data: row } = await supabase.from("users").select("username").eq("id", userId).single();
    if (!row) return NextResponse.json({ ok: false, message: "Usuario no encontrado." });
    const hash = await bcrypt.hash(password, 10);
    await supabase.from("users").update({ password_hash: hash }).eq("id", userId);
    return NextResponse.json({ ok: true, username: (row as { username: string }).username, message: "Contraseña actualizada correctamente." });
  } catch {
    return NextResponse.json({ ok: false, message: "Error interno." }, { status: 500 });
  }
}
