import { createClient } from "@supabase/supabase-js";

export const supabase = createClient(
  process.env.SUPABASE_URL ?? "https://placeholder.supabase.co",
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? "placeholder",
  { auth: { persistSession: false } }
);

export type DbUser = {
  id: string;
  username: string;
  password_hash: string;
  first_name: string;
  last_name: string;
  email: string;
  region: string;
  sec_question: string | null;
  sec_answer_hash: string | null;
  role: string;
  avatar: string | null;
  fish_summary: { caught?: Record<string, unknown>; catchLog?: unknown[] } | null;
  created_at: string;
};
