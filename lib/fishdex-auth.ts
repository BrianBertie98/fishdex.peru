import type { PeruRegion } from "@/data/fishdex-db";

export type UserRole = "admin" | "user";

export type StoredFishSummary = {
  caught?: Record<string, { date?: string; location?: string; notes?: string }>;
  catchLog?: Array<{ id: string; name: string; emoji: string; date?: string; location?: string }>;
};

export type FishDexUser = {
  id: string;
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  email: string;
  region?: PeruRegion["value"] | "";
  secQuestion?: string;
  secAnswer?: string;
  role: UserRole;
  createdAt: string;
  fishData?: StoredFishSummary;
};

export type FishDexSession = {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  role: UserRole;
};

export type FishDexAuthDB = {
  users: FishDexUser[];
  codes: string[];
  usedCodes: string[];
};

// ── Session (stays in localStorage/sessionStorage) ─────────────────────────

const SESSION_KEY = "fishdex_user";
const REMEMBERED_USER_KEY = "fishdex_remembered_user";
const REMEMBERED_USERNAME_KEY = "fishdex_remembered_username";

function canUseStorage() {
  return typeof window !== "undefined";
}

export function buildSession(user: FishDexUser): FishDexSession {
  return { id: user.id, username: user.username, firstName: user.firstName, lastName: user.lastName, role: user.role };
}

export function getFishDexSession(): FishDexSession | null {
  if (!canUseStorage()) return null;
  try {
    const current = window.sessionStorage.getItem(SESSION_KEY);
    if (current) return JSON.parse(current) as FishDexSession;
    const remembered = window.localStorage.getItem(REMEMBERED_USER_KEY);
    if (!remembered) return null;
    const session = JSON.parse(remembered) as FishDexSession;
    window.sessionStorage.setItem(SESSION_KEY, remembered);
    return session;
  } catch {
    return null;
  }
}

export function saveFishDexSession(session: FishDexSession, remember: boolean) {
  if (!canUseStorage()) return;
  const value = JSON.stringify(session);
  window.sessionStorage.setItem(SESSION_KEY, value);
  window.localStorage.setItem(REMEMBERED_USERNAME_KEY, session.username);
  if (remember) window.localStorage.setItem(REMEMBERED_USER_KEY, value);
  else window.localStorage.removeItem(REMEMBERED_USER_KEY);
}

export function clearFishDexSession() {
  if (!canUseStorage()) return;
  window.sessionStorage.removeItem(SESSION_KEY);
  window.localStorage.removeItem(REMEMBERED_USER_KEY);
}

export function getRememberedUsername(): string {
  if (!canUseStorage()) return "";
  return window.localStorage.getItem(REMEMBERED_USERNAME_KEY) ?? "";
}

// ── API helpers ─────────────────────────────────────────────────────────────

async function api<T>(path: string, opts?: RequestInit): Promise<T> {
  const res = await fetch(path, opts);
  return res.json() as Promise<T>;
}

// ── Auth operations (async, hit API routes) ─────────────────────────────────

export async function authenticateUser(username: string, password: string): Promise<FishDexUser | null> {
  const data = await api<{ user?: FishDexUser; error?: string }>("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  return data.user ?? null;
}

export async function registerUser(input: {
  firstName: string; lastName: string; username: string; email: string;
  region: string; password: string; securityQuestion: string;
  securityAnswer: string; accessCode: string;
}): Promise<{ ok: boolean; message: string; user?: FishDexUser }> {
  return api("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });
}

export async function beginPasswordReset(username: string): Promise<
  { ok: true; userId: string; question: string } | { ok: false; message: string }
> {
  return api("/api/auth/forgot", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username }),
  });
}

export async function verifySecurityAnswer(userId: string, answer: string): Promise<boolean> {
  const data = await api<{ ok: boolean }>("/api/auth/verify-answer", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, answer }),
  });
  return data.ok;
}

export async function resetPassword(userId: string, password: string): Promise<
  { ok: true; username: string; message: string } | { ok: false; message: string }
> {
  return api("/api/auth/reset-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, password }),
  });
}

export async function readAuthDb(): Promise<FishDexAuthDB> {
  const data = await api<FishDexAuthDB>("/api/auth/db");
  return data;
}

// ensureAuthDb is a no-op now — the server handles initialization
export async function ensureAuthDb(): Promise<void> {
  // Admin user is created server-side on first login
}

export async function updateAuthUser(userId: string, payload: {
  firstName: string; lastName: string; username: string;
  email: string; region: string; role: UserRole; password?: string;
}): Promise<{ ok: boolean; message: string }> {
  return api(`/api/auth/users/${userId}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

export async function deleteAuthUser(userId: string): Promise<void> {
  await api(`/api/auth/users/${userId}`, { method: "DELETE" });
}

export async function createAccessCode(value: string): Promise<{ ok: boolean; message: string }> {
  return api("/api/auth/codes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code: value }),
  });
}

export async function removeAccessCode(code: string): Promise<void> {
  await api(`/api/auth/codes/${encodeURIComponent(code)}`, { method: "DELETE" });
}

export async function updateUserProfileSecurity(
  userId: string, currentPassword: string, nextQuestion: string, nextAnswer: string
): Promise<{ ok: boolean; message: string }> {
  return api("/api/auth/profile-security", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, currentPassword, nextQuestion, nextAnswer }),
  });
}
