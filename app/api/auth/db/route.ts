import { NextResponse } from "next/server";
import { supabase, type DbUser } from "@/lib/supabase";

export async function GET() {
  try {
    const [{ data: users }, { data: codes }, { data: usedCodes }] = await Promise.all([
      supabase.from("users").select("id, username, first_name, last_name, email, region, role, fish_summary, created_at").order("created_at"),
      supabase.from("access_codes").select("code"),
      supabase.from("used_codes").select("code, username"),
    ]);

    const mappedUsers = (users ?? []).map((row) => {
      const u = row as Pick<DbUser, "id" | "username" | "first_name" | "last_name" | "email" | "region" | "role" | "fish_summary" | "created_at">;
      return {
        id: u.id,
        username: u.username,
        password: "",
        firstName: u.first_name,
        lastName: u.last_name,
        email: u.email,
        region: u.region,
        role: u.role as "admin" | "user",
        createdAt: u.created_at,
        fishData: u.fish_summary ?? {},
      };
    });

    const mappedCodes = (codes ?? []).map((r: { code: string }) => r.code);
    const mappedUsedCodes = (usedCodes ?? []).map((r: { code: string; username: string }) => `${r.code}_${r.username}`);

    return NextResponse.json({ users: mappedUsers, codes: mappedCodes, usedCodes: mappedUsedCodes });
  } catch {
    return NextResponse.json({ users: [], codes: [], usedCodes: [] }, { status: 500 });
  }
}
