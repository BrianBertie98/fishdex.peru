import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { supabase } from "@/lib/supabase";

export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json() as {
      firstName: string; lastName: string; username: string;
      email: string; region: string; role: string; password?: string;
    };
    const username = body.username.trim();

    // Check duplicate username (excluding this user)
    if (username) {
      const { data: existing } = await supabase.from("users").select("id").ilike("username", username).neq("id", id).single();
      if (existing) return NextResponse.json({ ok: false, message: "Ese usuario ya existe." });
    }

    const update: Record<string, string> = {
      first_name: body.firstName.trim(),
      last_name: body.lastName.trim(),
      username: username,
      email: body.email.trim(),
      region: body.region.trim(),
      role: body.role,
    };

    if (body.password && body.password.length >= 4) {
      update.password_hash = await bcrypt.hash(body.password, 10);
    }

    await supabase.from("users").update(update).eq("id", id);
    return NextResponse.json({ ok: true, message: "Usuario actualizado." });
  } catch {
    return NextResponse.json({ ok: false, message: "Error interno." }, { status: 500 });
  }
}

export async function DELETE(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await supabase.from("users").delete().eq("id", id);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
