"use client";

import { ExternalLink, Shield, X } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import {
  SELF_DEFENSE_VIDEOS,
  type SelfDefenseVideo,
} from "@/lib/data/self-defense-videos";
import { useFocusRestore } from "@/lib/hooks/useFocusRestore";

export interface SelfDefenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  videos?: readonly SelfDefenseVideo[];
  handleEscape?: boolean;
}

export function SelfDefenseModal({
  isOpen,
  onClose,
  videos = SELF_DEFENSE_VIDEOS,
  handleEscape = true,
}: SelfDefenseModalProps) {
  const titleId = useId();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useFocusRestore(isOpen, closeButtonRef);

  useEffect(() => {
    if (!isOpen || !handleEscape) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleEscape]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-testid="self-defense-dialog"
      className="fixed inset-0 z-50 flex items-center justify-center bg-tv-purple-deep/75 p-2 backdrop-blur-xs sm:p-5"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[94dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border-2 border-tv-purple-deep bg-tv-cream-warm shadow-2xl">
        <header className="flex items-center justify-between gap-3 border-b-2 border-tv-lavender bg-tv-cream-mint px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-tv-purple-deep/20 bg-tv-purple-deep text-tv-amber shadow-xs">
              <Shield className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id={titleId}
                className="text-base font-extrabold leading-tight text-tv-purple-deep sm:text-lg"
              >
                Oficina de Defesa Pessoal
              </h2>
              <p className="text-xs font-semibold text-tv-purple-dark">
                {videos.length} vídeos educativos com orientações passo a passo
              </p>
            </div>
          </div>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Fechar guia de defesa pessoal"
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border border-tv-purple-dark/30 bg-tv-cream-warm text-tv-purple-deep transition-colors hover:bg-tv-cream-butter"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
          {videos.map((video) => {
            const youtubeUrl = `https://www.youtube.com/shorts/${video.youtubeId}`;
            const embedUrl = `https://www.youtube.com/embed/${video.youtubeId}?rel=0`;

            return (
              <article
                key={video.id}
                data-testid="self-defense-video-card"
                className="grid grid-cols-1 gap-4 rounded-2xl border border-tv-lavender bg-tv-cream-mint/95 p-4 shadow-sm md:grid-cols-[240px_1fr] md:gap-6 md:p-5"
              >
                {/* Left: Vertical Shorts Video */}
                <div className="mx-auto flex w-full max-w-[240px] flex-col gap-2">
                  <div className="aspect-[9/16] w-full overflow-hidden rounded-xl border border-tv-purple-dark/25 bg-tv-purple-deep shadow-xs">
                    <iframe
                      src={embedUrl}
                      title={video.title}
                      loading="lazy"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  </div>
                  <a
                    href={youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-xl border border-tv-lavender bg-tv-cream-warm px-3 py-2 text-xs font-bold text-tv-purple-deep transition-colors hover:bg-tv-cream-butter"
                  >
                    <span>Abrir no YouTube</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>

                {/* Right: Title, Description, and Step-by-step */}
                <div className="flex flex-col justify-center space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-tv-purple-deep px-2.5 py-0.5 text-xs font-bold text-tv-amber">
                      {video.situation}
                    </span>
                    <span className="rounded-full border border-tv-lavender bg-tv-cream-warm px-2.5 py-0.5 text-xs font-semibold text-tv-purple-dark">
                      Duração: {video.duration}
                    </span>
                  </div>

                  <h3 className="text-lg font-extrabold leading-snug text-tv-purple-deep sm:text-xl">
                    {video.title}
                  </h3>

                  <p className="text-sm leading-relaxed text-tv-purple-dark">
                    {video.description}
                  </p>

                  <div className="rounded-xl border border-tv-lavender/80 bg-tv-cream-warm/90 p-3.5">
                    <p className="mb-2 text-xs font-extrabold uppercase tracking-wide text-tv-purple-deep">
                      Pontos-chave do movimento
                    </p>
                    <ol className="list-decimal space-y-1.5 pl-4 text-sm leading-relaxed text-tv-purple-deep">
                      {video.steps.map((step) => (
                        <li key={step}>{step}</li>
                      ))}
                    </ol>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
