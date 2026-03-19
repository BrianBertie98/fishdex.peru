"use client";

import Link from "next/link";

export default function GlobalError({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="es">
      <body className="min-h-screen">
        <main className="shell flex min-h-screen items-center justify-center py-16">
          <div className="panel-surface max-w-xl rounded-[2rem] p-8 text-center">
            <p className="panel-kicker">Error inesperado</p>
            <h1 className="display-title mt-4 text-3xl font-semibold text-white">
              El catalogo encontro un problema al cargar.
            </h1>
            <p className="mt-4 text-sm leading-7 text-white/68">
              {error.message ||
                "Puedes recargar esta vista o volver al inicio para seguir navegando."}
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                className="rounded-full bg-white px-5 py-3 text-sm font-semibold text-slate-950"
                onClick={reset}
                type="button"
              >
                Reintentar
              </button>
              <Link
                className="rounded-full border border-white/12 bg-white/6 px-5 py-3 text-sm font-semibold text-white"
                href="/"
              >
                Volver al inicio
              </Link>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
