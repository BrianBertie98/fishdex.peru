import type { FishEntry, Habitat } from "@/data/fishdex-db";
import { fishDatabase } from "@/data/fishdex-db";

export type CatchRecord = {
  date?: string;
  location?: string;
  notes?: string;
};

export type CatchLogEntry = {
  id: string;
  name: string;
  emoji: string;
  date?: string;
  location?: string;
};

export type FishDexState = {
  caught: Record<string, CatchRecord>;
  photos: Record<string, string[]>;
  catchLog: CatchLogEntry[];
  selected: string | null;
  habitat: Habitat;
  customFish: FishEntry[];
};

export type FishDexProfile = {
  avatar?: string;
};

export function createEmptyFishDexState(): FishDexState {
  return { caught: {}, photos: {}, catchLog: [], selected: null, habitat: "all", customFish: [] };
}

export function normalizeFishId(id: string | number) {
  return String(id);
}

// ── API helpers ─────────────────────────────────────────────────────────────

async function api<T>(path: string, opts?: RequestInit): Promise<T> {
  const res = await fetch(path, opts);
  return res.json() as Promise<T>;
}

// ── State (stored in Supabase via API routes) ───────────────────────────────

export async function loadFishDexState(userId: string): Promise<FishDexState> {
  try {
    const data = await api<{ state: Partial<FishDexState> | null }>(`/api/fish/state?userId=${encodeURIComponent(userId)}`);
    const parsed = data.state;
    if (!parsed) return createEmptyFishDexState();
    return {
      caught: parsed.caught ?? {},
      photos: parsed.photos ?? {},
      catchLog: parsed.catchLog ?? [],
      selected: parsed.selected ? String(parsed.selected) : null,
      habitat: parsed.habitat ?? "all",
      customFish: parsed.customFish ?? [],
    };
  } catch {
    return createEmptyFishDexState();
  }
}

export async function saveFishDexState(userId: string, state: FishDexState): Promise<void> {
  await api("/api/fish/state", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, state }),
  });
}

export async function clearFishDexUserData(userId: string): Promise<void> {
  await api(`/api/fish/state?userId=${encodeURIComponent(userId)}`, { method: "DELETE" });
}

// ── Profile (avatar stored in users table) ──────────────────────────────────

export async function loadFishDexProfile(userId: string): Promise<FishDexProfile> {
  try {
    const data = await api<{ avatar: string | null }>(`/api/fish/profile?userId=${encodeURIComponent(userId)}`);
    return data.avatar ? { avatar: data.avatar } : {};
  } catch {
    return {};
  }
}

export async function saveFishDexProfile(userId: string, profile: FishDexProfile): Promise<void> {
  await api("/api/fish/profile", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId, avatar: profile.avatar ?? null }),
  });
}

// ── Fish helpers (pure, no async needed) ────────────────────────────────────

export function getAllFish(state: FishDexState) {
  return [...fishDatabase, ...(state.customFish ?? [])];
}

export function getCaughtFish(state: FishDexState) {
  return getAllFish(state).filter((fish) => Boolean(state.caught[normalizeFishId(fish.id)]));
}

export function getSelectedFish(state: FishDexState) {
  if (!state.selected) return null;
  return getAllFish(state).find((fish) => normalizeFishId(fish.id) === state.selected) ?? null;
}

export function getLatestFishPhoto(state: FishDexState, fishId: string | number) {
  const photos = state.photos[normalizeFishId(fishId)] ?? [];
  return photos.at(-1) ?? null;
}

export function compressImageFile(file: File, options?: { maxSize?: number; quality?: number }) {
  const maxSize = options?.maxSize ?? 1200;
  const quality = options?.quality ?? 0.88;
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("No se pudo leer la imagen."));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("No se pudo cargar la imagen."));
      image.onload = () => {
        let width = image.naturalWidth;
        let height = image.naturalHeight;
        if (width > maxSize || height > maxSize) {
          if (width >= height) { height = Math.round((height * maxSize) / width); width = maxSize; }
          else { width = Math.round((width * maxSize) / height); height = maxSize; }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width; canvas.height = height;
        const context = canvas.getContext("2d");
        if (!context) { reject(new Error("No se pudo preparar el lienzo.")); return; }
        context.drawImage(image, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function cropAvatarFile(file: File, size = 160) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("No se pudo leer la imagen."));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("No se pudo cargar la imagen."));
      image.onload = () => {
        const side = Math.min(image.naturalWidth, image.naturalHeight);
        const sourceX = Math.round((image.naturalWidth - side) / 2);
        const sourceY = Math.round((image.naturalHeight - side) / 2);
        const canvas = document.createElement("canvas");
        canvas.width = size; canvas.height = size;
        const context = canvas.getContext("2d");
        if (!context) { reject(new Error("No se pudo preparar el avatar.")); return; }
        context.drawImage(image, sourceX, sourceY, side, side, 0, 0, size, size);
        resolve(canvas.toDataURL("image/jpeg", 0.86));
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
