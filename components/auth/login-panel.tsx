"use client";

import { FormEvent, type ReactNode, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { KeyRound, LockKeyhole, Pencil, Shield, Trash2, UserRound, Waves } from "lucide-react";
import { peruRegions, securityQuestions } from "@/data/fishdex-db";
import {
  authenticateUser,
  beginPasswordReset,
  buildSession,
  clearFishDexSession,
  createAccessCode,
  deleteAuthUser,
  getFishDexSession,
  getRememberedUsername,
  readAuthDb,
  registerUser,
  removeAccessCode,
  resetPassword,
  saveFishDexSession,
  type FishDexAuthDB,
  type UserRole,
  updateAuthUser,
  verifySecurityAnswer,
} from "@/lib/fishdex-auth";
import { clearFishDexUserData, createEmptyFishDexState, saveFishDexState } from "@/lib/fishdex-collection";
import { cn } from "@/lib/utils";

type TabKey = "login" | "register" | "forgot" | "admin";
type Tone = "error" | "success";
type Message = { tone: Tone; text: string } | null;
type RegisterForm = {
  firstName: string; lastName: string; username: string; email: string;
  region: string; password: string; securityQuestion: string;
  securityAnswer: string; accessCode: string;
};
type EditForm = {
  id: string; firstName: string; lastName: string; username: string;
  email: string; region: string; role: UserRole; password: string;
};

const initialRegister: RegisterForm = {
  firstName: "", lastName: "", username: "", email: "",
  region: "", password: "", securityQuestion: "", securityAnswer: "", accessCode: "",
};

function Banner({ message }: { message: Message }) {
  if (!message) return null;
  return (
    <div className={cn("rounded-xl border px-4 py-3 text-sm font-semibold",
      message.tone === "success"
        ? "border-emerald-300/30 bg-emerald-500/12 text-emerald-100"
        : "border-rose-300/25 bg-rose-500/10 text-rose-100"
    )}>{message.text}</div>
  );
}

function inputWrap(icon: ReactNode, input: ReactNode) {
  return (
    <span className="flex items-center gap-3 rounded-2xl border border-cyan-200/10 bg-slate-950/30 px-4 py-3">
      {icon}{input}
    </span>
  );
}

export function LoginPanel() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState<TabKey>("login");
  const [showAdminTab, setShowAdminTab] = useState(false);
  const [db, setDb] = useState<FishDexAuthDB | null>(null);
  const [loginMsg, setLoginMsg] = useState<Message>(null);
  const [registerMsg, setRegisterMsg] = useState<Message>(null);
  const [forgotMsg, setForgotMsg] = useState<Message>(null);
  const [adminMsg, setAdminMsg] = useState<Message>(null);
  const [loading, setLoading] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [registerForm, setRegisterForm] = useState<RegisterForm>(initialRegister);
  const [forgotUsername, setForgotUsername] = useState("");
  const [forgotQuestion, setForgotQuestion] = useState("");
  const [forgotUserId, setForgotUserId] = useState("");
  const [forgotAnswer, setForgotAnswer] = useState("");
  const [forgotPass, setForgotPass] = useState("");
  const [forgotConfirm, setForgotConfirm] = useState("");
  const [forgotStep, setForgotStep] = useState(1);
  const [newCode, setNewCode] = useState("");
  const [userSearch, setUserSearch] = useState("");
  const [editingUser, setEditingUser] = useState<EditForm | null>(null);

  const refreshDb = async () => { const d = await readAuthDb(); setDb(d); };

  const flash = (panel: "login" | "register" | "forgot" | "admin", tone: Tone, text: string) => {
    const next = { tone, text } as const;
    const setters = { login: setLoginMsg, register: setRegisterMsg, forgot: setForgotMsg, admin: setAdminMsg };
    setters[panel](next);
    window.setTimeout(() => setters[panel](null), 4200);
  };

  const switchTab = (tab: TabKey) => {
    setActiveTab(tab);
    setLoginMsg(null); setRegisterMsg(null); setForgotMsg(null); setAdminMsg(null);
    if (tab !== "forgot") {
      setForgotStep(1); setForgotUsername(""); setForgotQuestion("");
      setForgotUserId(""); setForgotAnswer(""); setForgotPass(""); setForgotConfirm("");
    }
  };

  useEffect(() => {
    const session = getFishDexSession();
    const wantsAdmin = searchParams.get("admin") === "1";
    if (session?.role === "admin") {
      setShowAdminTab(true);
      if (wantsAdmin) { setActiveTab("admin"); refreshDb(); return; }
    }
    if (session) { router.replace("/fishdex"); return; }
    setUsername(getRememberedUsername());
  }, [router, searchParams]);

  const users = useMemo(() => {
    const query = userSearch.trim().toLowerCase();
    const source = db?.users ?? [];
    if (!query) return source;
    return source.filter((u) => `${u.firstName} ${u.lastName} ${u.username}`.toLowerCase().includes(query));
  }, [db, userSearch]);

  const totalCatches = db?.users.reduce((sum, u) => sum + Object.keys(u.fishData?.caught ?? {}).length, 0) ?? 0;

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!username.trim() || !password.trim()) { flash("login", "error", "Completa todos los campos."); return; }
    setLoading(true);
    const user = await authenticateUser(username, password);
    setLoading(false);
    if (!user) { flash("login", "error", "Usuario o contraseña incorrectos."); return; }
    if (user.role === "admin") setShowAdminTab(true);
    saveFishDexSession(buildSession(user), remember);
    flash("login", "success", `¡Bienvenido ${user.firstName}! Cargando acuario...`);
    window.setTimeout(() => router.push("/fishdex"), 550);
  }

  async function handleRegister(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    const result = await registerUser(registerForm);
    setLoading(false);
    if (!result.ok) { flash("register", "error", result.message); return; }
    setRegisterForm(initialRegister);
    if (result.user) setUsername(result.user.username);
    flash("register", "success", result.message);
    window.setTimeout(() => switchTab("login"), 900);
  }

  async function handleForgotStepOne() {
    setLoading(true);
    const result = await beginPasswordReset(forgotUsername);
    setLoading(false);
    if (!result.ok) { flash("forgot", "error", result.message); return; }
    setForgotUserId(result.userId);
    setForgotQuestion(result.question);
    setForgotStep(2);
  }

  async function handleForgotStepTwo() {
    if (!forgotAnswer.trim()) { flash("forgot", "error", "Escribe tu respuesta."); return; }
    setLoading(true);
    const ok = await verifySecurityAnswer(forgotUserId, forgotAnswer);
    setLoading(false);
    if (!ok) { flash("forgot", "error", "Respuesta incorrecta. Inténtalo de nuevo."); return; }
    setForgotStep(3);
  }

  async function handleForgotStepThree() {
    if (!forgotPass || forgotPass.length < 4) { flash("forgot", "error", "La contraseña debe tener al menos 4 caracteres."); return; }
    if (forgotPass !== forgotConfirm) { flash("forgot", "error", "Las contraseñas no coinciden."); return; }
    setLoading(true);
    const result = await resetPassword(forgotUserId, forgotPass);
    setLoading(false);
    if (!result.ok) { flash("forgot", "error", result.message); return; }
    setUsername(result.username);
    flash("forgot", "success", result.message);
    window.setTimeout(() => { switchTab("login"); flash("login", "success", "Contraseña cambiada. Ya puedes iniciar sesión."); }, 900);
  }

  async function handleCreateCode() {
    setLoading(true);
    const result = await createAccessCode(newCode);
    setLoading(false);
    if (!result.ok) { flash("admin", "error", result.message); return; }
    setNewCode("");
    await refreshDb();
    flash("admin", "success", result.message);
  }

  async function handleResetUserFish(userId: string) {
    await clearFishDexUserData(userId);
    await saveFishDexState(userId, createEmptyFishDexState());
    await refreshDb();
    flash("admin", "success", "Datos de pesca reiniciados.");
  }

  async function handleDeleteUser(userId: string) {
    await clearFishDexUserData(userId);
    await deleteAuthUser(userId);
    await refreshDb();
    flash("admin", "success", "Usuario eliminado.");
  }

  async function saveEditedUser() {
    if (!editingUser) return;
    setLoading(true);
    const result = await updateAuthUser(editingUser.id, editingUser);
    setLoading(false);
    if (!result.ok) { flash("admin", "error", result.message); return; }
    setEditingUser(null);
    await refreshDb();
    flash("admin", "success", result.message);
  }

  const cardTabs = ["login", "register", ...(showAdminTab ? ["admin"] : [])] as Array<Exclude<TabKey, "forgot">>;

  return (
    <div className="relative z-10 mx-auto w-full max-w-[430px]">
      <div className="glass-card relative overflow-hidden rounded-[1.25rem]">
        <div className="relative border-b border-cyan-200/10 bg-gradient-to-b from-cyan-500/12 to-transparent px-6 pb-5 pt-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-cyan-200/15 bg-cyan-200/5 text-[2rem] shadow-[0_0_30px_rgba(0,120,220,0.2)]">🐠</div>
          <h1 className="display-title mt-4 text-[1.65rem]">FishDex Peru</h1>
          <p className="mt-2 text-[0.68rem] uppercase tracking-[0.38em] text-cyan-200/58">Diario del Pescador</p>
        </div>
        <div className="flex border-b border-cyan-200/10 text-sm font-semibold text-cyan-200/55">
          {cardTabs.map((tab) => (
            <button key={tab}
              className={cn("flex-1 border-b-2 px-3 py-3 transition-colors", activeTab === tab ? "border-sky-400 text-cyan-100" : "border-transparent hover:text-cyan-50")}
              onClick={() => { switchTab(tab); if (tab === "admin") refreshDb(); }} type="button">
              {tab === "login" ? "Iniciar Sesión" : tab === "register" ? "Registrarse" : "Admin"}
              {tab === "admin" ? <span className="ml-2 rounded-full border border-amber-300/25 bg-amber-400/10 px-2 py-0.5 text-[0.65rem] text-amber-200">⚙</span> : null}
            </button>
          ))}
        </div>
        <div className="px-6 py-6">
          {activeTab === "login" ? (
            <form className="space-y-4" onSubmit={handleLogin}>
              <Banner message={loginMsg} />
              <label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58">
                <span>USUARIO</span>
                {inputWrap(<UserRound className="h-4 w-4 text-cyan-300" />, <input autoComplete="username" className="w-full border-0 bg-transparent p-0 text-sm text-cyan-50 outline-none placeholder:text-cyan-200/35" onChange={(e) => setUsername(e.target.value)} placeholder="Tu nombre de usuario" value={username} />)}
              </label>
              <label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58">
                <span>CONTRASEÑA</span>
                {inputWrap(<LockKeyhole className="h-4 w-4 text-cyan-300" />, <input autoComplete="current-password" className="w-full border-0 bg-transparent p-0 text-sm text-cyan-50 outline-none placeholder:text-cyan-200/35" onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" type="password" value={password} />)}
              </label>
              <div className="flex items-center justify-between gap-4 rounded-2xl border border-cyan-200/10 bg-slate-950/20 px-4 py-3 text-sm text-cyan-100/78">
                <label className="flex items-center gap-3">
                  <span className={cn("relative block h-6 w-11 rounded-full border transition-colors", remember ? "border-cyan-300/50 bg-sky-500/55" : "border-cyan-300/20 bg-slate-900/70")}><span className={cn("absolute top-1 h-4 w-4 rounded-full bg-cyan-50 transition-transform", remember ? "translate-x-6" : "translate-x-1")} /></span>
                  <input checked={remember} className="sr-only" onChange={(e) => setRemember(e.target.checked)} type="checkbox" />
                  <span className="inline-flex items-center gap-2"><Waves className="h-4 w-4 text-cyan-300" />Recordar mi sesión</span>
                </label>
                <span className="text-[0.68rem] uppercase tracking-[0.22em] text-cyan-200/38">Permanece conectado</span>
              </div>
              <button className="aquarium-button aquarium-button-primary w-full" disabled={loading} type="submit">{loading ? "Entrando..." : "🎣 Entrar al Acuario"}</button>
              <div className="text-center">
                <button className="text-xs text-cyan-200/68 underline decoration-cyan-300/35 underline-offset-4 transition hover:text-cyan-50" onClick={() => switchTab("forgot")} type="button">¿Olvidaste tu contraseña?</button>
                <p className="mt-3 text-xs text-cyan-200/45">¿No tienes cuenta? Usa la pestaña <b>Registrarse</b></p>
              </div>
            </form>
          ) : null}

          {activeTab === "register" ? (
            <form className="space-y-4" onSubmit={handleRegister}>
              <Banner message={registerMsg} />
              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>NOMBRE</span><input className="aquarium-input" onChange={(e) => setRegisterForm((c) => ({ ...c, firstName: e.target.value }))} placeholder="Tu nombre" value={registerForm.firstName} /></label>
                <label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>APELLIDO</span><input className="aquarium-input" onChange={(e) => setRegisterForm((c) => ({ ...c, lastName: e.target.value }))} placeholder="Tu apellido" value={registerForm.lastName} /></label>
              </div>
              <label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>USUARIO</span><input autoComplete="username" className="aquarium-input" onChange={(e) => setRegisterForm((c) => ({ ...c, username: e.target.value }))} placeholder="Elige un nombre de usuario" value={registerForm.username} /></label>
              <label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>CORREO (OPCIONAL)</span><input className="aquarium-input" onChange={(e) => setRegisterForm((c) => ({ ...c, email: e.target.value }))} placeholder="tu@correo.com" type="email" value={registerForm.email} /></label>
              <label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>DEPARTAMENTO / REGIÓN</span><select className="aquarium-select" onChange={(e) => setRegisterForm((c) => ({ ...c, region: e.target.value }))} value={registerForm.region}><option value="">— Selecciona tu región —</option>{peruRegions.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}</select></label>
              <label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>CONTRASEÑA</span><input autoComplete="new-password" className="aquarium-input" onChange={(e) => setRegisterForm((c) => ({ ...c, password: e.target.value }))} placeholder="Mínimo 4 caracteres" type="password" value={registerForm.password} /></label>
              <label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>PREGUNTA DE SEGURIDAD</span><select className="aquarium-select" onChange={(e) => setRegisterForm((c) => ({ ...c, securityQuestion: e.target.value }))} value={registerForm.securityQuestion}><option value="">— Elige una pregunta —</option>{securityQuestions.map((q) => <option key={q} value={q}>{q}</option>)}</select></label>
              <label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>RESPUESTA SECRETA</span><input className="aquarium-input" onChange={(e) => setRegisterForm((c) => ({ ...c, securityAnswer: e.target.value }))} placeholder="Tu respuesta" value={registerForm.securityAnswer} /></label>
              <label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>CÓDIGO DE ACCESO</span><input className="aquarium-input" onChange={(e) => setRegisterForm((c) => ({ ...c, accessCode: e.target.value }))} placeholder="Ingresa el código que te dio el admin" value={registerForm.accessCode} /></label>
              <button className="aquarium-button aquarium-button-primary w-full" disabled={loading} type="submit">{loading ? "Creando cuenta..." : "🐟 Crear Mi Cuenta"}</button>
              <p className="text-center text-xs text-cyan-200/45">El administrador te dará el código de acceso.</p>
            </form>
          ) : null}

          {activeTab === "forgot" ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between"><p className="section-kicker">Recuperación</p><button className="text-xs text-cyan-200/68 underline decoration-cyan-300/35 underline-offset-4" onClick={() => switchTab("login")} type="button">Volver al login</button></div>
              <Banner message={forgotMsg} />
              {forgotStep === 1 ? <div className="space-y-4"><label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>USUARIO</span><input className="aquarium-input" onChange={(e) => setForgotUsername(e.target.value)} placeholder="Tu nombre de usuario" value={forgotUsername} /></label><button className="aquarium-button aquarium-button-primary w-full" disabled={loading} onClick={handleForgotStepOne} type="button">{loading ? "Buscando..." : "Recuperar contraseña"}</button></div> : null}
              {forgotStep === 2 ? <div className="space-y-4"><div className="rounded-2xl border border-cyan-200/10 bg-slate-950/25 px-4 py-4 text-sm text-cyan-100/86">{forgotQuestion}</div><label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>RESPUESTA</span><input className="aquarium-input" onChange={(e) => setForgotAnswer(e.target.value)} placeholder="Tu respuesta secreta" value={forgotAnswer} /></label><button className="aquarium-button aquarium-button-primary w-full" disabled={loading} onClick={handleForgotStepTwo} type="button">{loading ? "Verificando..." : "Validar respuesta"}</button></div> : null}
              {forgotStep === 3 ? <div className="space-y-4"><label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>NUEVA CONTRASEÑA</span><input className="aquarium-input" onChange={(e) => setForgotPass(e.target.value)} placeholder="Mínimo 4 caracteres" type="password" value={forgotPass} /></label><label className="block space-y-2 text-xs font-semibold tracking-[0.16em] text-cyan-200/58"><span>CONFIRMAR CONTRASEÑA</span><input className="aquarium-input" onChange={(e) => setForgotConfirm(e.target.value)} placeholder="Repite la contraseña" type="password" value={forgotConfirm} /></label><button className="aquarium-button aquarium-button-primary w-full" disabled={loading} onClick={handleForgotStepThree} type="button">{loading ? "Guardando..." : "Guardar nueva contraseña"}</button></div> : null}
            </div>
          ) : null}

          {activeTab === "admin" ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-3"><div><p className="section-kicker">Control de acceso</p><h2 className="mt-2 text-lg font-bold text-cyan-50">Panel administrativo</h2></div><button className="aquarium-button aquarium-button-danger px-4 py-2 text-sm" onClick={() => { clearFishDexSession(); setShowAdminTab(false); switchTab("login"); }} type="button">Cerrar Sesión Admin</button></div>
              <Banner message={adminMsg} />
              <div className="grid grid-cols-3 gap-2">{[{ label: "Usuarios", value: db?.users.length ?? 0 }, { label: "Capturas", value: totalCatches }, { label: "Códigos", value: db?.codes.length ?? 0 }].map((item) => <article key={item.label} className="rounded-2xl border border-cyan-200/10 bg-cyan-950/30 px-3 py-3 text-center"><div className="text-2xl font-black text-cyan-100">{item.value}</div><div className="mt-1 text-[0.62rem] uppercase tracking-[0.22em] text-cyan-200/45">{item.label}</div></article>)}</div>
              <section className="space-y-3 rounded-[1rem] border border-cyan-200/10 bg-slate-950/20 p-4"><div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-cyan-200/48"><KeyRound className="h-4 w-4 text-cyan-300" />Códigos de acceso</div><div className="flex gap-2"><input className="aquarium-input" onChange={(e) => setNewCode(e.target.value)} placeholder="Nuevo código" value={newCode} /><button className="aquarium-button aquarium-button-primary whitespace-nowrap px-4 py-2.5" onClick={handleCreateCode} type="button">Crear</button></div><div className="aq-scroll max-h-40 space-y-2 overflow-y-auto pr-1">{(db?.codes ?? []).map((code) => { const uses = (db?.usedCodes ?? []).filter((e) => e.startsWith(`${code}_`)).length; return <div key={code} className="flex items-center justify-between gap-3 rounded-xl border border-cyan-200/10 bg-cyan-950/28 px-3 py-2"><div><div className="pixel-font text-lg uppercase tracking-[0.22em] text-cyan-200">{code}</div><div className="text-[0.7rem] uppercase tracking-[0.18em] text-cyan-200/40">{uses} uso{uses === 1 ? "" : "s"}</div></div><button className="rounded-lg border border-rose-300/20 bg-rose-500/10 px-3 py-1 text-xs font-semibold text-rose-100 transition hover:bg-rose-500/20" onClick={async () => { await removeAccessCode(code); refreshDb(); }} type="button">Eliminar</button></div>; })}</div></section>
              <section className="space-y-3 rounded-[1rem] border border-cyan-200/10 bg-slate-950/20 p-4"><div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-cyan-200/48"><Shield className="h-4 w-4 text-cyan-300" />Usuarios</div><input className="aquarium-input" onChange={(e) => setUserSearch(e.target.value)} placeholder="Buscar usuario" value={userSearch} /><div className="aq-scroll max-h-72 space-y-2 overflow-y-auto pr-1">{users.map((user) => { const catchCount = Object.keys(user.fishData?.caught ?? {}).length; const joined = new Date(user.createdAt).toLocaleDateString("es-PE"); const initials = `${(user.firstName?.[0] ?? user.username[0] ?? "?")}${user.lastName?.[0] ?? ""}`.toUpperCase(); return <article key={user.id} className="flex items-center gap-3 rounded-2xl border border-cyan-200/10 bg-cyan-950/28 px-3 py-3"><div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-sky-700 to-cyan-500 font-black text-white">{initials}</div><div className="min-w-0 flex-1"><div className="truncate text-sm font-semibold text-cyan-50">{user.firstName} {user.lastName}<span className={cn("ml-2 rounded-full px-2 py-0.5 text-[0.62rem] uppercase tracking-[0.18em]", user.role === "admin" ? "border border-amber-300/30 bg-amber-500/12 text-amber-100" : "border border-sky-300/20 bg-sky-500/10 text-sky-100")}>{user.role}</span></div><div className="mt-1 text-xs text-cyan-200/48">@{user.username}{user.region ? ` · ${user.region}` : ""} · {catchCount} peces · desde {joined}</div></div><div className="flex shrink-0 items-center gap-2"><button className="rounded-lg border border-cyan-200/15 bg-slate-900/40 p-2 text-cyan-100 transition hover:border-cyan-200/35 hover:bg-slate-900/70" onClick={() => setEditingUser({ id: user.id, firstName: user.firstName, lastName: user.lastName, username: user.username, email: user.email, region: user.region ?? "", role: user.role, password: "" })} type="button"><Pencil className="h-4 w-4" /></button><button className="rounded-lg border border-amber-300/20 bg-amber-500/10 p-2 text-amber-100 transition hover:border-amber-300/40 hover:bg-amber-500/18" onClick={() => handleResetUserFish(user.id)} type="button"><Waves className="h-4 w-4" /></button>{user.id !== "admin" ? <button className="rounded-lg border border-rose-300/20 bg-rose-500/10 p-2 text-rose-100 transition hover:border-rose-300/40 hover:bg-rose-500/18" onClick={() => handleDeleteUser(user.id)} type="button"><Trash2 className="h-4 w-4" /></button> : null}</div></article>; })}</div></section>
            </div>
          ) : null}
        </div>
      </div>
      {editingUser ? <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/78 px-4 backdrop-blur-sm"><div className="glass-card relative w-full max-w-lg overflow-hidden rounded-[1.1rem]"><div className="border-b border-cyan-200/10 bg-cyan-500/10 px-5 py-4"><div className="flex items-center justify-between gap-3"><div><p className="section-kicker">Editar usuario</p><h3 className="mt-2 text-lg font-bold text-cyan-50">Ficha del pescador</h3></div><button className="aquarium-button px-3 py-1.5 text-xs" onClick={() => setEditingUser(null)} type="button">Cerrar</button></div></div><div className="grid gap-4 px-5 py-5"><div className="grid grid-cols-2 gap-3"><input className="aquarium-input" onChange={(e) => setEditingUser((c) => c ? { ...c, firstName: e.target.value } : c)} placeholder="Nombre" value={editingUser.firstName} /><input className="aquarium-input" onChange={(e) => setEditingUser((c) => c ? { ...c, lastName: e.target.value } : c)} placeholder="Apellido" value={editingUser.lastName} /></div><input className="aquarium-input" onChange={(e) => setEditingUser((c) => c ? { ...c, username: e.target.value } : c)} placeholder="Usuario" value={editingUser.username} /><input className="aquarium-input" onChange={(e) => setEditingUser((c) => c ? { ...c, email: e.target.value } : c)} placeholder="Correo" value={editingUser.email} /><div className="grid grid-cols-[1fr_160px] gap-3"><select className="aquarium-select" onChange={(e) => setEditingUser((c) => c ? { ...c, region: e.target.value } : c)} value={editingUser.region}><option value="">Sin región</option>{peruRegions.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}</select><select className="aquarium-select" onChange={(e) => setEditingUser((c) => c ? { ...c, role: e.target.value as UserRole } : c)} value={editingUser.role}><option value="user">Usuario</option><option value="admin">Admin</option></select></div><input className="aquarium-input" onChange={(e) => setEditingUser((c) => c ? { ...c, password: e.target.value } : c)} placeholder="Nueva contraseña (opcional)" type="password" value={editingUser.password} /><div className="flex justify-end gap-2"><button className="aquarium-button px-4 py-2 text-sm" onClick={() => setEditingUser(null)} type="button">Cancelar</button><button className="aquarium-button aquarium-button-primary px-4 py-2 text-sm" disabled={loading} onClick={saveEditedUser} type="button">{loading ? "Guardando..." : "Guardar cambios"}</button></div></div></div></div> : null}
    </div>
  );
}
