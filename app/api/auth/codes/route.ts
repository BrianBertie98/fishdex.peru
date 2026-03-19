import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export async function POST(request: NextRequest) {
  try {
    const { code } = await request.json() as { code: string };
    const value = code.trim().toUpperCase();
    if (!value) return NextResponse.json({ ok: false, message: "Escribe un código." });

    const { data: existing } = await supabase.from("access_codes").select("code").eq("code", value).single();
    if (existing) return NextResponse.json({ ok: false, message: "Ese código ya existe." });

    await supabase.from("access_codes").insert({ code: value });
    return NextResponse.json({ ok: true, message: "Código creado." });
  } catch {
    return NextResponse.json({ ok: false, message: "Error interno." }, { status: 500 });
  }
}
