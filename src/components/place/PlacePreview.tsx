"use client";

import { ChevronUp, Clock, MapPin, X } from "lucide-react";
import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from "react";
import type { Local } from "@/lib/data/schema";
import { useFocusRestore } from "@/lib/hooks/useFocusRestore";
import { getCategoryToken } from "@/lib/theme/categories";
import { PlaceBadges } from "./place-helpers";

export interface PlacePreviewProps {
  place: Local;
  onClose: () => void;
  onOpenDetails: (place: Local) => void;
  handleEscape?: boolean;
}

/**
 * Responsive place preview: Bottom Sheet on mobile (< md) and Google Maps-style ~1/3 left drawer on desktop (>= md).
 */
export function PlacePreview({
  place,
  onClose,
  onOpenDetails,
  handleEscape = true,
}: PlacePreviewProps) {
  const panelRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  const [isExpanded, setIsExpanded] = useState(false);
  const [dragHeightPx, setDragHeightPx] = useState<number | null>(null);
  const dragStateRef = useRef<{
    pointerId: number;
    startY: number;
    startHeight: number;
    minHeight: number;
    maxHeight: number;
    didDrag: boolean;
    suppressNextClick: boolean;
  } | null>(null);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useFocusRestore(true, panelRef);

  useEffect(() => {
    if (!handleEscape) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCloseRef.current();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleEscape]);

  const firstPhoto = place.midia?.fotos?.[0];
  const category = getCategoryToken(place.categoria);
  const CategoryIcon = category.icon;

  const handleExpandPointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0 && event.pointerType === "mouse") {
      return;
    }
    const vh = typeof window !== "undefined" && window.innerHeight > 0 ? window.innerHeight : 800;
    const minHeight = Math.max(240, Math.round(vh * 0.48));
    const maxHeight = vh;
    const measuredHeight = panelRef.current?.getBoundingClientRect().height ?? 0;
    const startHeight =
      measuredHeight > 0 ? measuredHeight : isExpanded ? maxHeight : minHeight;

    dragStateRef.current = {
      pointerId: event.pointerId,
      startY: event.clientY,
      startHeight,
      minHeight,
      maxHeight,
      didDrag: false,
      suppressNextClick: false,
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handleExpandPointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }
    const deltaY = drag.startY - event.clientY;
    if (!drag.didDrag && Math.abs(deltaY) < 6) {
      return;
    }
    drag.didDrag = true;
    const nextHeight = Math.min(
      drag.maxHeight,
      Math.max(drag.minHeight, drag.startHeight + deltaY),
    );
    setDragHeightPx(nextHeight);
  };

  const finishExpandDrag = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture?.(event.pointerId);
    }

    if (drag.didDrag) {
      const deltaY = drag.startY - event.clientY;
      const finalHeight = Math.min(
        drag.maxHeight,
        Math.max(drag.minHeight, drag.startHeight + deltaY),
      );
      const midpoint = (drag.minHeight + drag.maxHeight) / 2;
      const nextExpanded = isExpanded
        ? deltaY > -48 && finalHeight >= midpoint
        : deltaY >= 48 || finalHeight >= midpoint;
      setIsExpanded(nextExpanded);
      dragStateRef.current = {
        ...drag,
        suppressNextClick: true,
      };
    } else {
      dragStateRef.current = null;
    }
    setDragHeightPx(null);
  };

  const handleExpandClick = () => {
    if (dragStateRef.current?.suppressNextClick) {
      dragStateRef.current = null;
      return;
    }
    setIsExpanded((prev) => !prev);
  };

  return (
    <section
      ref={panelRef}
      data-testid="place-preview-panel"
      tabIndex={-1}
      role="region"
      aria-label={`Pré-visualização de ${place.nome}`}
      style={
        dragHeightPx !== null
          ? { height: `${dragHeightPx}px`, maxHeight: `${dragHeightPx}px` }
          : undefined
      }
      className={`animate-tv-place-panel pointer-events-auto flex flex-col border-2 border-tv-purple-deep bg-tv-cream-mint text-tv-purple-deep shadow-2xl focus:outline-none max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-40 max-md:overflow-visible ${
        dragHeightPx !== null
          ? "max-md:transition-none"
          : "max-md:transition-[height,max-height,border-radius] max-md:duration-350 max-md:ease-[cubic-bezier(0.22,1,0.36,1)]"
      } ${
        isExpanded
          ? "max-md:h-[100dvh] max-md:max-h-[100dvh] max-md:rounded-none max-md:border-0"
          : "max-md:h-[48dvh] max-md:max-h-[48dvh] max-md:min-h-[240px] max-md:rounded-t-2xl"
      } md:relative md:z-40 md:h-full md:max-h-full md:w-[32vw] md:min-w-[340px] md:max-w-[420px] md:overflow-hidden md:rounded-2xl`}
    >
      <button
        type="button"
        data-testid="place-preview-expand-toggle"
        onClick={handleExpandClick}
        onPointerDown={handleExpandPointerDown}
        onPointerMove={handleExpandPointerMove}
        onPointerUp={finishExpandDrag}
        onPointerCancel={finishExpandDrag}
        aria-expanded={isExpanded}
        aria-label={
          isExpanded
            ? "Reduzir pré-visualização"
            : "Expandir pré-visualização para tela cheia"
        }
        className={`absolute left-1/2 z-20 inline-flex min-h-11 min-w-11 -translate-x-1/2 cursor-grab touch-none items-center justify-center rounded-full active:cursor-grabbing transition-[top,transform] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] md:hidden ${
          isExpanded ? "top-3 translate-y-0" : "top-0 -translate-y-1/2"
        }`}
      >
        <span className="inline-flex h-7 w-10 items-center justify-center rounded-full border border-tv-purple-deep/25 bg-[#ffffff] text-tv-purple-deep shadow-[0_2px_6px_rgba(0,0,0,0.2)] transition-colors hover:bg-tv-cream-butter">
          <ChevronUp
            className={`h-4 w-4 transition-transform duration-300 ${
              isExpanded ? "rotate-180" : ""
            }`}
            aria-hidden="true"
          />
        </span>
      </button>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[inherit]">
        <div className="relative shrink-0 border-b border-tv-lavender/60 bg-tv-cream-warm">
          {firstPhoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              data-testid="place-preview-image"
              src={firstPhoto.url}
              alt={firstPhoto.alt}
              className={`w-full object-cover object-[50%_20%] transition-[height] duration-350 md:h-56 ${
                isExpanded ? "h-52" : "h-36"
              }`}
            />
          ) : (
            <div
              data-testid="place-preview-image-placeholder"
              style={{
                backgroundColor: category.badgeBg,
                color: category.badgeText,
              }}
              className={`flex w-full flex-col items-center justify-center gap-1.5 px-4 text-center transition-[height] duration-350 md:h-40 ${
                isExpanded ? "h-40" : "h-28"
              }`}
            >
              <span
                style={{
                  backgroundColor: category.markerBg,
                  color: category.markerIconColor,
                }}
                className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-tv-purple-deep shadow-sm"
              >
                <CategoryIcon className="h-5 w-5" aria-hidden="true" />
              </span>
              <span className="text-xs font-extrabold uppercase tracking-wide">
                {category.label} · {place.distrito}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar pré-visualização"
            className="absolute top-3 right-3 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border-2 border-tv-purple-deep bg-tv-cream-mint/95 text-tv-purple-deep shadow-md transition-colors hover:bg-tv-cream-butter"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col justify-between gap-4 overflow-y-auto p-4 md:p-5">
          <div className="space-y-3">
            <PlaceBadges place={place} />

            <h2 className="text-lg font-extrabold leading-snug text-tv-purple-deep md:text-xl">
              {place.nome}
            </h2>

            <p className="text-sm leading-relaxed text-tv-purple-dark">
              {place.descricaoCurta}
            </p>

            <div className="space-y-2 border-t border-tv-lavender/50 pt-3">
              <p className="flex items-start gap-2 text-xs font-medium text-tv-purple-deep md:text-sm">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-tv-coral"
                  aria-hidden="true"
                />
                <span>
                  <strong className="font-bold">{place.distrito}</strong> —{" "}
                  {place.endereco}
                </span>
              </p>

              {place.horarioFuncionamento ? (
                <p className="flex items-start gap-2 text-xs font-medium text-tv-purple-dark md:text-sm">
                  <Clock
                    className="mt-0.5 h-4 w-4 shrink-0 text-tv-purple-mid"
                    aria-hidden="true"
                  />
                  <span>{place.horarioFuncionamento}</span>
                </p>
              ) : null}
            </div>
          </div>

          <div className="shrink-0 pt-1">
            <button
              type="button"
              data-testid="place-preview-conhecer-mais"
              onClick={() => onOpenDetails(place)}
              className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-tv-purple-deep px-4 py-3 text-sm font-bold text-tv-cream-mint shadow-sm transition-colors hover:bg-tv-purple-dark"
            >
              Conhecer mais
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
