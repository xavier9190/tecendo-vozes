"use client";

import { ArrowLeft, ArrowRight, Compass, Pause, Pointer, Sparkles, Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { useFocusRestore } from "@/lib/hooks/useFocusRestore";

export type OnboardingPhase = "closed" | "welcome" | "tour";

export interface OnboardingStep {
  id: string;
  title: string;
  text: string;
  audioSrc: string;
  anchor: "bottom-left" | "bottom-right" | "top-center" | "top-right" | "center";
  targetSelectors: readonly string[];
  fallbackCenterWindow?: boolean;
  interactiveMarker?: boolean;
  showClickHand?: boolean;
  clickHandSelector?: string;
  allowInteraction?: boolean;
}

export const ONBOARDING_STEPS: readonly OnboardingStep[] = [
  {
    id: "territory",
    title: "1. O território em suas mãos",
    text: "Bem-vinda ao Tecendo Vozes! Aqui no mini-mapa você acompanha sua posição em Belo Jardim — da Sede aos distritos — reunindo histórias, iniciativas e espaços de cuidado das mulheres.",
    audioSrc: "/audio/tour/01-territory.mp3",
    anchor: "bottom-left",
    targetSelectors: ['[data-testid="pernambuco-minimap"]'],
  },
  {
    id: "markers",
    title: "2. As vozes espalhadas pelo mapa",
    text: "Dei um zoom no mapa para destacar os ícones coloridos: cada um representa um espaço real (saúde, cultura, artesanato, apoio e proteção). Clique em um ícone no mapa para ver como funciona!",
    audioSrc: "/audio/tour/02-markers.mp3",
    anchor: "bottom-right",
    targetSelectors: [
      '[data-testid="map-marker-vaca-profana-centro-cultural"]',
      '[data-testid^="map-marker-"]',
    ],
    fallbackCenterWindow: true,
    interactiveMarker: true,
    showClickHand: true,
  },
  {
    id: "preview",
    title: "3. Ouvindo e conhecendo cada espaço",
    text: "Ao clicar em um local, abre este painel com resumo, endereço e horário. Clique em “Conhecer mais” para abrir os detalhes completos do espaço!",
    audioSrc: "/audio/tour/03-preview.mp3",
    anchor: "bottom-right",
    targetSelectors: [
      '[data-testid="place-preview-conhecer-mais"]',
      '[data-testid="place-preview-panel"]',
    ],
    showClickHand: true,
    clickHandSelector: '[data-testid="place-preview-conhecer-mais"]',
  },
  {
    id: "details-route",
    title: "4. Detalhes completos e rota",
    text: "Aqui dentro você encontra vídeo, galeria de fotos, história e contatos. E tocando em “Como chegar”, o mapa abre a rota direta no Google Maps até o local.",
    audioSrc: "/audio/tour/04-details-route.mp3",
    anchor: "bottom-left",
    targetSelectors: ['[data-testid="place-details-route-button"]'],
  },
  {
    id: "search-filters",
    title: "5. Buscando exatamente o que precisa",
    text: "Lá em cima você pode digitar o nome de um espaço — os resultados aparecem logo abaixo da barra para ir direto ao local — ou filtrar por categoria. E fique tranquila: nenhuma busca fica salva no seu aparelho.",
    audioSrc: "/audio/tour/05-search-filters.mp3",
    anchor: "top-center",
    targetSelectors: [
      '[data-testid="search-bar-row"]',
      '[role="group"][aria-label="Filtrar por categoria"]',
    ],
  },
  {
    id: "self-defense",
    title: "6. Atalho de Defesa Pessoal",
    text: "No canto superior direito fica o botão de Defesa Pessoal: clicando nele, você acessa uma oficina com vídeos práticos de autoproteção e técnicas de defesa para o dia a dia.",
    audioSrc: "/audio/tour/06-self-defense.mp3",
    anchor: "top-right",
    targetSelectors: ['[data-testid="self-defense-button"]'],
  },
  {
    id: "maria-da-penha",
    title: "7. Cartilha Lei Maria da Penha",
    text: "Ao lado fica o botão Maria da Penha: clicando nele, você abre uma cartilha ilustrada em formato de livro para ler página por página sobre direitos e medidas protetivas.",
    audioSrc: "/audio/tour/07-maria-da-penha.mp3",
    anchor: "top-right",
    targetSelectors: ['[data-testid="maria-da-penha-button"]'],
    showClickHand: true,
    clickHandSelector: '[data-testid="maria-da-penha-button"]',
  },
  {
    id: "maria-da-penha-audio",
    title: "8. Áudio narrado da cartilha",
    text: "Dentro do livro, cada página tem um player de áudio logo abaixo da imagem. É só apertar o play para ouvir a narração enquanto acompanha a leitura!",
    audioSrc: "/audio/tour/08-maria-da-penha-audio.mp3",
    anchor: "top-center",
    targetSelectors: ['[data-testid="maria-da-penha-audio-bar"]'],
    allowInteraction: true,
  },
  {
    id: "three-dots-trigger",
    title: "9. O menu dos três pontinhos",
    text: "No canto inferior direito fica o botão dos três pontinhos. Clique nele para abrir o menu com mais informações e canais de apoio!",
    audioSrc: "/audio/tour/09-three-dots-trigger.mp3",
    anchor: "bottom-right",
    targetSelectors: ['[data-testid="three-dots-trigger"]'],
    showClickHand: true,
    clickHandSelector: '[data-testid="three-dots-trigger"]',
  },
  {
    id: "three-dots",
    title: "10. Sobre nós, depoimento, denúncia e tour",
    text: "Nos três pontinhos você encontra a aba “Sobre nós” com a história do projeto, o espaço “Faça depoimento”, os canais de emergência em “Denuncie” (180, 190, 192) e “Rever tour” caso queira ver este guia novamente.",
    audioSrc: "/audio/tour/10-three-dots.mp3",
    anchor: "bottom-left",
    targetSelectors: [
      '[data-testid="three-dots-menu-dialog"]',
      '[data-testid="three-dots-trigger"]',
    ],
  },
  {
    id: "farewell",
    title: "11. Agora o mapa é todo seu!",
    text: "Prontinho! Você já conhece tudo por aqui. Explore os pontos, compartilhe com quem precisa e ajude a tecer essas vozes em Belo Jardim.",
    audioSrc: "/audio/tour/11-farewell.mp3",
    anchor: "center",
    targetSelectors: [],
  },
];

export interface OnboardingTourProps {
  phase: OnboardingPhase;
  stepIndex: number;
  onStartTour: () => void;
  onSkip: () => void;
  onNextStep: () => void;
  onPrevStep: () => void;
  onFinish: () => void;
}

interface SpotlightRect {
  top: number;
  left: number;
  width: number;
  height: number;
  vw: number;
  vh: number;
}

const SPOTLIGHT_PADDING = 10;
const SPOTLIGHT_RADIUS = 20;

const DESKTOP_ANCHOR_CLASSES: Record<OnboardingStep["anchor"], string> = {
  "bottom-left": "md:items-end md:justify-start md:p-6 md:pb-48",
  "bottom-right": "md:items-end md:justify-end md:p-6 md:pb-24",
  "top-center": "md:items-start md:justify-center md:pt-24 md:p-6",
  "top-right": "md:items-start md:justify-end md:pt-24 md:p-6",
  center: "md:items-center md:justify-center md:p-6",
};

function buildRoundedCutoutMask(rect: SpotlightRect, radius = SPOTLIGHT_RADIUS): {
  maskImage: string;
  borderRadius: number;
} {
  const { left: x, top: y, width: w, height: h, vw, vh } = rect;
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  const outer = `M0 0 H${vw} V${vh} H0 Z`;
  const inner = `M${x + r} ${y} H${x + w - r} A${r} ${r} 0 0 1 ${x + w} ${y + r} V${y + h - r} A${r} ${r} 0 0 1 ${x + w - r} ${y + h} H${x + r} A${r} ${r} 0 0 1 ${x} ${y + h - r} V${y + r} A${r} ${r} 0 0 1 ${x + r} ${y} Z`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${vw} ${vh}"><path fill="#000" fill-rule="evenodd" d="${outer} ${inner}"/></svg>`;
  return {
    maskImage: `url("data:image/svg+xml,${encodeURIComponent(svg)}")`,
    borderRadius: r,
  };
}

function resolvePlacement(
  anchor: OnboardingStep["anchor"],
  activeRect: SpotlightRect | null,
): { placement: "top" | "bottom" | "center"; mobileClass: string } {
  if (anchor === "center") {
    return {
      placement: "center",
      mobileClass: "items-center justify-center p-4",
    };
  }

  if (activeRect && activeRect.vh > 0) {
    const targetCenterY = activeRect.top + activeRect.height / 2;
    if (targetCenterY > activeRect.vh * 0.48) {
      return {
        placement: "top",
        mobileClass: "items-start justify-center p-3 pt-4",
      };
    }
    return {
      placement: "bottom",
      mobileClass: "items-end justify-center p-3 pb-5",
    };
  }

  if (anchor === "bottom-left" || anchor === "bottom-right") {
    return {
      placement: "top",
      mobileClass: "items-start justify-center p-3 pt-4",
    };
  }

  return {
    placement: "bottom",
    mobileClass: "items-end justify-center p-3 pb-5",
  };
}

function measureStepSpotlight(step: OnboardingStep): SpotlightRect | null {
  if (typeof document === "undefined" || typeof window === "undefined") {
    return null;
  }

  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const boxes: DOMRect[] = [];

  if (step.id === "markers") {
    for (const selector of step.targetSelectors) {
      const el = document.querySelector(selector);
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          boxes.push(rect);
          break;
        }
      }
    }
  } else {
    for (const selector of step.targetSelectors) {
      const el = document.querySelector(selector);
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          boxes.push(rect);
        }
      }
    }
  }

  if (boxes.length === 0) {
    if (step.fallbackCenterWindow && vw > 0 && vh > 0) {
      const size = Math.min(260, vw - 32, vh - 32);
      return {
        left: Math.max(0, (vw - size) / 2),
        top: Math.max(0, (vh - size) / 2),
        width: size,
        height: size,
        vw,
        vh,
      };
    }
    return null;
  }

  const minLeft = Math.min(...boxes.map((b) => b.left));
  const minTop = Math.min(...boxes.map((b) => b.top));
  const maxRight = Math.max(...boxes.map((b) => b.right));
  const maxBottom = Math.max(...boxes.map((b) => b.bottom));

  const left = Math.max(0, minLeft - SPOTLIGHT_PADDING);
  const top = Math.max(0, minTop - SPOTLIGHT_PADDING);
  const right = Math.min(vw, maxRight + SPOTLIGHT_PADDING);
  const bottom = Math.min(vh, maxBottom + SPOTLIGHT_PADDING);

  const width = right - left;
  const height = bottom - top;
  if (width <= 0 || height <= 0) {
    return null;
  }

  return { left, top, width, height, vw, vh };
}

export function OnboardingTour({
  phase,
  stepIndex,
  onStartTour,
  onSkip,
  onNextStep,
  onPrevStep,
  onFinish,
}: OnboardingTourProps) {
  const welcomeTitleId = useId();
  const tourTitleId = useId();
  const startTourButtonRef = useRef<HTMLButtonElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [spotlightRect, setSpotlightRect] = useState<SpotlightRect | null>(null);
  const [clickHandRect, setClickHandRect] = useState<SpotlightRect | null>(null);
  const [isAudioMuted, setIsAudioMuted] = useState(false);
  const isAudioMutedRef = useRef(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);

  useFocusRestore(phase === "welcome", startTourButtonRef);

  const safeIndex = Math.max(0, Math.min(stepIndex, ONBOARDING_STEPS.length - 1));
  const currentStep = ONBOARDING_STEPS[safeIndex];

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    if (phase !== "tour") {
      audio.pause();
      return;
    }

    if (isAudioMutedRef.current) {
      audio.pause();
      return;
    }

    audio.currentTime = 0;
    const playPromise = audio.play?.();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {});
    }

    return () => {
      audio.pause();
    };
  }, [phase, currentStep.audioSrc]);

  const handleToggleAudio = () => {
    const audio = audioRef.current;
    if (isAudioMuted || !isAudioPlaying) {
      isAudioMutedRef.current = false;
      setIsAudioMuted(false);
      if (audio) {
        if (audio.ended) {
          audio.currentTime = 0;
        }
        const playPromise = audio.play?.();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {});
        }
      }
      return;
    }

    isAudioMutedRef.current = true;
    setIsAudioMuted(true);
    audio?.pause();
  };

  useEffect(() => {
    if (phase !== "tour") {
      return;
    }

    const updateRect = () => {
      setSpotlightRect(measureStepSpotlight(currentStep));
      if (currentStep.clickHandSelector && typeof document !== "undefined") {
        const handEl = document.querySelector(currentStep.clickHandSelector);
        const rect = handEl?.getBoundingClientRect();
        if (rect && rect.width > 0 && rect.height > 0) {
          setClickHandRect({
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
            vw: window.innerWidth,
            vh: window.innerHeight,
          });
          return;
        }
      }
      setClickHandRect(null);
    };

    const rafId = window.requestAnimationFrame(updateRect);
    const intervalId = window.setInterval(updateRect, 200);
    window.addEventListener("resize", updateRect);
    window.addEventListener("scroll", updateRect, true);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearInterval(intervalId);
      window.removeEventListener("resize", updateRect);
      window.removeEventListener("scroll", updateRect, true);
    };
  }, [phase, currentStep]);

  if (phase === "closed") {
    return null;
  }

  if (phase === "welcome") {
    return (
      <div
        data-testid="onboarding-welcome-backdrop"
        className="animate-tv-backdrop fixed inset-0 z-50 flex items-center justify-center bg-tv-purple-deep/55 p-4 backdrop-blur-sm"
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={welcomeTitleId}
          data-testid="onboarding-welcome-dialog"
          className="animate-tv-dialog relative flex max-h-[92dvh] w-full max-w-xl flex-col gap-5 overflow-y-auto rounded-3xl border-2 border-tv-purple-deep bg-tv-cream-mint p-6 text-tv-purple-deep shadow-2xl sm:p-8"
        >
          <div className="space-y-2 text-center sm:text-left">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-tv-purple-deep/25 bg-tv-cream-butter px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-tv-purple-deep">
              <Sparkles className="h-3.5 w-3.5 text-tv-coral" aria-hidden="true" />
              <span>Bem-vinda</span>
            </span>

            <h2
              id={welcomeTitleId}
              className="text-2xl font-extrabold leading-tight tracking-tight text-tv-purple-deep sm:text-3xl"
            >
              Tecendo Vozes
            </h2>
            <p className="text-sm font-bold text-tv-purple-dark">
              Belo Jardim por Elas
            </p>
          </div>

          <div className="space-y-2.5 rounded-2xl border border-tv-lavender/80 bg-tv-cream-warm/90 p-4 text-sm leading-relaxed text-tv-purple-deep">
            <p>
              O <strong>Tecendo Vozes: Belo Jardim por Elas</strong> é uma iniciativa de
              extensão tecnológica, pesquisa social e valorização cultural da EREM
              Professora Maria Galvão, em parceria com o Núcleo de Gênero e o Centro
              Cultural Vaca Profana, com fomento da FACEPE.
            </p>
            <p className="text-tv-purple-dark">
              Aqui você encontra histórias de mulheres belo-jardinenses e a localização
              de espaços de saúde, acolhimento, cultura e proteção no município — com
              navegação anônima e zero rastreamento.
            </p>
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row-reverse">
            <button
              ref={startTourButtonRef}
              type="button"
              onClick={onStartTour}
              className="inline-flex min-h-11 min-w-11 flex-1 items-center justify-center gap-2 rounded-xl border-2 border-tv-purple-deep bg-tv-purple-deep px-4 py-3 text-sm font-bold text-tv-cream-mint shadow-sm transition-colors hover:bg-tv-purple-dark"
            >
              <Compass className="h-4 w-4 shrink-0 text-tv-amber" aria-hidden="true" />
              <span>Conhecer o mapa com guia</span>
            </button>

            <button
              type="button"
              onClick={onSkip}
              className="inline-flex min-h-11 min-w-11 flex-1 items-center justify-center rounded-xl border-2 border-tv-purple-deep bg-tv-cream-warm px-4 py-3 text-sm font-bold text-tv-purple-deep shadow-xs transition-colors hover:bg-tv-cream-butter"
            >
              Pular e explorar agora
            </button>
          </div>
        </div>
      </div>
    );
  }

  const activeRect = phase === "tour" ? spotlightRect : null;
  const cutoutMask = activeRect ? buildRoundedCutoutMask(activeRect) : null;
  const { placement, mobileClass } = resolvePlacement(currentStep.anchor, activeRect);
  const isFirst = safeIndex === 0;
  const isLast = safeIndex === ONBOARDING_STEPS.length - 1;
  const allowSpotlightInteraction = Boolean(
    currentStep.showClickHand ||
      currentStep.interactiveMarker ||
      currentStep.allowInteraction,
  );

  return (
    <>
      {activeRect && cutoutMask ? (
        <>
          <div
            data-testid="onboarding-spotlight-overlay"
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-40 bg-tv-purple-deep/45 backdrop-blur-sm transition-all duration-300"
            style={{
              maskImage: cutoutMask.maskImage,
              WebkitMaskImage: cutoutMask.maskImage,
              maskSize: "100% 100%",
              WebkitMaskSize: "100% 100%",
              maskRepeat: "no-repeat",
              WebkitMaskRepeat: "no-repeat",
            }}
          />
          <div
            data-testid="onboarding-interaction-blockers"
            aria-hidden="true"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
          >
            {allowSpotlightInteraction ? (
              <>
                <div
                  data-testid="onboarding-blocker-top"
                  className="pointer-events-auto fixed inset-x-0 top-0 z-[64] touch-none"
                  style={{ height: `${activeRect.top}px` }}
                />
                <div
                  data-testid="onboarding-blocker-bottom"
                  className="pointer-events-auto fixed inset-x-0 bottom-0 z-[64] touch-none"
                  style={{ top: `${activeRect.top + activeRect.height}px` }}
                />
                <div
                  data-testid="onboarding-blocker-left"
                  className="pointer-events-auto fixed left-0 z-[64] touch-none"
                  style={{
                    top: `${activeRect.top}px`,
                    width: `${activeRect.left}px`,
                    height: `${activeRect.height}px`,
                  }}
                />
                <div
                  data-testid="onboarding-blocker-right"
                  className="pointer-events-auto fixed right-0 z-[64] touch-none"
                  style={{
                    top: `${activeRect.top}px`,
                    left: `${activeRect.left + activeRect.width}px`,
                    height: `${activeRect.height}px`,
                  }}
                />
              </>
            ) : (
              <div
                data-testid="onboarding-blocker-full"
                className="pointer-events-auto fixed inset-0 z-[64] touch-none"
              />
            )}
          </div>
          <div
            data-testid="onboarding-spotlight-ring"
            aria-hidden="true"
            className="pointer-events-none fixed z-[65] border-2 border-tv-amber shadow-[0_0_0_2px_rgba(62,27,69,0.45)] transition-all duration-300"
            style={{
              top: `${activeRect.top}px`,
              left: `${activeRect.left}px`,
              width: `${activeRect.width}px`,
              height: `${activeRect.height}px`,
              borderRadius: `${cutoutMask.borderRadius}px`,
            }}
          />
          {currentStep.showClickHand ? (() => {
            const targetHandRect = clickHandRect ?? activeRect;
            return (
              <div
                data-testid="onboarding-click-hand"
                aria-hidden="true"
                className="pointer-events-none fixed z-[66] -translate-x-1/2 -translate-y-1/4"
                style={{
                  top: `${Math.min(
                    (typeof window !== "undefined" ? window.innerHeight : 768) - 28,
                    targetHandRect.top + targetHandRect.height * 0.65,
                  )}px`,
                  left: `${Math.min(
                    (typeof window !== "undefined" ? window.innerWidth : 1024) - 28,
                    targetHandRect.left + targetHandRect.width * 0.58,
                  )}px`,
                }}
              >
                <span className="animate-tv-hand-tap inline-flex h-10 w-10 items-center justify-center rounded-full border-2 border-tv-purple-deep bg-tv-cream-mint text-tv-coral shadow-lg">
                  <Pointer className="h-5 w-5" aria-hidden="true" />
                </span>
              </div>
            );
          })() : null}
        </>
      ) : (
        <div
          data-testid="onboarding-tour-backdrop"
          aria-hidden="true"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          className="pointer-events-auto fixed inset-0 z-[64] touch-none bg-tv-purple-deep/45 backdrop-blur-sm"
        />
      )}

      <div
        data-testid="onboarding-tour-layer"
        data-placement={placement}
        className={`pointer-events-none fixed inset-0 z-[70] flex ${mobileClass} ${DESKTOP_ANCHOR_CLASSES[currentStep.anchor]}`}
      >
        <div
          role="dialog"
          aria-modal="false"
          aria-labelledby={tourTitleId}
          data-testid="onboarding-tour-card"
          className="animate-tv-dialog pointer-events-auto flex w-full max-w-md flex-col gap-3 rounded-2xl border-2 border-tv-purple-deep bg-tv-cream-mint/98 p-4 text-tv-purple-deep shadow-2xl sm:p-5"
        >
          <audio
            ref={audioRef}
            src={currentStep.audioSrc}
            preload="auto"
            data-testid="onboarding-tour-audio"
            onPlay={() => setIsAudioPlaying(true)}
            onPause={() => setIsAudioPlaying(false)}
            onEnded={() => setIsAudioPlaying(false)}
          />

          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full border border-tv-purple-deep/25 bg-tv-cream-butter px-2.5 py-0.5 text-xs font-extrabold text-tv-purple-deep">
              Passo {safeIndex + 1} de {ONBOARDING_STEPS.length}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleToggleAudio}
                data-testid="onboarding-audio-toggle"
                aria-label={
                  isAudioMuted
                    ? "Ativar narração do tour"
                    : isAudioPlaying
                      ? "Pausar narração do tour"
                      : "Ouvir narração do tour"
                }
                aria-pressed={!isAudioMuted && isAudioPlaying}
                className="inline-flex min-h-11 min-w-11 items-center gap-1 rounded-full border border-tv-lavender bg-tv-cream-warm px-3 py-1.5 text-xs font-bold text-tv-purple-deep transition-colors hover:bg-tv-cream-butter"
              >
                {isAudioMuted ? (
                  <VolumeX className="h-3.5 w-3.5 shrink-0 text-tv-coral" aria-hidden="true" />
                ) : isAudioPlaying ? (
                  <Pause className="h-3.5 w-3.5 shrink-0 text-tv-purple-deep" aria-hidden="true" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5 shrink-0 text-tv-purple-deep" aria-hidden="true" />
                )}
                <span>{isAudioMuted ? "Sem áudio" : isAudioPlaying ? "Pausar" : "Ouvir"}</span>
              </button>

              <button
                type="button"
                onClick={onSkip}
                className="inline-flex min-h-11 min-w-11 items-center gap-1 rounded-full border border-tv-lavender bg-tv-cream-warm px-3 py-1.5 text-xs font-bold text-tv-purple-deep transition-colors hover:bg-tv-cream-butter"
              >
                <X className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Pular tutorial</span>
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <h2
              id={tourTitleId}
              className="text-base font-extrabold leading-snug text-tv-purple-deep sm:text-lg"
            >
              {currentStep.title}
            </h2>
            <p className="text-xs leading-relaxed text-tv-purple-dark sm:text-sm">
              {currentStep.text}
            </p>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            {!isFirst ? (
              <button
                type="button"
                onClick={onPrevStep}
                className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl border-2 border-tv-purple-deep bg-tv-cream-warm px-3.5 py-2 text-xs font-bold text-tv-purple-deep transition-colors hover:bg-tv-cream-butter sm:text-sm"
              >
                <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Voltar</span>
              </button>
            ) : (
              <span />
            )}

            {isLast ? (
              <button
                type="button"
                onClick={onFinish}
                className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl border-2 border-tv-purple-deep bg-tv-purple-deep px-4 py-2 text-xs font-bold text-tv-cream-mint shadow-xs transition-colors hover:bg-tv-purple-dark sm:text-sm"
              >
                <span>Começar a explorar</span>
                <ArrowRight className="h-4 w-4 shrink-0 text-tv-amber" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onNextStep}
                className="inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-xl border-2 border-tv-purple-deep bg-tv-purple-deep px-4 py-2 text-xs font-bold text-tv-cream-mint shadow-xs transition-colors hover:bg-tv-purple-dark sm:text-sm"
              >
                <span>Próximo</span>
                <ArrowRight className="h-4 w-4 shrink-0 text-tv-amber" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
