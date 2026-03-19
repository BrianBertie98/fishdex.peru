import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { supabase, type DbUser } from "@/lib/supabase";

async function ensureAdminUser() {
  const { data } = await supabase.from("users").select("id").eq("id", "admin").single();
  if (!data) {
    const hash = await bcrypt.hash("admin123", 10);
    await supabase.from("users").insert({
      id: "admin",
      username: "admin",
      password_hash: hash,
      first_name: "Administrador",
      last_name: "",
      email: "",
      region: "",
      role: "admin",
      fish_summary: {},
    });
  }
}

function mapUser(row: DbUser) {
  return {
    id: row.id,
    username: row.username,
    password: "",
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    region: row.region,
    secQuestion: row.sec_question,
    role: row.role as "admin" | "user",
    createdAt: row.created_at,
    fishData: row.fish_summary ?? {},
  };
}

export async function POST(request: NextRequest) {
  try {
    await ensureAdminUser();
    const { username, password } = await request.json() as { username: string; password: string };
    const { data: row } = await supabase
      .from("users")
      .select("*")
      .ilike("username", username.trim())
      .single();
    if (!row) return NextResponse.json({ error: "Usuario o contraseña incorrectos." }, { status: 401 });
    const valid = await bcrypt.compare(password, (row as DbUser).password_hash);
    if (!valid) return NextResponse.json({ error: "Usuario o contraseña incorrectos." }, { status: 401 });
    return NextResponse.json({ user: mapUser(row as DbUser) });
  } catch {
    return NextResponse.json({ error: "Error al iniciar sesión." }, { status: 500 });
  }
}
