"use client";

/* eslint-disable @next/next/no-img-element */

import { type ReactNode, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  Camera,
  Compass,
  History,
  ImagePlus,
  LogOut,
  MapPin,
  Pencil,
  Search,
  Shield,
  Sparkles,
  Trash2,
  Users,
  Waves,
} from "lucide-react";
import {
  fishDatabase,
  habitatLabels,
  securityQuestions,
  habitatTabs,
  peruRegions,
  rarityLabels,
  tideLocations,
  type FishEntry,
  type FishHabitat,
  type Habitat,
  type Rarity,
  type TideLocation
} from "@/data/fishdex-db";
import { getFishDexSession, clearFishDexSession, readAuthDb, updateUserProfileSecurity, updateAuthUser, deleteAuthUser, type FishDexSession, type FishDexUser, type UserRole } from "@/lib/fishdex-auth";
import {
  clearFishDexUserData,
  compressImageFile,
  createEmptyFishDexState,
  cropAvatarFile,
  getAllFish,
  getCaughtFish,
  getLatestFishPhoto,
  loadFishDexProfile,
  loadFishDexState,
  normalizeFishId,
  saveFishDexProfile,
  saveFishDexState,
  type FishDexProfile,
  type FishDexState
} from "@/lib/fishdex-collection";
import { cn } from "@/lib/utils";
import { AquariumBackdrop } from "@/components/fishdex/aquarium-backdrop";

type AdminEditForm = {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  region: string;
  role: UserRole;
  password: string;
};

type IdentifyResult = {
  name: string | null;
  sci: string | null;
  matchedName: string | null;
  matchedId?: string | number;
  confidence: "high" | "medium" | "low";
  habitat: string | null;
  desc: string | null;
  notes: string | null;
};

type AddForm = {
  knownFishId: string;
  search: string;
  name: string;
  emoji: string;
  sci: string;
  habitat: FishHabitat;
  rarity: Rarity;
  size: string;
  weight: string;
  season: string;
  depth: string;
  desc: string;
  date: string;
  location: string;
  notes: string;
};

type ProfileForm = {
  question: string;
  answer: string;
  currentPassword: string;
};

function today() {
  return new Date().toISOString().split("T")[0];
}

function createAddForm(fish?: FishEntry): AddForm {
  return {
    knownFishId: fish ? normalizeFishId(fish.id) : "",
    search: "",
    name: fish?.name ?? "",
    emoji: fish?.emoji ?? "🐟",
    sci: fish?.sci ?? "",
    habitat: fish?.habitat ?? "coast",
    rarity: fish?.rarity ?? "common",
    size: fish?.size ?? "",
    weight: fish?.weight ?? "",
    season: fish?.season ?? "",
    depth: fish?.depth ?? "",
    desc: fish?.desc ?? "",
    date: today(),
    location: "",
    notes: ""
  };
}

function ModalFrame({ title, children, onClose, width = "max-w-xl" }: { title: string; children: ReactNode; onClose: () => void; width?: string; }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/82 px-4 py-6 backdrop-blur-sm">
      <div className={cn("glass-card relative w-full overflow-hidden rounded-[1rem]", width)}>
        <div className="flex items-center justify-between border-b border-cyan-200/10 bg-cyan-500/10 px-5 py-4">
          <h3 className="text-sm font-bold uppercase tracking-[0.22em] text-cyan-100">{title}</h3>
          <button className="aquarium-button px-3 py-1.5 text-xs" onClick={onClose} type="button">Cerrar</button>
        </div>
        <div className="aq-scroll max-h-[82vh] overflow-y-auto px-5 py-5">{children}</div>
      </div>
    </div>
  );
}

function StatRow({ label, value }: { label: string; value: string }) {
  return <div className="flex items-center justify-between border-b border-cyan-200/8 py-2 text-sm"><span className="text-cyan-200/58">{label}</span><span className="font-semibold text-cyan-50">{value || "—"}</span></div>;
}

function Banner({ message }: { message: { tone: "error" | "success"; text: string } | null }) {
  if (!message) return null;
  return <div className={cn("rounded-xl border px-4 py-3 text-sm font-semibold", message.tone === "success" ? "border-emerald-300/30 bg-emerald-500/12 text-emerald-100" : "border-rose-300/25 bg-rose-500/10 text-rose-100")}>{message.text}</div>;
}

function TideSummary({ location }: { location: TideLocation }) {
  const range = location.H ? (location.H.M2[0] + location.H.S2[0]).toFixed(2) : location.peak ?? "Variable";
  const bestWindow = location.H ? (location.H.K1[1] > 180 ? "Tarde" : "Madrugada") : location.low ?? "Variable";
  return (
    <div className="space-y-3 rounded-[1rem] border border-cyan-200/10 bg-slate-950/20 p-4">
      <div>
        <p className="section-kicker">Detalle</p>
        <h4 className="mt-2 text-xl font-bold text-cyan-50">{location.name}</h4>
        <p className="mt-1 text-sm text-cyan-200/52">{location.region} ? {location.lat.toFixed(2)}, {location.lon.toFixed(2)}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-cyan-200/10 bg-cyan-950/28 p-4"><div className="text-xs uppercase tracking-[0.2em] text-cyan-200/45">{location.H ? "Rango mareal t?pico" : "Temporada alta"}</div><div className="mt-2 text-3xl font-black text-cyan-50">{location.H ? `${range} m` : range}</div></div>
        <div className="rounded-2xl border border-cyan-200/10 bg-cyan-950/28 p-4"><div className="text-xs uppercase tracking-[0.2em] text-cyan-200/45">{location.H ? "Ventana sugerida" : "Temporada baja"}</div><div className="mt-2 text-3xl font-black text-cyan-50">{bestWindow}</div></div>
      </div>
      {location.H ? <div className="grid gap-2 sm:grid-cols-2">{Object.entries(location.H).map(([key, values]) => <div key={key} className="rounded-xl border border-cyan-200/10 bg-slate-950/30 px-3 py-3 text-sm text-cyan-100/80"><div className="font-semibold text-cyan-50">{key}</div><div className="mt-1 text-cyan-200/50">Amplitud {values[0].toFixed(2)} ? Fase {values[1]}?</div></div>)}</div> : <div className="rounded-2xl border border-cyan-200/10 bg-slate-950/28 px-4 py-4 text-sm leading-7 text-cyan-100/74">{location.note}</div>}
      <p className="rounded-2xl border border-emerald-300/18 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-100/88">Consulta oleaje y meteorolog?a local antes de salir. Esta versi?n conserva la capa de referencia de tu prototipo sin depender de APIs externas.</p>
    </div>
  );
}

export function FishDexScreen() {
  const router = useRouter();
  const [session, setSession] = useState<FishDexSession | null>(null);
  const [state, setState] = useState<FishDexState | null>(null);
  const [profile, setProfile] = useState<FishDexProfile>({});
  const [authReady, setAuthReady] = useState(false);
  const [statusText, setStatusText] = useState("¡Agrega tus capturas!");
  const [communitySearch, setCommunitySearch] = useState("");
  const [communityRegion, setCommunityRegion] = useState("");
  const [communitySort, setCommunitySort] = useState<"catches" | "recent" | "alpha">("catches");
  const [viewerUserId, setViewerUserId] = useState("");
  const [viewerHabitat, setViewerHabitat] = useState<Habitat>("all");
  const [addOpen, setAddOpen] = useState(false);
  const [editFishId, setEditFishId] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [galleryFishId, setGalleryFishId] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [adminSearch, setAdminSearch] = useState("");
  const [adminEditUser, setAdminEditUser] = useState<AdminEditForm | null>(null);
  const [adminVersion, setAdminVersion] = useState(0);
  const [identifyOpen, setIdentifyOpen] = useState(false);
  const [identifyFile, setIdentifyFile] = useState<File | null>(null);
  const [identifyPreview, setIdentifyPreview] = useState<string | null>(null);
  const [identifyLoading, setIdentifyLoading] = useState(false);
  const [identifyResult, setIdentifyResult] = useState<IdentifyResult | null>(null);
  const [identifyError, setIdentifyError] = useState<string | null>(null);
  const [addForm, setAddForm] = useState<AddForm>(createAddForm());
  const [profileForm, setProfileForm] = useState<ProfileForm>({ question: "", answer: "", currentPassword: "" });
  const [profileMessage, setProfileMessage] = useState<{ tone: "error" | "success"; text: string } | null>(null);
  const [tideTab, setTideTab] = useState<"coast" | "river">("coast");
  const [tideSearch, setTideSearch] = useState("");
  const [selectedTide, setSelectedTide] = useState<TideLocation | null>(null);
  const [authDb, setAuthDb] = useState<Awaited<ReturnType<typeof readAuthDb>> | null>(null);
  const [viewerState, setViewerState] = useState<FishDexState | null>(null);

  const refreshUserData = async (userSession: FishDexSession) => {
    try {
      const [loaded, prof, db] = await Promise.all([
        loadFishDexState(userSession.id),
        loadFishDexProfile(userSession.id),
        readAuthDb(),
      ]);
      const nextState = loaded.selected ? loaded : { ...loaded, selected: getCaughtFish(loaded)[0] ? normalizeFishId(getCaughtFish(loaded)[0].id) : null };
      setSession(userSession);
      setState(nextState);
      setProfile(prof);
      setAuthDb(db);
    } catch {
      setSession(userSession);
      setState(createEmptyFishDexState());
    }
    setAuthReady(true);
  };

  useEffect(() => {
    const currentSession = getFishDexSession();
    if (!currentSession) {
      router.replace("/login");
      return;
    }
    void refreshUserData(currentSession);
  }, [router]);

  useEffect(() => {
    if (!viewerUserId) { setViewerState(null); return; }
    loadFishDexState(viewerUserId).then(setViewerState);
  }, [viewerUserId]);

  const persistState = (nextState: FishDexState, message?: string) => {
    if (!session) return;
    setState(nextState);
    void saveFishDexState(session.id, nextState);
    if (message) setStatusText(message);
  };

  if (!authReady || !session || !state) {
    return <main className="relative flex min-h-screen items-center justify-center"><AquariumBackdrop /><div className="glass-card relative z-10 rounded-[1rem] px-8 py-8 text-center"><p className="section-kicker">Cargando</p><h1 className="mt-3 text-2xl font-bold text-cyan-50">Abriendo tu acuario</h1></div></main>;
  }
  const allFish = getAllFish(state);
  const caughtFish = getCaughtFish(state).filter((fish) => state.habitat === "all" || fish.habitat === state.habitat);
  const selectedFish = allFish.find((fish) => normalizeFishId(fish.id) === state.selected) ?? null;
  const selectedCatch = selectedFish ? state.caught[normalizeFishId(selectedFish.id)] : null;
  const adminUsers = (authDb?.users ?? []).filter((u) =>
    `${u.firstName} ${u.lastName} ${u.username} ${u.email ?? ""}`.toLowerCase().includes(adminSearch.trim().toLowerCase())
  );
  const adminTotalCatches = (authDb?.users ?? []).reduce((sum, u) => sum + Object.keys(u.fishData?.caught ?? {}).length, 0);
  const adminAdminCount = (authDb?.users ?? []).filter((u) => u.role === "admin").length;
  const viewerUser = authDb?.users.find((user) => user.id === viewerUserId) ?? null;
  const tideItems = tideLocations[tideTab].filter((location) => `${location.name} ${location.region}`.toLowerCase().includes(tideSearch.trim().toLowerCase()));
  const filteredCommunity = (authDb?.users ?? [])
    .filter((user) => user.id !== session.id)
    .filter((user) => `${user.firstName} ${user.lastName} ${user.username}`.toLowerCase().includes(communitySearch.trim().toLowerCase()))
    .filter((user) => !communityRegion || user.region === communityRegion)
    .sort((left, right) => {
      const leftCount = Object.keys(left.fishData?.caught ?? {}).length;
      const rightCount = Object.keys(right.fishData?.caught ?? {}).length;
      if (communitySort === "recent") return +new Date(right.createdAt) - +new Date(left.createdAt);
      if (communitySort === "alpha") return `${left.firstName} ${left.lastName}`.localeCompare(`${right.firstName} ${right.lastName}`);
      return rightCount - leftCount;
    });

  const openAdd = (fish?: FishEntry) => { setAddForm(createAddForm(fish)); setAddOpen(true); };
  const openEdit = (fish: FishEntry) => {
    const catchInfo = state.caught[normalizeFishId(fish.id)] ?? {};
    setEditFishId(normalizeFishId(fish.id));
    setAddForm({ ...createAddForm(fish), date: catchInfo.date ?? today(), location: catchInfo.location ?? "", notes: catchInfo.notes ?? "" });
  };
  const selectFish = (fishId: string | number) => persistState({ ...state, selected: normalizeFishId(fishId) });
  const changeHabitat = (habitat: Habitat) => persistState({ ...state, habitat }, habitat === "all" ? "🌍 Mostrando todos tus peces capturados." : `🐟 Filtrando por ${habitatLabels[habitat as FishHabitat]}.`);

  const filteredFishMatches = fishDatabase.filter((fish) => `${fish.name} ${fish.sci}`.toLowerCase().includes(addForm.search.trim().toLowerCase())).slice(0, 59);

  async function saveNewCatch(photoFile?: File | null) {
    if (!state) return;
    const name = addForm.name.trim();
    if (!name) return setStatusText("⚠️ Ingresa el nombre del pez.");
    const workingState = { ...state, caught: { ...state.caught }, photos: { ...state.photos }, catchLog: [...state.catchLog], customFish: [...state.customFish] };
    let fishId = addForm.knownFishId;
    const captureFish = addForm.knownFishId ? fishDatabase.find((fish) => normalizeFishId(fish.id) === addForm.knownFishId) ?? null : null;
    if (!captureFish) {
      fishId = `c_${Date.now()}`;
      workingState.customFish.push({ id: fishId, name, emoji: addForm.emoji || "🐟", sci: addForm.sci, habitat: addForm.habitat, rarity: addForm.rarity, desc: addForm.desc, size: addForm.size, weight: addForm.weight, season: addForm.season, depth: addForm.depth, custom: true });
    }
    const finalFish = captureFish ?? workingState.customFish.at(-1)!;
    workingState.caught[fishId] = { date: addForm.date, location: addForm.location, notes: addForm.notes };
    workingState.catchLog.push({ id: fishId, name: finalFish.name, emoji: finalFish.emoji, date: addForm.date, location: addForm.location });
    workingState.selected = fishId;
    if (photoFile) {
      const photo = await compressImageFile(photoFile);
      workingState.photos[fishId] = [...(workingState.photos[fishId] ?? []), photo];
    }
    persistState(workingState, `✓ ${finalFish.name} agregado a tu acuario.`);
    setAddOpen(false);
    setEditFishId("");
  }

  function saveEdit() {
    if (!state || !editFishId) return;
    const nextState = { ...state, caught: { ...state.caught }, customFish: [...state.customFish] };
    const fish = nextState.customFish.find((entry) => normalizeFishId(entry.id) === editFishId);
    if (fish) Object.assign(fish, { name: addForm.name, emoji: addForm.emoji || "🐟", sci: addForm.sci, habitat: addForm.habitat, rarity: addForm.rarity, desc: addForm.desc, size: addForm.size, weight: addForm.weight, season: addForm.season, depth: addForm.depth });
    nextState.caught[editFishId] = { date: addForm.date, location: addForm.location, notes: addForm.notes };
    persistState(nextState, "✏️ Entrada actualizada.");
    setEditFishId("");
  }

  function deleteCatch() {
    if (!state || !editFishId) return;
    const nextState = { ...state, caught: { ...state.caught }, photos: { ...state.photos }, customFish: state.customFish.filter((fish) => normalizeFishId(fish.id) !== editFishId), selected: state.selected === editFishId ? null : state.selected };
    delete nextState.caught[editFishId];
    delete nextState.photos[editFishId];
    persistState(nextState, "🗑️ Captura eliminada.");
    setEditFishId("");
  }

  async function addGalleryPhoto(file: File) {
    if (!state || !galleryFishId) return;
    const photo = await compressImageFile(file);
    const nextState = { ...state, photos: { ...state.photos, [galleryFishId]: [...(state.photos[galleryFishId] ?? []), photo] } };
    persistState(nextState, "📸 Foto agregada a la galería.");
  }

  function removeGalleryPhoto(index: number) {
    if (!state || !galleryFishId) return;
    const photos = [...(state.photos[galleryFishId] ?? [])];
    photos.splice(index, 1);
    persistState({ ...state, photos: { ...state.photos, [galleryFishId]: photos } }, "🧼 Foto eliminada.");
  }

  async function handleAvatarUpload(file: File) {
    if (!session) return;
    const avatar = await cropAvatarFile(file);
    const nextProfile = { ...profile, avatar };
    setProfile(nextProfile);
    void saveFishDexProfile(session.id, nextProfile);
  }

  async function refreshAdmin() { const db = await readAuthDb(); setAuthDb(db); setAdminVersion((v) => v + 1); }

  async function handleAdminDeleteUser(userId: string) {
    await clearFishDexUserData(userId);
    await deleteAuthUser(userId);
    await refreshAdmin();
  }

  async function handleAdminResetFish(userId: string) {
    await clearFishDexUserData(userId);
    await saveFishDexState(userId, createEmptyFishDexState());
    await refreshAdmin();
  }

  async function handleAdminSaveEdit() {
    if (!adminEditUser) return;
    await updateAuthUser(adminEditUser.id, adminEditUser);
    setAdminEditUser(null);
    await refreshAdmin();
  }

  function closeIdentify() {
    setIdentifyOpen(false);
    setIdentifyFile(null);
    setIdentifyPreview(null);
    setIdentifyResult(null);
    setIdentifyError(null);
    setIdentifyLoading(false);
  }

  function handleIdentifyFile(file: File) {
    setIdentifyFile(file);
    setIdentifyResult(null);
    setIdentifyError(null);
    const reader = new FileReader();
    reader.onload = (e) => setIdentifyPreview(e.target?.result as string);
    reader.readAsDataURL(file);
  }

  async function runIdentify() {
    if (!identifyFile) return;
    setIdentifyLoading(true);
    setIdentifyError(null);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve((e.target?.result as string).split(",")[1]);
        reader.onerror = reject;
        reader.readAsDataURL(identifyFile);
      });
      const res = await fetch("/api/identify-fish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageData: base64, mediaType: identifyFile.type }),
      });
      const data = await res.json() as IdentifyResult & { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Error al identificar");
      setIdentifyResult(data);
    } catch (err) {
      setIdentifyError(err instanceof Error ? err.message : "Error desconocido");
    } finally {
      setIdentifyLoading(false);
    }
  }

  async function saveProfileSecurity() {
    if (!session) return;
    if (!profileForm.question || !profileForm.answer || !profileForm.currentPassword) {
      return setProfileMessage({ tone: "error", text: "Completa pregunta, respuesta y contraseña actual." });
    }
    const result = await updateUserProfileSecurity(session.id, profileForm.currentPassword, profileForm.question, profileForm.answer);
    if (!result.ok) return setProfileMessage({ tone: "error", text: result.message });
    setProfileForm({ question: "", answer: "", currentPassword: "" });
    setProfileMessage({ tone: "success", text: result.message });
  }

  const progressTotal = fishDatabase.length;
  const progressCaught = Object.keys(state.caught).length;
  const progressPercent = Math.round((progressCaught / progressTotal) * 100) || 0;
  const profileName = `${session.firstName} ${session.lastName}`.trim() || session.username;
  const profileInitial = (session.firstName?.[0] ?? session.username[0] ?? "?").toUpperCase();

  return (
    <main className="relative min-h-screen overflow-hidden pb-12">
      <AquariumBackdrop />
      <div className="shell relative z-10 pt-4">
        <section className="overflow-hidden rounded-t-[1rem] border border-b-0 border-cyan-200/20 bg-[linear-gradient(180deg,rgba(2,15,35,0.95),rgba(4,28,60,0.9))] px-4 py-5 md:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="display-title text-2xl md:text-[1.75rem]">FishDex Peru</h1>
              <p className="mt-2 text-[0.7rem] uppercase tracking-[0.34em] text-cyan-200/56">Mi acuario personal · peces capturados</p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm">
              {profile.avatar ? <img alt="Avatar" className="h-10 w-10 rounded-full border-2 border-cyan-300/35 object-cover" src={profile.avatar} /> : <button className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-cyan-300/35 bg-gradient-to-br from-sky-700 to-cyan-500 font-black text-white" onClick={() => setProfileOpen(true)} type="button">{profileInitial}</button>}
              <span className="text-cyan-100/84">🎣 <b className="text-cyan-50">{session.firstName || session.username}</b></span>
              <span className="text-cyan-200/48">@{session.username}</span>
              {session.role === "admin" ? <span className="rounded-full border border-amber-300/30 bg-amber-500/12 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.2em] text-amber-100">Admin</span> : null}
              <button className="aquarium-button px-4 py-2 text-sm" onClick={() => setProfileOpen(true)} type="button">⚙️ Perfil</button>
              <button className="aquarium-button aquarium-button-danger inline-flex items-center gap-2 px-4 py-2 text-sm" onClick={() => { clearFishDexSession(); router.replace("/login"); }} type="button"><LogOut className="h-4 w-4" />Salir</button>
            </div>
          </div>
        </section>
        <section className="flex flex-wrap gap-2 border-x border-cyan-200/20 bg-slate-950/50 px-4 py-3 md:px-6">
          <button className="aquarium-button aquarium-button-primary" onClick={() => openAdd()} type="button">＋ Agregar Pez</button>
          <button className="aquarium-button inline-flex items-center gap-2" onClick={() => setIdentifyOpen(true)} type="button"><Sparkles className="h-4 w-4" />Identificar Pez</button>
          <button className="aquarium-button inline-flex items-center gap-2" onClick={() => setHistoryOpen(true)} type="button"><History className="h-4 w-4" />Historial</button>
          {session.role === "admin" ? <button className="aquarium-button inline-flex items-center gap-2 border-amber-300/35 bg-amber-500/10 text-amber-100" onClick={() => { setAdminOpen(true); void refreshAdmin(); }} type="button"><Shield className="h-4 w-4" />Admin Panel</button> : null}
        </section>
        <section className="flex gap-2 overflow-x-auto border-x border-cyan-200/20 bg-slate-950/50 px-4 pt-3 md:px-6">{habitatTabs.map((tab) => <button key={tab.value} className={cn("rounded-t-xl border border-b-0 px-4 py-2 text-sm font-semibold transition", state.habitat === tab.value ? "border-cyan-200/35 bg-sky-600/45 text-white" : "border-cyan-200/15 bg-cyan-950/35 text-cyan-200/58 hover:text-cyan-50")} onClick={() => changeHabitat(tab.value)} type="button">{tab.label}</button>)}</section>
        <section className="border border-t-0 border-cyan-200/20 bg-[linear-gradient(180deg,rgba(3,18,45,0.96),rgba(4,22,55,0.98))] overflow-hidden min-h-[480px] md:grid md:grid-cols-[1fr_250px]">
          <div className="border-r border-cyan-200/10 p-4 md:p-5">
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {caughtFish.length ? caughtFish.map((fish) => <button key={normalizeFishId(fish.id)} className={cn("relative min-h-[96px] rounded-2xl border p-3 text-center transition hover:-translate-y-0.5 hover:border-cyan-200/45 hover:shadow-[0_8px_24px_rgba(0,80,160,0.25)]", normalizeFishId(fish.id) === state.selected ? "border-cyan-200/65 bg-sky-600/35 shadow-[0_0_20px_rgba(60,180,255,0.35)]" : fish.custom ? "border-fuchsia-300/25 bg-fuchsia-950/25" : "border-cyan-200/18 bg-cyan-950/35")} onClick={() => selectFish(fish.id)} type="button"><div className="pixel-font text-[0.72rem] tracking-[0.18em] text-cyan-200/45">#{String(fish.id).padStart(3, "0")}</div><div className="mt-1 text-3xl">{fish.emoji}</div><div className="mt-2 text-[0.68rem] font-semibold leading-4 text-cyan-50">{fish.name}</div>{fish.custom ? <span className="absolute left-2 top-2 rounded-md bg-fuchsia-500/80 px-1.5 py-0.5 text-[0.52rem] font-bold uppercase tracking-[0.16em] text-white">Custom</span> : null}</button>) : <div className="col-span-full rounded-[1rem] border border-dashed border-cyan-200/14 px-6 py-12 text-center text-sm leading-7 text-cyan-200/42">🎣<br />No hay peces capturados aquí.<br />Usa <b>Agregar Pez</b> para llenar tu acuario.</div>}
            </div>
            <div className="mt-4 flex h-8 items-end justify-around overflow-hidden rounded-b-[1rem] border-t border-emerald-300/12 bg-[linear-gradient(180deg,transparent,rgba(20,60,10,0.35))] px-6">{Array.from({ length: 11 }, (_, index) => <span key={index} className="rounded-t-full bg-[linear-gradient(180deg,#1a6b2a,#0d4018)]" style={{ width: 4, height: 12 + (index % 5) * 5, transform: `rotate(${index % 2 === 0 ? -7 : 7}deg)` }} />)}</div>
          </div>
          <aside className="aq-scroll flex flex-col gap-4 overflow-y-auto p-4 md:p-5">
            <button className="group relative flex h-44 w-full flex-shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-cyan-200/18 bg-slate-950/60 transition hover:border-cyan-200/40" onClick={() => selectedFish ? setGalleryFishId(normalizeFishId(selectedFish.id)) : null} type="button">{selectedFish ? (getLatestFishPhoto(state, selectedFish.id) ? (<><img alt={selectedFish.name} className="h-full w-full object-cover transition group-hover:scale-105 group-hover:opacity-80" src={getLatestFishPhoto(state, selectedFish.id) ?? undefined} /><div className="absolute inset-0 flex items-center justify-center opacity-0 transition group-hover:opacity-100"><span className="rounded-full border border-cyan-200/30 bg-slate-950/70 px-3 py-1.5 text-xs font-semibold text-cyan-100 backdrop-blur-sm">📸 Ver galería</span></div></>) : (<div className="flex flex-col items-center gap-2 text-cyan-200/40 group-hover:text-cyan-200/70 transition"><span className="text-[3.5rem]">{selectedFish.emoji}</span><span className="text-[0.65rem] font-semibold uppercase tracking-[0.2em]">Agregar foto</span></div>)) : (<div className="flex h-full items-center justify-center text-[4rem] opacity-20">🎣</div>)}<div className="pointer-events-none absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_3px,rgba(0,200,255,0.02)_3px,rgba(0,200,255,0.02)_4px)]" /></button>
            <div><div className="pixel-font text-sm tracking-[0.22em] text-cyan-200/45">{selectedFish ? `#${String(selectedFish.id).padStart(3, "0")}` : ""}</div><h2 className="mt-1 text-2xl font-black text-cyan-50">{selectedFish?.name ?? "Selecciona un pez"}</h2><p className="mt-1 text-sm italic text-cyan-200/52">{selectedFish?.sci ?? ""}</p></div>
            <div className="flex flex-wrap gap-2">{selectedFish ? <span className="rounded-full border border-cyan-300/20 bg-cyan-500/12 px-3 py-1 text-[0.7rem] font-bold uppercase tracking-[0.18em] text-cyan-100">{habitatLabels[selectedFish.habitat]}</span> : null}{selectedFish ? <span className="rounded-full border border-amber-300/20 bg-amber-500/10 px-3 py-1 text-[0.7rem] font-bold uppercase tracking-[0.18em] text-amber-100">{rarityLabels[selectedFish.rarity]}</span> : null}{selectedFish?.custom ? <span className="rounded-full border border-fuchsia-300/20 bg-fuchsia-500/12 px-3 py-1 text-[0.7rem] font-bold uppercase tracking-[0.18em] text-fuchsia-100">Custom</span> : null}</div>
            <div>{selectedFish ? <><StatRow label="Tamaño" value={selectedFish.size} /><StatRow label="Peso" value={selectedFish.weight} /><StatRow label="Temporada" value={selectedFish.season} /><StatRow label="Profundidad" value={selectedFish.depth} /></> : null}</div>
            <p className="text-sm leading-6 text-cyan-100/70">{selectedFish?.desc ?? "Selecciona una captura para inspeccionar su ficha, fotos y datos de pesca."}</p>
            <div className="flex flex-wrap gap-2">{selectedFish ? <button className="aquarium-button px-4 py-2 text-sm" onClick={() => setGalleryFishId(normalizeFishId(selectedFish.id))} type="button">📸 Fotos</button> : null}{selectedFish ? <button className="aquarium-button px-4 py-2 text-sm" onClick={() => openEdit(selectedFish)} type="button">✏️ Editar</button> : null}</div>
            {selectedCatch ? <div className="rounded-2xl border border-cyan-200/10 bg-slate-950/25 px-4 py-4 text-sm leading-7 text-cyan-100/72"><div className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-cyan-300" />{selectedCatch.date || "?"}</div><div className="mt-1 flex items-center gap-2"><MapPin className="h-4 w-4 text-cyan-300" />{selectedCatch.location || "?"}</div>{selectedCatch.notes ? <div className="mt-2">📝 {selectedCatch.notes}</div> : null}</div> : null}
          </aside>
        </section>
        <section className="border-x border-cyan-200/20 bg-slate-950/50 px-4 py-4 md:px-6"><div className="mb-2 text-[0.66rem] font-bold uppercase tracking-[0.26em] text-cyan-200/52">Progreso del pescador</div><div className="relative h-4 overflow-hidden rounded-full border border-cyan-200/18 bg-slate-950/60"><div className="h-full rounded-full bg-[linear-gradient(90deg,#0088cc,#00ddff,#66ffee)]" style={{ width: `${progressPercent}%` }} /><div className="absolute inset-0 flex items-center justify-center text-[0.62rem] font-bold tracking-[0.18em] text-white">{progressCaught} / {progressTotal} ({progressPercent}%)</div></div></section>
        <section className="border-x border-cyan-200/20 bg-slate-950/50 px-4 py-4 md:px-6"><div className="mb-2 text-[0.66rem] font-bold uppercase tracking-[0.26em] text-cyan-200/52">Últimas capturas</div><div className="aq-scroll max-h-24 overflow-y-auto">{state.catchLog.length ? [...state.catchLog].reverse().slice(0, 5).map((entry, index) => <div key={`${entry.id}_${index}`} className="border-b border-cyan-200/8 py-1.5 text-sm text-cyan-100/76">{entry.emoji} {entry.name}{entry.date ? ` — ${entry.date}` : ""}{entry.location ? ` @ ${entry.location}` : ""}</div>) : <p className="text-sm text-cyan-200/42">Sin capturas registradas todavía.</p>}</div></section>
        <section className="flex flex-wrap items-center gap-4 rounded-b-[1rem] border border-t-0 border-cyan-200/20 bg-[rgba(2,8,22,0.95)] px-4 py-3 md:px-6"><div className="text-sm text-cyan-200/72">🐟 <b className="text-cyan-50">{progressCaught}</b> capturados</div><div className="text-sm text-cyan-200/72">{state.habitat === "all" ? "🌍 Todos" : habitatLabels[state.habitat as FishHabitat]}</div><div className="ml-auto text-sm text-emerald-100/88">{statusText}</div></section>

        <section className="pt-10"><div className="flex items-center gap-4 py-4"><div className="h-px flex-1 bg-gradient-to-r from-transparent to-cyan-200/20" /><div className="text-center"><h2 className="display-title text-lg">Acuarios de la Comunidad</h2><p className="mt-1 text-[0.64rem] uppercase tracking-[0.32em] text-cyan-200/45">Colecciones públicas de otros pescadores</p></div><div className="h-px flex-1 bg-gradient-to-r from-cyan-200/20 to-transparent" /></div><div className="mt-4 flex flex-wrap gap-3"><label className="relative min-w-[220px] flex-1"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-300/60" /><input className="aquarium-input pl-10" onChange={(event) => setCommunitySearch(event.target.value)} placeholder="Buscar pescador..." value={communitySearch} /></label><select className="aquarium-select w-auto min-w-[190px]" onChange={(event) => setCommunityRegion(event.target.value)} value={communityRegion}><option value="">Todas las regiones</option>{peruRegions.map((region) => <option key={region.value} value={region.value}>{region.label}</option>)}</select><select className="aquarium-select w-auto min-w-[160px]" onChange={(event) => setCommunitySort(event.target.value as "catches" | "recent" | "alpha")} value={communitySort}><option value="catches">Más capturas</option><option value="recent">Más recientes</option><option value="alpha">Alfabético</option></select></div><div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{filteredCommunity.length ? filteredCommunity.map((user) => { const caughtCount = Object.keys(user.fishData?.caught ?? {}).length; const pct = Math.round((caughtCount / progressTotal) * 100) || 0; const caughtIds = Object.keys(user.fishData?.caught ?? {}); const preview = fishDatabase.filter((f) => caughtIds.includes(String(f.id))).slice(-6); const initials = `${(user.firstName?.[0] ?? user.username[0] ?? "?")}${user.lastName?.[0] ?? ""}`.toUpperCase(); return <button key={user.id} className="glass-card relative overflow-hidden rounded-[1rem] p-4 text-left transition hover:-translate-y-1 hover:border-cyan-200/35" onClick={() => { setViewerUserId(user.id); setViewerHabitat("all"); }} type="button"><div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-sky-700 to-cyan-500 font-black text-white">{initials}</div><h3 className="mt-3 text-sm font-bold text-cyan-50">{user.firstName} {user.lastName}</h3><p className="mt-1 text-xs text-cyan-200/46">@{user.username}{user.region ? ` · ${user.region}` : ""}</p><div className="mt-3 flex flex-wrap gap-3 text-xs text-cyan-100/75"><span>🐟 <b>{caughtCount}</b></span><span>📊 <b>{pct}%</b></span></div><div className="mt-3 flex gap-1 text-xl">{preview.map((fish) => <span key={normalizeFishId(fish.id)}>{fish.emoji}</span>)}</div><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-950/70"><div className="h-full rounded-full bg-[linear-gradient(90deg,#0088cc,#00ddff)]" style={{ width: `${pct}%` }} /></div></button>; }) : <div className="glass-card col-span-full rounded-[1rem] px-6 py-10 text-center text-sm leading-7 text-cyan-200/42">Aún no hay otros pescadores registrados.</div>}</div></section>

        <section className="pt-12"><div className="flex items-center gap-4 py-4"><div className="h-px flex-1 bg-gradient-to-r from-transparent to-cyan-200/20" /><div className="text-center"><h2 className="display-title text-lg">Tabla de Mareas — Perú</h2><p className="mt-1 text-[0.64rem] uppercase tracking-[0.32em] text-cyan-200/45">Capa de referencia para salidas y exploración</p></div><div className="h-px flex-1 bg-gradient-to-r from-cyan-200/20 to-transparent" /></div><div className="mt-4 flex flex-wrap gap-3"><button className={cn("aquarium-button", tideTab === "coast" ? "aquarium-button-primary" : "") } onClick={() => { setTideTab("coast"); setSelectedTide(null); }} type="button">🌊 Costa del Pacífico</button><button className={cn("aquarium-button", tideTab === "river" ? "aquarium-button-primary" : "") } onClick={() => { setTideTab("river"); setSelectedTide(null); }} type="button">🌿 Ríos y Lagos</button><label className="relative min-w-[220px] flex-1"><Compass className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-300/60" /><input className="aquarium-input pl-10" onChange={(event) => setTideSearch(event.target.value)} placeholder="Buscar puerto o río..." value={tideSearch} /></label></div><div className="mt-4 grid gap-4 lg:grid-cols-[1fr_320px]"><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{tideItems.map((location) => { const range = location.H ? `${(location.H.M2[0] + location.H.S2[0]).toFixed(2)} m` : (location.peak ?? "Variable"); return <button key={`${location.name}_${location.region}`} className="glass-card rounded-[1rem] p-4 text-left transition hover:-translate-y-1 hover:border-cyan-200/35" onClick={() => setSelectedTide(location)} type="button"><div className="text-lg font-bold text-cyan-50">{location.name}</div><div className="mt-1 text-xs uppercase tracking-[0.18em] text-cyan-200/46">{location.region}</div><div className="mt-4 flex items-end justify-between"><div><div className="text-xs uppercase tracking-[0.18em] text-cyan-200/42">Rango</div><div className="mt-1 text-2xl font-black text-cyan-50">{range}</div></div><div className="rounded-full border border-cyan-200/14 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-100">{tideTab === "coast" ? "Pacífico" : "Interior"}</div></div></button>; })}</div><div>{selectedTide ? <TideSummary location={selectedTide} /> : <div className="glass-card rounded-[1rem] px-6 py-8 text-sm leading-7 text-cyan-200/52">Selecciona una ubicación para ver su referencia mareal, amplitudes y una lectura rápida de salida.</div>}</div></div></section>
        {addOpen ? <ModalFrame onClose={() => setAddOpen(false)} title="➕ Agregar Pez Capturado" width="max-w-2xl"><div className="space-y-4"><div><div className="section-kicker">Buscar pez conocido</div><div className="relative mt-2"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-300/60" /><input className="aquarium-input pl-10" onChange={(event) => setAddForm((current) => ({ ...current, search: event.target.value }))} placeholder="Ej: corvina, trucha, paiche..." value={addForm.search} /></div><div className="aq-scroll mt-3 max-h-48 overflow-y-auto rounded-2xl border border-cyan-200/10 bg-slate-950/25 p-2">{filteredFishMatches.map((fish) => <button key={normalizeFishId(fish.id)} className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm transition", addForm.knownFishId === normalizeFishId(fish.id) ? "bg-emerald-500/15 text-emerald-100" : "hover:bg-cyan-500/10 text-cyan-100/82")} onClick={() => setAddForm((current) => ({ ...current, ...createAddForm(fish), search: current.search }))} type="button"><span className="text-xl">{fish.emoji}</span><span><b>{fish.name}</b><span className="ml-2 text-cyan-200/42">{fish.sci}</span></span></button>)}</div></div><div className="grid gap-4 md:grid-cols-2"><label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>NOMBRE COMÚN</span><input className="aquarium-input" onChange={(event) => setAddForm((current) => ({ ...current, name: event.target.value, knownFishId: current.knownFishId }))} value={addForm.name} /></label><label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>EMOJI</span><input className="aquarium-input" onChange={(event) => setAddForm((current) => ({ ...current, emoji: event.target.value }))} value={addForm.emoji} /></label><label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>NOMBRE CIENTÍFICO</span><input className="aquarium-input" onChange={(event) => setAddForm((current) => ({ ...current, sci: event.target.value }))} value={addForm.sci} /></label><label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>HÁBITAT</span><select className="aquarium-select" onChange={(event) => setAddForm((current) => ({ ...current, habitat: event.target.value as FishHabitat, knownFishId: "" }))} value={addForm.habitat}><option value="coast">Costa</option><option value="andes">Andes</option><option value="amazon">Amazonía</option></select></label><label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>RAREZA</span><select className="aquarium-select" onChange={(event) => setAddForm((current) => ({ ...current, rarity: event.target.value as Rarity, knownFishId: "" }))} value={addForm.rarity}><option value="common">Común</option><option value="uncommon">Poco común</option><option value="rare">Raro</option><option value="legendary">Legendario</option></select></label><label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>FECHA</span><input className="aquarium-input" onChange={(event) => setAddForm((current) => ({ ...current, date: event.target.value }))} type="date" value={addForm.date} /></label><label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>TAMAÑO</span><input className="aquarium-input" onChange={(event) => setAddForm((current) => ({ ...current, size: event.target.value, knownFishId: "" }))} value={addForm.size} /></label><label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>PESO</span><input className="aquarium-input" onChange={(event) => setAddForm((current) => ({ ...current, weight: event.target.value, knownFishId: "" }))} value={addForm.weight} /></label><label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>TEMPORADA</span><input className="aquarium-input" onChange={(event) => setAddForm((current) => ({ ...current, season: event.target.value, knownFishId: "" }))} value={addForm.season} /></label><label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>PROFUNDIDAD</span><input className="aquarium-input" onChange={(event) => setAddForm((current) => ({ ...current, depth: event.target.value, knownFishId: "" }))} value={addForm.depth} /></label><label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58 md:col-span-2"><span>LUGAR</span><input className="aquarium-input" onChange={(event) => setAddForm((current) => ({ ...current, location: event.target.value }))} placeholder="Ej: Playa Asia, Lima" value={addForm.location} /></label><label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58 md:col-span-2"><span>DESCRIPCIÓN</span><textarea className="aquarium-textarea min-h-24" onChange={(event) => setAddForm((current) => ({ ...current, desc: event.target.value, knownFishId: "" }))} value={addForm.desc} /></label><label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58 md:col-span-2"><span>NOTAS</span><input className="aquarium-input" onChange={(event) => setAddForm((current) => ({ ...current, notes: event.target.value }))} placeholder="Opcional..." value={addForm.notes} /></label></div><div className="flex items-center justify-end gap-2"><button className="aquarium-button px-4 py-2 text-sm" onClick={() => setAddOpen(false)} type="button">Cancelar</button><label className="aquarium-button aquarium-button-primary cursor-pointer px-4 py-2 text-sm"><input className="hidden" onChange={(event) => saveNewCatch(event.target.files?.[0] ?? null)} type="file" />Guardar con foto</label><button className="aquarium-button aquarium-button-primary px-4 py-2 text-sm" onClick={() => saveNewCatch()} type="button">Guardar captura</button></div></div></ModalFrame> : null}
        {editFishId ? <ModalFrame onClose={() => setEditFishId("")} title="✏️ Editar Entrada" width="max-w-2xl"><div className="space-y-4"><div className="grid gap-4 md:grid-cols-2"><label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>NOMBRE</span><input className="aquarium-input" onChange={(event) => setAddForm((current) => ({ ...current, name: event.target.value }))} value={addForm.name} /></label><label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>EMOJI</span><input className="aquarium-input" onChange={(event) => setAddForm((current) => ({ ...current, emoji: event.target.value }))} value={addForm.emoji} /></label><label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>LUGAR</span><input className="aquarium-input" onChange={(event) => setAddForm((current) => ({ ...current, location: event.target.value }))} value={addForm.location} /></label><label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>FECHA</span><input className="aquarium-input" onChange={(event) => setAddForm((current) => ({ ...current, date: event.target.value }))} type="date" value={addForm.date} /></label><label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58 md:col-span-2"><span>NOTAS</span><input className="aquarium-input" onChange={(event) => setAddForm((current) => ({ ...current, notes: event.target.value }))} value={addForm.notes} /></label>{state.customFish.some((fish) => normalizeFishId(fish.id) === editFishId) ? <><label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58 md:col-span-2"><span>NOMBRE CIENTÍFICO</span><input className="aquarium-input" onChange={(event) => setAddForm((current) => ({ ...current, sci: event.target.value }))} value={addForm.sci} /></label><label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>HÁBITAT</span><select className="aquarium-select" onChange={(event) => setAddForm((current) => ({ ...current, habitat: event.target.value as FishHabitat }))} value={addForm.habitat}><option value="coast">Costa</option><option value="andes">Andes</option><option value="amazon">Amazonía</option></select></label><label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>RAREZA</span><select className="aquarium-select" onChange={(event) => setAddForm((current) => ({ ...current, rarity: event.target.value as Rarity }))} value={addForm.rarity}><option value="common">Común</option><option value="uncommon">Poco común</option><option value="rare">Raro</option><option value="legendary">Legendario</option></select></label></> : null}</div><div className="flex items-center justify-between gap-2"><button className="aquarium-button aquarium-button-danger px-4 py-2 text-sm" onClick={deleteCatch} type="button"><Trash2 className="mr-2 inline h-4 w-4" />Eliminar</button><div className="flex gap-2"><button className="aquarium-button px-4 py-2 text-sm" onClick={() => setEditFishId("")} type="button">Cancelar</button><button className="aquarium-button aquarium-button-primary px-4 py-2 text-sm" onClick={saveEdit} type="button">Guardar</button></div></div></div></ModalFrame> : null}
        {historyOpen ? <ModalFrame onClose={() => setHistoryOpen(false)} title="📋 Historial de Capturas" width="max-w-lg"><div className="space-y-2">{state.catchLog.length ? [...state.catchLog].reverse().map((entry, index) => <div key={`${entry.id}_${index}`} className="rounded-xl border border-cyan-200/10 bg-slate-950/30 px-4 py-3 text-sm text-cyan-100/82">{entry.emoji} <b>{entry.name}</b>{entry.date ? <span className="text-cyan-200/45"> · {entry.date}</span> : null}{entry.location ? <span className="text-cyan-200/45"> · {entry.location}</span> : null}</div>) : <p className="text-sm text-cyan-200/42">Sin capturas registradas.</p>}</div></ModalFrame> : null}
        {galleryFishId ? <ModalFrame onClose={() => setGalleryFishId("")} title="📸 Galería de Fotos" width="max-w-xl"><div className="space-y-4">{(state.photos[galleryFishId] ?? []).length ? <div className="grid gap-3 sm:grid-cols-2">{(state.photos[galleryFishId] ?? []).map((photo, index) => <div key={`${galleryFishId}_${index}`} className="overflow-hidden rounded-2xl border border-cyan-200/10 bg-slate-950/30"><img alt={`Foto ${index + 1}`} className="h-40 w-full object-cover" src={photo} /><div className="flex items-center justify-between px-3 py-2"><span className="text-xs text-cyan-200/46">Foto {index + 1}</span><button className="rounded-lg border border-rose-300/20 bg-rose-500/10 px-3 py-1 text-xs font-semibold text-rose-100" onClick={() => removeGalleryPhoto(index)} type="button">Eliminar</button></div></div>)}</div> : <p className="text-sm text-cyan-200/42">Todavía no hay fotos para esta captura.</p>}<label className="aquarium-button aquarium-button-primary inline-flex cursor-pointer items-center gap-2 px-4 py-2 text-sm"><ImagePlus className="h-4 w-4" />Agregar foto<input className="hidden" onChange={(event) => event.target.files?.[0] ? addGalleryPhoto(event.target.files[0]) : null} type="file" /></label></div></ModalFrame> : null}
        {viewerUser && viewerState ? <ModalFrame onClose={() => setViewerUserId("")} title={`🐠 Acuario de @${viewerUser.username}`} width="max-w-4xl"><div className="space-y-4"><div className="grid gap-3 sm:grid-cols-4">{[{ label: "Capturas", value: Object.keys(viewerState.caught).length }, { label: "Completado", value: `${Math.round((Object.keys(viewerState.caught).length / progressTotal) * 100) || 0}%` }, { label: "Legendarios", value: getCaughtFish(viewerState).filter((fish) => fish.rarity === "legendary").length }, { label: "Región", value: viewerUser.region || "—" }].map((item) => <div key={item.label} className="rounded-2xl border border-cyan-200/10 bg-slate-950/28 px-4 py-4"><div className="text-xs uppercase tracking-[0.18em] text-cyan-200/45">{item.label}</div><div className="mt-2 text-2xl font-black text-cyan-50">{item.value}</div></div>)}</div><div className="flex flex-wrap gap-2">{habitatTabs.map((tab) => <button key={tab.value} className={cn("aquarium-button px-4 py-2 text-sm", viewerHabitat === tab.value ? "aquarium-button-primary" : "") } onClick={() => setViewerHabitat(tab.value)} type="button">{tab.label}</button>)}</div><div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-5">{getCaughtFish(viewerState).filter((fish) => viewerHabitat === "all" || fish.habitat === viewerHabitat).map((fish) => { const catchInfo = viewerState.caught[normalizeFishId(fish.id)]; return <div key={normalizeFishId(fish.id)} className="rounded-xl border border-cyan-200/10 bg-slate-950/30 p-3 text-center"><div className="text-2xl">{fish.emoji}</div><div className="mt-2 text-[0.72rem] font-semibold leading-4 text-cyan-50">{fish.name}</div><div className="mt-2 text-[0.62rem] text-cyan-200/42">{catchInfo?.date || ""}</div>{catchInfo?.location ? <div className="text-[0.62rem] text-cyan-200/42">📍 {catchInfo.location}</div> : null}</div>; })}</div></div></ModalFrame> : null}
        {profileOpen ? <ModalFrame onClose={() => setProfileOpen(false)} title="👤 Mi Perfil" width="max-w-lg"><div className="space-y-5"><div className="flex flex-col items-center gap-3 border-b border-cyan-200/10 pb-5">{profile.avatar ? <img alt="Avatar" className="h-24 w-24 rounded-full border-4 border-cyan-300/35 object-cover" src={profile.avatar} /> : <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-cyan-300/35 bg-gradient-to-br from-sky-700 to-cyan-500 text-3xl font-black text-white">{profileInitial}</div>}<div className="text-center"><div className="text-lg font-bold text-cyan-50">{profileName}</div><div className="text-sm text-cyan-200/46">@{session.username}</div></div><label className="aquarium-button inline-flex cursor-pointer items-center gap-2 px-4 py-2 text-sm"><Camera className="h-4 w-4" />Cambiar foto<input className="hidden" onChange={(event) => event.target.files?.[0] ? handleAvatarUpload(event.target.files[0]) : null} type="file" /></label>{profile.avatar ? <button className="aquarium-button aquarium-button-danger px-4 py-2 text-sm" onClick={() => { const next = {}; setProfile(next); void saveFishDexProfile(session.id, next); }} type="button">Quitar foto</button> : null}</div><div className="space-y-4"><div className="section-kicker">Pregunta de seguridad</div><Banner message={profileMessage} /><label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>NUEVA PREGUNTA</span><select className="aquarium-select" onChange={(event) => setProfileForm((current) => ({ ...current, question: event.target.value }))} value={profileForm.question}><option value="">— Elige una pregunta —</option>{[...new Set(securityQuestions)].map((question) => <option key={question} value={question}>{question}</option>)}</select></label><label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>NUEVA RESPUESTA</span><input className="aquarium-input" onChange={(event) => setProfileForm((current) => ({ ...current, answer: event.target.value }))} value={profileForm.answer} /></label><label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>CONTRASEÑA ACTUAL</span><input className="aquarium-input" onChange={(event) => setProfileForm((current) => ({ ...current, currentPassword: event.target.value }))} type="password" value={profileForm.currentPassword} /></label><div className="flex justify-end"><button className="aquarium-button aquarium-button-primary px-4 py-2 text-sm" onClick={saveProfileSecurity} type="button">Guardar cambios</button></div></div></div></ModalFrame> : null}
        {identifyOpen ? <ModalFrame onClose={closeIdentify} title="🔬 Identificador de Peces con IA" width="max-w-xl"><div className="space-y-4">{!identifyPreview ? (<div className="space-y-4"><p className="text-sm leading-7 text-cyan-100/74">Sube una foto de un pez y la IA lo identificará comparando con la base de datos de especies peruanas.</p><label className="flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-cyan-200/25 bg-slate-950/25 px-6 py-10 text-center transition hover:border-cyan-200/50 hover:bg-cyan-950/20"><Sparkles className="h-8 w-8 text-cyan-300/60" /><span className="text-sm font-semibold text-cyan-100">Subir foto del pez</span><span className="text-xs text-cyan-200/45">JPG, PNG o WebP</span><input className="hidden" accept="image/jpeg,image/png,image/webp" type="file" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleIdentifyFile(f); }} /></label><div className="flex justify-end"><button className="aquarium-button px-4 py-2 text-sm" onClick={closeIdentify} type="button">Cerrar</button></div></div>) : (<div className="space-y-4"><div className="overflow-hidden rounded-2xl border border-cyan-200/18 bg-slate-950/40"><img alt="Pez a identificar" className="max-h-64 w-full object-contain" src={identifyPreview} /></div>{identifyLoading ? (<div className="flex flex-col items-center gap-3 rounded-2xl border border-cyan-200/10 bg-slate-950/25 py-8"><div className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-300/25 border-t-cyan-300" /><p className="text-sm text-cyan-100/70">Analizando imagen con IA...</p></div>) : identifyError ? (<><div className="rounded-2xl border border-rose-300/25 bg-rose-500/10 px-4 py-4 text-sm text-rose-100">{identifyError}</div><div className="flex justify-end gap-2"><label className="aquarium-button cursor-pointer px-4 py-2 text-sm">Nueva foto<input className="hidden" accept="image/jpeg,image/png,image/webp" type="file" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleIdentifyFile(f); }} /></label><button className="aquarium-button aquarium-button-primary px-4 py-2 text-sm" onClick={() => void runIdentify()} type="button">Reintentar</button></div></>) : identifyResult ? (identifyResult.name ? (<><div className="rounded-2xl border border-cyan-200/15 bg-slate-950/30 px-4 py-4 space-y-3"><div className="flex items-start justify-between gap-3"><div><h4 className="text-lg font-bold text-cyan-50">{identifyResult.name}</h4>{identifyResult.sci ? <p className="mt-0.5 text-sm italic text-cyan-200/52">{identifyResult.sci}</p> : null}</div><span className={cn("shrink-0 rounded-full border px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.18em]", identifyResult.confidence === "high" ? "border-emerald-300/30 bg-emerald-500/12 text-emerald-100" : identifyResult.confidence === "medium" ? "border-amber-300/25 bg-amber-500/10 text-amber-100" : "border-rose-300/22 bg-rose-500/10 text-rose-100")}>{identifyResult.confidence === "high" ? "Alta confianza" : identifyResult.confidence === "medium" ? "Confianza media" : "Baja confianza"}</span></div>{identifyResult.desc ? <p className="text-sm leading-6 text-cyan-100/70">{identifyResult.desc}</p> : null}{identifyResult.notes ? <p className="text-xs text-cyan-200/45">{identifyResult.notes}</p> : null}{identifyResult.matchedName ? <div className="rounded-xl border border-emerald-300/20 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-100">✓ Encontrado en la base de datos peruana</div> : <div className="rounded-xl border border-amber-300/18 bg-amber-500/10 px-3 py-2 text-xs text-amber-100/80">No está en la base de datos. Se agregará como pez personalizado.</div>}</div><div className="flex flex-wrap justify-end gap-2"><label className="aquarium-button cursor-pointer px-4 py-2 text-sm">Nueva foto<input className="hidden" accept="image/jpeg,image/png,image/webp" type="file" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleIdentifyFile(f); }} /></label><button className="aquarium-button aquarium-button-primary px-4 py-2 text-sm" onClick={() => { const matchedFish = identifyResult.matchedId != null ? fishDatabase.find((f) => String(f.id) === String(identifyResult.matchedId)) : undefined; closeIdentify(); if (matchedFish) { openAdd(matchedFish); } else { openAdd(); setAddForm((prev) => ({ ...prev, name: identifyResult.name ?? "", sci: identifyResult.sci ?? "", habitat: (identifyResult.habitat as FishHabitat | null) ?? "coast", desc: identifyResult.desc ?? "" })); } }} type="button">➕ Agregar al acuario</button></div></>) : (<><div className="rounded-2xl border border-amber-300/20 bg-amber-500/10 px-4 py-4 text-sm text-amber-100">No se detectó un pez reconocible en la imagen. Intenta con otra foto con mejor iluminación.</div><div className="flex justify-end"><label className="aquarium-button cursor-pointer px-4 py-2 text-sm">Nueva foto<input className="hidden" accept="image/jpeg,image/png,image/webp" type="file" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleIdentifyFile(f); }} /></label></div></>)) : (<div className="flex justify-end gap-2"><label className="aquarium-button cursor-pointer px-4 py-2 text-sm">Cambiar foto<input className="hidden" accept="image/jpeg,image/png,image/webp" type="file" onChange={(e) => { const f = e.target.files?.[0]; if (f) handleIdentifyFile(f); }} /></label><button className="aquarium-button aquarium-button-primary inline-flex items-center gap-2 px-4 py-2 text-sm" onClick={() => void runIdentify()} type="button"><Sparkles className="h-4 w-4" />Identificar</button></div>)}</div>)}</div></ModalFrame> : null}
      </div>
      {adminOpen ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-950/82 px-4 py-6 backdrop-blur-sm overflow-y-auto">
          <div className="glass-card relative w-full max-w-5xl overflow-hidden rounded-[1rem] my-auto">
            <div className="flex items-center justify-between border-b border-cyan-200/10 bg-amber-500/10 px-5 py-4">
              <div className="flex items-center gap-3">
                <Users className="h-5 w-5 text-amber-300" />
                <h3 className="text-sm font-bold uppercase tracking-[0.22em] text-amber-100">Panel Admin — Usuarios Registrados</h3>
              </div>
              <button className="aquarium-button px-3 py-1.5 text-xs" onClick={() => { setAdminOpen(false); setAdminSearch(""); }} type="button">Cerrar</button>
            </div>
            <div className="px-5 py-5 space-y-4">
              <div className="grid grid-cols-3 gap-3">
                {[{ label: "Total usuarios", value: authDb?.users.length ?? 0 }, { label: "Capturas totales", value: adminTotalCatches }, { label: "Admins", value: adminAdminCount }].map((item) => (
                  <div key={item.label} className="rounded-2xl border border-cyan-200/10 bg-cyan-950/30 px-4 py-3 text-center">
                    <div className="text-2xl font-black text-cyan-100">{item.value}</div>
                    <div className="mt-1 text-[0.62rem] uppercase tracking-[0.22em] text-cyan-200/45">{item.label}</div>
                  </div>
                ))}
              </div>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-cyan-300/60" />
                <input className="aquarium-input pl-10" onChange={(e) => setAdminSearch(e.target.value)} placeholder="Buscar por nombre, usuario o correo..." value={adminSearch} />
              </div>
              <div className="space-y-2 max-h-[60vh] overflow-y-auto aq-scroll pr-1">
                {adminUsers.length === 0 ? (
                  <p className="py-8 text-center text-sm text-cyan-200/42">No se encontraron usuarios.</p>
                ) : adminUsers.map((user) => {
                  const catchCount = Object.keys(user.fishData?.caught ?? {}).length;
                  const joined = new Date(user.createdAt).toLocaleDateString("es-PE", { day: "2-digit", month: "short", year: "numeric" });
                  const initials = `${(user.firstName?.[0] ?? user.username[0] ?? "?")}${user.lastName?.[0] ?? ""}`.toUpperCase();
                  return (
                    <article key={user.id} className="flex items-center gap-4 rounded-2xl border border-cyan-200/10 bg-cyan-950/25 px-4 py-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-sky-700 to-cyan-500 font-black text-white text-sm">{initials}</div>
                      <div className="min-w-0 flex-1 grid grid-cols-[1fr_1fr_auto] gap-x-4 gap-y-0.5 items-center">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-cyan-50 truncate">{user.firstName} {user.lastName}</span>
                            <span className={cn("shrink-0 rounded-full border px-2 py-0.5 text-[0.6rem] font-bold uppercase tracking-[0.16em]", user.role === "admin" ? "border-amber-300/30 bg-amber-500/12 text-amber-100" : "border-sky-300/20 bg-sky-500/10 text-sky-100")}>{user.role}</span>
                          </div>
                          <div className="text-xs text-cyan-200/48">@{user.username}</div>
                        </div>
                        <div className="text-xs text-cyan-200/55 space-y-0.5">
                          {user.email ? <div>✉ {user.email}</div> : null}
                          {user.region ? <div>📍 {user.region}</div> : null}
                          <div>🗓 Desde {joined}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-black text-cyan-50">{catchCount}</div>
                          <div className="text-[0.62rem] uppercase tracking-[0.18em] text-cyan-200/42">peces</div>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <button className="rounded-lg border border-cyan-200/15 bg-slate-900/40 p-2 text-cyan-100 transition hover:border-cyan-200/35" onClick={() => setAdminEditUser({ id: user.id, firstName: user.firstName, lastName: user.lastName, username: user.username, email: user.email ?? "", region: user.region ?? "", role: user.role, password: "" })} title="Editar usuario" type="button"><Pencil className="h-4 w-4" /></button>
                        <button className="rounded-lg border border-amber-300/20 bg-amber-500/10 p-2 text-amber-100 transition hover:border-amber-300/40" onClick={() => handleAdminResetFish(user.id)} title="Reiniciar datos de pesca" type="button"><Waves className="h-4 w-4" /></button>
                        {user.id !== "admin" ? <button className="rounded-lg border border-rose-300/20 bg-rose-500/10 p-2 text-rose-100 transition hover:border-rose-300/40" onClick={() => handleAdminDeleteUser(user.id)} title="Eliminar usuario" type="button"><Trash2 className="h-4 w-4" /></button> : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : null}
      {adminEditUser ? (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/78 px-4 backdrop-blur-sm">
          <div className="glass-card relative w-full max-w-lg overflow-hidden rounded-[1.1rem]">
            <div className="flex items-center justify-between border-b border-cyan-200/10 bg-cyan-500/10 px-5 py-4">
              <h3 className="text-sm font-bold uppercase tracking-[0.22em] text-cyan-100">✏️ Editar Usuario</h3>
              <button className="aquarium-button px-3 py-1.5 text-xs" onClick={() => setAdminEditUser(null)} type="button">Cerrar</button>
            </div>
            <div className="grid gap-4 px-5 py-5">
              <div className="grid grid-cols-2 gap-3">
                <input className="aquarium-input" onChange={(e) => setAdminEditUser((cur) => cur ? { ...cur, firstName: e.target.value } : cur)} placeholder="Nombre" value={adminEditUser.firstName} />
                <input className="aquarium-input" onChange={(e) => setAdminEditUser((cur) => cur ? { ...cur, lastName: e.target.value } : cur)} placeholder="Apellido" value={adminEditUser.lastName} />
              </div>
              <input className="aquarium-input" onChange={(e) => setAdminEditUser((cur) => cur ? { ...cur, username: e.target.value } : cur)} placeholder="Usuario" value={adminEditUser.username} />
              <input className="aquarium-input" onChange={(e) => setAdminEditUser((cur) => cur ? { ...cur, email: e.target.value } : cur)} placeholder="Correo electrónico" type="email" value={adminEditUser.email} />
              <div className="grid grid-cols-[1fr_160px] gap-3">
                <select className="aquarium-select" onChange={(e) => setAdminEditUser((cur) => cur ? { ...cur, region: e.target.value } : cur)} value={adminEditUser.region}><option value="">Sin región</option>{peruRegions.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}</select>
                <select className="aquarium-select" onChange={(e) => setAdminEditUser((cur) => cur ? { ...cur, role: e.target.value as UserRole } : cur)} value={adminEditUser.role}><option value="user">Usuario</option><option value="admin">Admin</option></select>
              </div>
              <input className="aquarium-input" onChange={(e) => setAdminEditUser((cur) => cur ? { ...cur, password: e.target.value } : cur)} placeholder="Nueva contraseña (dejar vacío para no cambiar)" type="password" value={adminEditUser.password} />
              <div className="flex justify-end gap-2">
                <button className="aquarium-button px-4 py-2 text-sm" onClick={() => setAdminEditUser(null)} type="button">Cancelar</button>
                <button className="aquarium-button aquarium-button-primary px-4 py-2 text-sm" onClick={handleAdminSaveEdit} type="button">Guardar cambios</button>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}

