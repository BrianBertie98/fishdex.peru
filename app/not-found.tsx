import Link from "next/link";

export default function NotFound() {
  return (
    <main className="shell flex min-h-screen items-center justify-center py-16">
      <div className="panel-surface max-w-2xl rounded-[2rem] p-8 text-center">
        <p className="panel-kicker">404</p>
        <h1 className="display-title mt-4 text-3xl font-semibold text-white md:text-4xl">
          Esa especie no esta en esta edicion del FishDex.
        </h1>
        <p className="mt-4 text-base leading-7 text-white/68">
          Puede que el enlace sea antiguo o que el registro todavia no haya sido publicado en el
          catalogo principal.
        </p>
        <Link
          className="mt-6 inline-flex rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950"
          href="/"
        >
          Regresar al catalogo
        </Link>
      </div>
    </main>
  );
}
