import { ArrowLeft, Palette, Users } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { MULHERES_VACA_PROFANA } from "@/lib/data/vaca-profana-mulheres";
import { PROJECT_INFO } from "@/lib/project-info";

export const metadata: Metadata = {
  title: "Mulheres da Vaca Profana — Tecendo Vozes",
  description:
    "Conheça as mulheres que constroem e fortalecem o Centro Cultural Vaca Profana em Belo Jardim (PE).",
};

export default function MulheresVacaProfanaPage() {
  return (
    <div className="flex min-h-dvh flex-col bg-tv-cream-warm text-tv-purple-deep">
      <header className="border-b-2 border-tv-lavender bg-tv-cream-mint">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <nav
            aria-label="Navegação principal da página"
            className="flex flex-wrap items-center gap-2"
          >
            <Link
              href="/"
              className="inline-flex min-h-11 min-w-11 items-center gap-2 rounded-xl border-2 border-tv-purple-deep bg-tv-purple-deep px-4 py-2 text-sm font-bold text-tv-cream-mint transition-colors hover:bg-tv-purple-dark"
            >
              <ArrowLeft
                className="h-4 w-4 shrink-0 text-tv-amber"
                aria-hidden="true"
              />
              <span>Voltar ao mapa</span>
            </Link>
          </nav>

          <p className="text-sm font-extrabold text-tv-purple-deep">
            {PROJECT_INFO.name} — Belo Jardim (PE)
          </p>
        </div>
      </header>

      <main
        id="conteudo-principal"
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-6 sm:px-6 sm:py-10"
      >
        <section className="space-y-4 rounded-2xl border-2 border-tv-purple-deep bg-tv-cream-mint p-6 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-tv-purple-deep px-3 py-1 text-xs font-extrabold text-tv-cream-mint">
              <Palette className="h-3.5 w-3.5 text-tv-amber" aria-hidden="true" />
              <span>Centro Cultural Vaca Profana</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-tv-lavender bg-tv-cream-warm px-3 py-1 text-xs font-bold text-tv-purple-dark">
              <Users className="h-3.5 w-3.5 text-tv-coral" aria-hidden="true" />
              <span>{MULHERES_VACA_PROFANA.length} mulheres</span>
            </span>
          </div>

          <div className="space-y-2">
            <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-tv-purple-deep sm:text-4xl">
              Conheça nossas mulheres
            </h1>
            <div
              aria-hidden="true"
              className="h-1 w-20 rounded-full bg-tv-purple-deep"
            />
          </div>

          <p className="max-w-3xl text-base leading-relaxed text-tv-purple-dark sm:text-lg">
            Histórias, trajetórias e saberes das mulheres que integram, fundam e
            fortalecem o Centro Cultural Vaca Profana em Belo Jardim — unindo
            cultura popular, artesanato, educação, música e cuidado comunitário.
          </p>
        </section>

        <section aria-label="Perfis das mulheres do Centro Cultural Vaca Profana">
          <ul className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
            {MULHERES_VACA_PROFANA.map((mulher, index) => (
              <li key={mulher.id} className="flex">
                <article className="flex w-full flex-col overflow-hidden rounded-xl border-2 border-tv-lavender bg-tv-cream-mint shadow-xs transition-colors hover:border-tv-purple-deep sm:rounded-2xl">
                  <div className="relative overflow-hidden border-b border-tv-lavender/70 bg-tv-cream-warm">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={mulher.fotoUrl}
                      alt={mulher.fotoAlt}
                      loading={index < 4 ? "eager" : "lazy"}
                      style={{
                        objectPosition: mulher.objectPosition ?? "50% 20%",
                      }}
                      className="aspect-[4/5] w-full object-cover"
                    />
                  </div>

                  <div className="flex flex-1 flex-col gap-2 p-3 sm:gap-3 sm:p-5">
                    <div className="space-y-1 sm:space-y-1.5">
                      <h2 className="text-sm font-extrabold leading-snug text-tv-purple-deep sm:text-lg">
                        {mulher.nome}
                      </h2>
                      <div
                        aria-hidden="true"
                        className="h-0.5 w-10 rounded-full bg-tv-coral/70 sm:w-12"
                      />
                    </div>
                    <p className="text-xs leading-relaxed text-tv-purple-dark sm:text-sm">
                      {mulher.descricao}
                    </p>
                  </div>
                </article>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="mt-auto border-t-2 border-tv-lavender bg-tv-cream-mint">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-5 sm:px-6">
          <p className="text-xs font-semibold text-tv-purple-dark">
            {PROJECT_INFO.name} — {PROJECT_INFO.subtitle} ({PROJECT_INFO.coverage})
          </p>
          <Link
            href="/"
            className="text-xs font-bold text-tv-purple-deep underline-offset-4 hover:underline"
          >
            Voltar ao mapa
          </Link>
        </div>
      </footer>
    </div>
  );
}
