"use client";

import { Construction, X } from "lucide-react";
import { useEffect, useId, useRef, type RefObject } from "react";
import { useFocusRestore } from "@/lib/hooks/useFocusRestore";

export interface UnderConstructionContentProps {
  title: string;
  description: string;
  onClose: () => void;
  onAction: () => void;
  actionLabel?: string;
  closeButtonRef?: RefObject<HTMLButtonElement | null>;
  titleId?: string;
}

export function UnderConstructionContent({
  title,
  description,
  onClose,
  onAction,
  actionLabel = "Voltar",
  closeButtonRef,
  titleId,
}: UnderConstructionContentProps) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-end">
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Fechar aviso"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-tv-purple-dark/40 bg-tv-cream-warm text-tv-purple-deep shadow-xs transition-colors hover:bg-tv-cream-butter"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="flex flex-col items-center gap-3 py-2 text-center">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-tv-purple-deep bg-tv-cream-butter text-tv-purple-deep shadow-xs">
          <Construction className="h-7 w-7 text-tv-coral" aria-hidden="true" />
        </span>

        <span className="rounded-full border border-tv-purple-deep/30 bg-tv-cream-butter px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-tv-purple-deep">
          Em construção
        </span>

        <h2
          id={titleId}
          className="text-xl font-extrabold leading-snug text-tv-purple-deep sm:text-2xl"
        >
          {title}
        </h2>

        <p className="max-w-sm text-sm leading-relaxed text-tv-purple-dark">
          {description}
        </p>
      </div>

      <button
        type="button"
        onClick={onAction}
        className="inline-flex min-h-11 min-w-11 w-full items-center justify-center rounded-xl border-2 border-tv-purple-deep bg-tv-purple-deep px-4 py-2.5 text-sm font-bold text-tv-cream-mint shadow-sm transition-colors hover:bg-tv-purple-dark"
      >
        {actionLabel}
      </button>
    </div>
  );
}

export interface UnderConstructionModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  onClose: () => void;
  handleEscape?: boolean;
}

export function UnderConstructionModal({
  isOpen,
  title,
  description,
  onClose,
  handleEscape = true,
}: UnderConstructionModalProps) {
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
      data-testid="under-construction-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
      className="animate-tv-backdrop fixed inset-0 z-50 flex items-center justify-center bg-tv-purple-deep/45 p-4 backdrop-blur-md"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-testid="under-construction-dialog"
        className="animate-tv-dialog relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-3xl border-2 border-tv-purple-deep bg-tv-cream-mint p-6 text-tv-purple-deep shadow-2xl"
      >
        <UnderConstructionContent
          title={title}
          description={description}
          titleId={titleId}
          closeButtonRef={closeButtonRef}
          onClose={onClose}
          onAction={onClose}
        />
      </div>
    </div>
  );
}
