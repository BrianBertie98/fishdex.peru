import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { supabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json() as {
      firstName: string; lastName: string; username: string; email: string;
      region: string; password: string; securityQuestion: string;
      securityAnswer: string; accessCode: string;
    };

    const firstName = body.firstName.trim();
    const username = body.username.trim();
    const password = body.password;
    const accessCode = body.accessCode.trim().toUpperCase();
    const securityAnswer = body.securityAnswer.trim().toLowerCase();

    if (!firstName || !username || !password)
      return NextResponse.json({ ok: false, message: "Nombre, usuario y contraseña son obligatorios." });
    if (password.length < 4)
      return NextResponse.json({ ok: false, message: "La contraseña debe tener al menos 4 caracteres." });
    if (!body.securityQuestion || !securityAnswer)
      return NextResponse.json({ ok: false, message: "Elige una pregunta de seguridad y escribe tu respuesta." });

    // Validate access code
    const { data: codeRow, error: codeError } = await supabase.from("access_codes").select("code").eq("code", accessCode).single();
    if (!codeRow)
      return NextResponse.json({ ok: false, message: `Código de acceso inválido. (${codeError?.message ?? "no data"})` });

    // Check if code already used by this username
    const { data: usedRow } = await supabase.from("used_codes")
      .select("code").eq("code", accessCode).eq("username", username).single();
    if (usedRow)
      return NextResponse.json({ ok: false, message: "Este código ya fue usado." });

    // Check duplicate username
    const { data: existing } = await supabase.from("users").select("id").ilike("username", username).single();
    if (existing)
      return NextResponse.json({ ok: false, message: "Ese nombre de usuario ya existe." });

    const id = `u_${Date.now()}`;
    const passwordHash = await bcrypt.hash(password, 10);
    const answerHash = await bcrypt.hash(securityAnswer, 10);

    const { error } = await supabase.from("users").insert({
      id,
      username,
      password_hash: passwordHash,
      first_name: firstName,
      last_name: body.lastName.trim(),
      email: body.email.trim(),
      region: body.region.trim(),
      sec_question: body.securityQuestion,
      sec_answer_hash: answerHash,
      role: "user",
      fish_summary: {},
    });

    if (error) return NextResponse.json({ ok: false, message: "Error al crear la cuenta." });

    await supabase.from("used_codes").insert({ code: accessCode, username });

    return NextResponse.json({
      ok: true,
      user: { id, username, firstName, lastName: body.lastName.trim(), email: body.email.trim(), region: body.region.trim(), role: "user", createdAt: new Date().toISOString() },
      message: "¡Cuenta creada! Ya puedes iniciar sesión.",
    });
  } catch {
    return NextResponse.json({ ok: false, message: "Error interno." }, { status: 500 });
  }
}
