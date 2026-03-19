import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL!;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;

export const supabase = createClient(url, key, {
  auth: { persistSession: false },
});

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
