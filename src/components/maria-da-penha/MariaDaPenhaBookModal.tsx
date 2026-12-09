"use client";

import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Columns2,
  FileText,
  Volume2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  MARIA_DA_PENHA_PAGES,
  type MariaDaPenhaPage,
} from "@/lib/data/maria-da-penha-book";
import { useFocusRestore } from "@/lib/hooks/useFocusRestore";

export interface MariaDaPenhaBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  pages?: readonly MariaDaPenhaPage[];
  handleEscape?: boolean;
}

export function MariaDaPenhaBookModal({
  isOpen,
  onClose,
  pages = MARIA_DA_PENHA_PAGES,
  handleEscape = true,
}: MariaDaPenhaBookModalProps) {
  const titleId = useId();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const onCloseRef = useRef(onClose);
  const preloadedSrcsRef = useRef<Set<string>>(new Set());
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isSpreadMode, setIsSpreadMode] = useState(false);
  const [isDesktop, setIsDesktop] = useState(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return true;
    }
    return window.matchMedia("(min-width: 768px)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mediaQuery = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mediaQuery.matches);
    update();
    mediaQuery.addEventListener("change", update);
    return () => mediaQuery.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useFocusRestore(isOpen, closeButtonRef);

  const totalPages = pages.length;
  const effectiveSpreadMode = isSpreadMode && isDesktop;
  const step = effectiveSpreadMode ? 2 : 1;
  const safeIndex = totalPages > 0 ? Math.min(currentIndex, totalPages - 1) : 0;

  // Preload and decode 3 pages behind and 3 pages ahead to avoid flicker on turn
  useEffect(() => {
    if (!isOpen || totalPages === 0 || typeof window === "undefined") {
      return;
    }

    const start = Math.max(0, safeIndex - 3);
    const end = Math.min(totalPages - 1, safeIndex + 3);

    for (let i = start; i <= end; i += 1) {
      const src = pages[i]?.src;
      if (!src || preloadedSrcsRef.current.has(src)) {
        continue;
      }
      preloadedSrcsRef.current.add(src);
      const img = new window.Image();
      img.src = src;
      if (typeof img.decode === "function") {
        void img.decode().catch(() => {});
      }
    }
  }, [isOpen, pages, safeIndex, totalPages]);

  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) => Math.max(0, prev - step));
  }, [step]);

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => {
      const next = prev + step;
      if (effectiveSpreadMode) {
        const lastSpreadStart = totalPages - (totalPages % 2 === 0 ? 2 : 1);
        return Math.min(lastSpreadStart, next);
      }
      return Math.min(totalPages - 1, next);
    });
  }, [effectiveSpreadMode, step, totalPages]);

  const handleToggleSpread = () => {
    setIsSpreadMode((prev) => {
      const next = !prev;
      if (next) {
        setCurrentIndex((idx) => idx - (idx % 2));
      }
      return next;
    });
  };

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && handleEscape) {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToPrev();
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        goToNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleEscape, goToPrev, goToNext]);

  if (!isOpen || totalPages === 0) {
    return null;
  }

  const leftPage = pages[safeIndex];
  const rightPage =
    effectiveSpreadMode && safeIndex + 1 < totalPages
      ? pages[safeIndex + 1]
      : null;

  const isFirst = safeIndex === 0;
  const isLast = effectiveSpreadMode
    ? safeIndex + 2 >= totalPages
    : safeIndex >= totalPages - 1;

  const activeAudioPages = [leftPage, rightPage].filter(
    (page): page is MariaDaPenhaPage & { readonly audioSrc: string } =>
      Boolean(page?.audioSrc),
  );

  const pageLabel = rightPage
    ? `Páginas ${leftPage.pageNumber}–${rightPage.pageNumber} de ${totalPages}`
    : `Página ${leftPage.pageNumber} de ${totalPages}`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-testid="maria-da-penha-book-dialog"
      className="fixed inset-0 z-50 flex items-center justify-center bg-tv-purple-deep/75 p-2 backdrop-blur-xs sm:p-5"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="flex max-h-[96dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border-2 border-tv-purple-deep bg-tv-cream-warm shadow-2xl">
        {/* Book Header */}
        <header className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-tv-lavender bg-tv-cream-mint px-3 py-2.5 sm:px-5 sm:py-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-tv-purple-deep/20 bg-tv-purple-deep text-tv-amber shadow-xs">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id={titleId}
                className="text-base font-extrabold leading-tight text-tv-purple-deep sm:text-lg"
              >
                Cartilha Lei Maria da Penha
              </h2>
              <p
                data-testid="book-page-indicator"
                className="text-xs font-semibold text-tv-purple-dark"
              >
                {pageLabel}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleSpread}
              aria-pressed={isSpreadMode}
              className="hidden min-h-11 items-center gap-1.5 rounded-xl border border-tv-purple-dark/30 bg-tv-cream-warm px-3 py-2 text-xs font-bold text-tv-purple-deep shadow-xs transition-colors hover:bg-tv-cream-butter md:inline-flex"
            >
              {isSpreadMode ? (
                <>
                  <FileText className="h-4 w-4 text-tv-coral" aria-hidden="true" />
                  <span>1 página</span>
                </>
              ) : (
                <>
                  <Columns2 className="h-4 w-4 text-tv-coral" aria-hidden="true" />
                  <span>Livro aberto</span>
                </>
              )}
            </button>

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Fechar livro Maria da Penha"
              className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-tv-purple-dark/40 bg-tv-cream-warm text-tv-purple-deep shadow-xs transition-colors hover:bg-tv-cream-butter"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* Book Stage */}
        <div className="relative flex min-h-0 flex-1 items-center justify-center gap-2 overflow-hidden bg-tv-purple-deep/10 p-2 sm:gap-4 sm:p-5">
          <button
            type="button"
            onClick={goToPrev}
            disabled={isFirst}
            aria-label="Página anterior"
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border-2 border-tv-purple-deep bg-tv-cream-mint text-tv-purple-deep shadow-md transition-colors hover:bg-tv-cream-butter disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </button>

          {/* Book Cover & Pages */}
          <div
            className={`relative flex max-h-full items-stretch justify-center overflow-hidden rounded-xl border-4 border-tv-purple-deep bg-tv-cream-mint p-1.5 shadow-[0_14px_34px_rgba(45,27,78,0.28)] sm:rounded-2xl sm:p-2.5 ${
              rightPage ? "gap-1 sm:gap-2" : ""
            }`}
          >
            {/* Left / Single Page */}
            <div className="relative flex items-center justify-center overflow-hidden rounded-lg border border-tv-lavender/80 bg-white shadow-inner">
              {!rightPage ? (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 z-20 w-4 bg-gradient-to-r from-tv-purple-deep/15 to-transparent"
                />
              ) : null}
              {pages.map((page, index) => {
                const isActive = index === safeIndex;
                return (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    key={page.pageNumber}
                    src={page.src}
                    alt={isActive ? page.alt : ""}
                    aria-hidden={isActive ? undefined : true}
                    loading="eager"
                    decoding="sync"
                    className={
                      isActive
                        ? "relative z-10 max-h-[calc(96dvh-16rem)] w-auto max-w-full translate-x-0 object-contain opacity-100 transition-[opacity,transform] duration-200 ease-out select-none"
                        : `pointer-events-none absolute inset-0 z-0 h-full w-full object-contain opacity-0 transition-[opacity,transform] duration-200 ease-out select-none ${
                            index < safeIndex ? "-translate-x-2" : "translate-x-2"
                          }`
                    }
                  />
                );
              })}
            </div>

            {/* Center Spine + Right Page (when spread mode is active) */}
            {rightPage ? (
              <>
                <div
                  aria-hidden="true"
                  className="w-1 shrink-0 rounded-full bg-gradient-to-r from-tv-purple-deep/25 via-tv-purple-deep/10 to-tv-purple-deep/25"
                />
                <div className="relative flex items-center justify-center overflow-hidden rounded-lg border border-tv-lavender/80 bg-white shadow-inner">
                  {pages.map((page, index) => {
                    const isActive = index === safeIndex + 1;
                    return (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        key={page.pageNumber}
                        src={page.src}
                        alt={isActive ? page.alt : ""}
                        aria-hidden={isActive ? undefined : true}
                        loading="eager"
                        decoding="sync"
                        className={
                          isActive
                            ? "relative z-10 max-h-[calc(96dvh-16rem)] w-auto max-w-full translate-x-0 object-contain opacity-100 transition-[opacity,transform] duration-200 ease-out select-none"
                            : `pointer-events-none absolute inset-0 z-0 h-full w-full object-contain opacity-0 transition-[opacity,transform] duration-200 ease-out select-none ${
                                index < safeIndex + 1
                                  ? "-translate-x-2"
                                  : "translate-x-2"
                              }`
                        }
                      />
                    );
                  })}
                </div>
              </>
            ) : null}
          </div>

          <button
            type="button"
            onClick={goToNext}
            disabled={isLast}
            aria-label="Próxima página"
            className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full border-2 border-tv-purple-deep bg-tv-cream-mint text-tv-purple-deep shadow-md transition-colors hover:bg-tv-cream-butter disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Audio Player(s) for active page(s) */}
        {activeAudioPages.length > 0 ? (
          <div
            data-testid="maria-da-penha-audio-bar"
            className="flex flex-col gap-2 border-t border-tv-lavender/80 bg-tv-cream-warm px-3 py-2 sm:flex-row sm:items-center sm:justify-center sm:gap-4 sm:px-5"
          >
            {activeAudioPages.map((page) => (
              <div
                key={page.pageNumber}
                className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-tv-lavender bg-tv-cream-mint px-3 py-1.5 shadow-xs sm:max-w-md"
              >
                <span className="inline-flex shrink-0 items-center gap-1 text-xs font-extrabold text-tv-purple-deep">
                  <Volume2 className="h-4 w-4 text-tv-coral" aria-hidden="true" />
                  <span>Pág. {page.pageNumber}</span>
                </span>
                <audio
                  key={page.audioSrc}
                  controls
                  preload="metadata"
                  src={page.audioSrc}
                  aria-label={`Áudio narrado da página ${page.pageNumber}`}
                  data-testid={`maria-da-penha-audio-${page.pageNumber}`}
                  className="h-9 min-w-0 flex-1"
                />
              </div>
            ))}
          </div>
        ) : null}

        {/* Footer Page Selector */}
        <footer className="flex flex-wrap items-center justify-center gap-1.5 border-t-2 border-tv-lavender bg-tv-cream-mint px-3 py-2.5">
          {pages.map((page, index) => {
            const isCurrent =
              index === safeIndex || (Boolean(rightPage) && index === safeIndex + 1);
            return (
              <button
                key={page.pageNumber}
                type="button"
                onClick={() => {
                  const targetIndex = effectiveSpreadMode
                    ? index - (index % 2)
                    : index;
                  setCurrentIndex(targetIndex);
                }}
                aria-label={`Ir para página ${page.pageNumber}`}
                aria-current={isCurrent ? "page" : undefined}
                className={`inline-flex h-9 min-w-9 items-center justify-center rounded-lg border px-2 text-xs font-extrabold transition-colors ${
                  isCurrent
                    ? "border-tv-purple-deep bg-tv-purple-deep text-tv-cream-mint shadow-xs"
                    : "border-tv-lavender bg-tv-cream-warm text-tv-purple-deep hover:bg-tv-cream-butter"
                }`}
              >
                {page.pageNumber}
              </button>
            );
          })}
        </footer>
      </div>
    </div>
  );
}
