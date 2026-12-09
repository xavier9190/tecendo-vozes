"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { UnderConstructionModal } from "@/components/common/UnderConstructionModal";
import { MapOfflineFallback } from "@/components/emergency/MapOfflineFallback";
import { ThreeDotsMenu } from "@/components/emergency/ThreeDotsMenu";
import { MariaDaPenhaBookModal } from "@/components/maria-da-penha/MariaDaPenhaBookModal";
import { SelfDefenseModal } from "@/components/self-defense/SelfDefenseModal";
import {
  ONBOARDING_STEPS,
  OnboardingTour,
  type OnboardingPhase,
} from "@/components/onboarding/OnboardingTour";
import { PlaceDetailsModal } from "@/components/place/PlaceDetailsModal";
import { PlacePreview } from "@/components/place/PlacePreview";
import { SearchAndFilters } from "@/components/search/SearchAndFilters";
import type { LngLat, Local } from "@/lib/data/schema";
import {
  BELO_JARDIM_BOUNDS,
  BELO_JARDIM_CENTER,
  DEFAULT_ZOOM,
} from "@/lib/geo/belo-jardim";
import {
  hasSeenOnboardingInCache,
  markOnboardingSeenInCache,
} from "@/lib/onboarding-cache";
import { filterPlaces } from "@/lib/search/filter-places";
import type { CategoryId } from "@/lib/theme/categories";
import { BeloJardimMap, type MapViewport } from "./BeloJardimMap";
import { PernambucoMiniMap } from "./PernambucoMiniMap";

export interface MapShellSlotContext {
  places: readonly Local[];
  selectedPlace: Local | null;
  setSelectedPlace: (place: Local | null) => void;
  viewport: MapViewport;
  mapError: string | null;
  isMenuOpen: boolean;
  setIsMenuOpen: (open: boolean) => void;
}

export interface MapShellProps {
  places: readonly Local[];
  initialShowWelcome?: boolean;
  renderSearchAndListSlot?: (context: MapShellSlotContext) => ReactNode;
  renderPlaceDetailsSlot?: (context: MapShellSlotContext) => ReactNode;
  renderEmergencyMenuSlot?: (context: MapShellSlotContext) => ReactNode;
}

const INITIAL_VIEWPORT: MapViewport = {
  center: [BELO_JARDIM_CENTER[0], BELO_JARDIM_CENTER[1]],
  zoom: DEFAULT_ZOOM,
  bounds: [
    [BELO_JARDIM_BOUNDS[0][0], BELO_JARDIM_BOUNDS[0][1]],
    [BELO_JARDIM_BOUNDS[1][0], BELO_JARDIM_BOUNDS[1][1]],
  ],
};

const UNDER_CONSTRUCTION_TOPICS = {
  "defesa-pessoal": {
    title: "Defesa Pessoal",
    description:
      "Os materiais educativos e orientações da Oficina de Defesa Pessoal estão em construção e estarão disponíveis aqui em breve.",
  },
} as const;

type UnderConstructionTopic = keyof typeof UNDER_CONSTRUCTION_TOPICS;

export function MapShell({
  places,
  initialShowWelcome = false,
  renderSearchAndListSlot,
  renderPlaceDetailsSlot,
  renderEmergencyMenuSlot,
}: MapShellProps) {
  const [selectedPlace, setSelectedPlaceState] = useState<Local | null>(null);
  const [detailsPlaceId, setDetailsPlaceId] = useState<string | null>(null);
  const [viewport, setViewport] = useState<MapViewport>(INITIAL_VIEWPORT);
  const [mapError, setMapError] = useState<string | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState<boolean>(false);
  const [underConstructionTopic, setUnderConstructionTopic] =
    useState<UnderConstructionTopic | null>(null);
  const [isMariaDaPenhaOpen, setIsMariaDaPenhaOpen] = useState<boolean>(false);
  const [isSelfDefenseOpen, setIsSelfDefenseOpen] = useState<boolean>(false);
  const [onboardingPhase, setOnboardingPhase] = useState<OnboardingPhase>("closed");
  const [tourStepIndex, setTourStepIndex] = useState<number>(0);
  const [cameraTarget, setCameraTarget] = useState<{
    center: LngLat;
    zoom: number;
    key: number;
  } | null>(null);
  const [query, setQuery] = useState<string>("");
  const [selectedCategories, setSelectedCategories] = useState<Set<CategoryId>>(
    () => new Set(),
  );

  const featuredPlace = useMemo(
    () =>
      places.find((place) => place.id === "vaca-profana-centro-cultural") ??
      places[0] ??
      null,
    [places],
  );

  const setSelectedPlace = useCallback((place: Local | null) => {
    setSelectedPlaceState(place);
    setDetailsPlaceId((prev) => (place && prev === place.id ? prev : null));
  }, []);

  const moveCamera = useCallback((center: LngLat, zoom: number) => {
    setCameraTarget((prev) => ({
      center,
      zoom,
      key: (prev?.key ?? 0) + 1,
    }));
  }, []);

  const applyTourStep = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(nextIndex, ONBOARDING_STEPS.length - 1));
      setTourStepIndex(clamped);

      if (clamped === 0) {
        setDetailsPlaceId(null);
        setIsMenuOpen(false);
        setIsMariaDaPenhaOpen(false);
        setSelectedPlace(null);
        moveCamera(BELO_JARDIM_CENTER, DEFAULT_ZOOM);
      } else if (clamped === 1) {
        setDetailsPlaceId(null);
        setIsMenuOpen(false);
        setIsMariaDaPenhaOpen(false);
        setSelectedPlace(null);
        if (featuredPlace) {
          moveCamera(featuredPlace.coordinates, 15.5);
        }
      } else if (clamped === 2) {
        setDetailsPlaceId(null);
        setIsMenuOpen(false);
        setIsMariaDaPenhaOpen(false);
        if (featuredPlace) {
          setSelectedPlaceState((current) => current ?? featuredPlace);
        }
      } else if (clamped === 3) {
        setIsMenuOpen(false);
        setIsMariaDaPenhaOpen(false);
        const targetPlace = selectedPlace ?? featuredPlace;
        if (targetPlace) {
          setSelectedPlaceState(targetPlace);
          setDetailsPlaceId(targetPlace.id);
        }
      } else if (clamped === 4) {
        setDetailsPlaceId(null);
        setIsMenuOpen(false);
        setIsMariaDaPenhaOpen(false);
        setSelectedPlace(null);
        moveCamera(BELO_JARDIM_CENTER, DEFAULT_ZOOM);
      } else if (clamped === 5 || clamped === 6) {
        setDetailsPlaceId(null);
        setIsMenuOpen(false);
        setIsMariaDaPenhaOpen(false);
        setSelectedPlace(null);
      } else if (clamped === 7) {
        setDetailsPlaceId(null);
        setIsMenuOpen(false);
        setSelectedPlace(null);
        setIsMariaDaPenhaOpen(true);
      } else if (clamped === 8) {
        setDetailsPlaceId(null);
        setIsMenuOpen(false);
        setIsMariaDaPenhaOpen(false);
        setSelectedPlace(null);
      } else if (clamped === 9) {
        setDetailsPlaceId(null);
        setIsMariaDaPenhaOpen(false);
        setSelectedPlace(null);
        setIsMenuOpen(true);
      } else if (clamped === 10) {
        setDetailsPlaceId(null);
        setIsMenuOpen(false);
        setIsMariaDaPenhaOpen(false);
        setSelectedPlace(null);
      }
    },
    [featuredPlace, moveCamera, selectedPlace, setSelectedPlace],
  );

  useEffect(() => {
    if (!initialShowWelcome) {
      return;
    }

    let active = true;
    void hasSeenOnboardingInCache().then((seen) => {
      if (active && !seen) {
        setOnboardingPhase("welcome");
      }
    });

    return () => {
      active = false;
    };
  }, [initialShowWelcome]);

  const handleStartTour = useCallback(() => {
    void markOnboardingSeenInCache();
    setIsMenuOpen(false);
    setUnderConstructionTopic(null);
    setIsMariaDaPenhaOpen(false);
    setIsSelfDefenseOpen(false);
    setOnboardingPhase("tour");
    applyTourStep(0);
  }, [applyTourStep]);

  const handleCloseOnboarding = useCallback(() => {
    void markOnboardingSeenInCache();
    setOnboardingPhase("closed");
    setTourStepIndex(0);
    setIsMenuOpen(false);
    setIsMariaDaPenhaOpen(false);
    setSelectedPlace(null);
    setDetailsPlaceId(null);
    moveCamera(BELO_JARDIM_CENTER, DEFAULT_ZOOM);
  }, [moveCamera, setSelectedPlace]);

  const handleMapSelectPlace = useCallback(
    (place: Local) => {
      setSelectedPlace(place);
      if (onboardingPhase === "tour" && tourStepIndex === 1) {
        setTourStepIndex(2);
      }
    },
    [onboardingPhase, tourStepIndex, setSelectedPlace],
  );

  const isDetailsOpen = Boolean(selectedPlace && detailsPlaceId === selectedPlace.id);

  const filteredPlaces = useMemo(
    () => filterPlaces(places, { query, selectedCategories }),
    [places, query, selectedCategories],
  );

  const handleToggleCategory = (categoryId: CategoryId) => {
    setSelectedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(categoryId)) {
        next.delete(categoryId);
      } else {
        next.add(categoryId);
      }
      return next;
    });
  };

  // Single centralized Escape handler closing strictly one layer at a time:
  // PlaceDetailsModal -> UnderConstructionModal -> ThreeDotsMenu -> PlacePreview
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") {
        return;
      }
      if (isDetailsOpen) {
        event.preventDefault();
        setDetailsPlaceId(null);
        return;
      }
      if (isMariaDaPenhaOpen) {
        event.preventDefault();
        setIsMariaDaPenhaOpen(false);
        return;
      }
      if (isSelfDefenseOpen) {
        event.preventDefault();
        setIsSelfDefenseOpen(false);
        return;
      }
      if (underConstructionTopic) {
        event.preventDefault();
        setUnderConstructionTopic(null);
        return;
      }
      if (onboardingPhase !== "closed") {
        event.preventDefault();
        handleCloseOnboarding();
        return;
      }
      if (isMenuOpen) {
        event.preventDefault();
        setIsMenuOpen(false);
        return;
      }
      if (selectedPlace) {
        event.preventDefault();
        setSelectedPlace(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isDetailsOpen,
    isMariaDaPenhaOpen,
    isSelfDefenseOpen,
    underConstructionTopic,
    onboardingPhase,
    handleCloseOnboarding,
    isMenuOpen,
    selectedPlace,
    setSelectedPlace,
  ]);

  const slotContext: MapShellSlotContext = {
    places: filteredPlaces,
    selectedPlace,
    setSelectedPlace,
    viewport,
    mapError,
    isMenuOpen,
    setIsMenuOpen,
  };

  const hideMobileCornerOverlays = Boolean(selectedPlace) || isMenuOpen;

  const searchAndFilters = (
    <SearchAndFilters
      query={query}
      onQueryChange={setQuery}
      selectedCategories={selectedCategories}
      onToggleCategory={handleToggleCategory}
      suggestions={filteredPlaces}
      onSelectSuggestion={(place) => {
        setSelectedPlace(place);
        moveCamera(place.coordinates, Math.max(viewport.zoom, 15));
      }}
    />
  );

  const activeTopic = underConstructionTopic
    ? UNDER_CONSTRUCTION_TOPICS[underConstructionTopic]
    : null;

  const placePreviewNode = renderPlaceDetailsSlot ? (
    renderPlaceDetailsSlot(slotContext)
  ) : selectedPlace ? (
    <PlacePreview
      key={selectedPlace.id}
      place={selectedPlace}
      onClose={() => setSelectedPlace(null)}
      onOpenDetails={(place) => {
        setDetailsPlaceId(place.id);
        if (onboardingPhase === "tour" && tourStepIndex === 2) {
          setTourStepIndex(3);
        }
      }}
      handleEscape={false}
    />
  ) : null;

  return (
    <main
      id="conteudo-principal"
      data-map-error={mapError ? "true" : "false"}
      className="relative h-dvh w-full overflow-hidden bg-tv-cream-warm text-tv-purple-deep"
    >
      <h1 className="sr-only">
        Tecendo Vozes — Mapa Local para Mulheres em Belo Jardim – PE
      </h1>

      {/* Interactive Map Layer (gradually blurred when Three Dots menu is open) */}
      <div
        className={`h-full w-full transition-all duration-300 ease-out ${
          isMenuOpen ? "pointer-events-none blur-sm" : ""
        }`}
      >
        <BeloJardimMap
          places={filteredPlaces}
          selectedPlaceId={selectedPlace?.id ?? null}
          onSelectPlace={handleMapSelectPlace}
          onViewportChange={setViewport}
          onMapError={(error) => setMapError(error.message)}
          onOpenSelfDefense={() => setIsSelfDefenseOpen(true)}
          onOpenMariaDaPenha={() => {
            setIsMariaDaPenhaOpen(true);
            if (onboardingPhase === "tour" && tourStepIndex === 6) {
              setTourStepIndex(7);
            }
          }}
          cameraTarget={cameraTarget}
        />
      </div>

      {/* Shared Left Column (SearchAndFilters -> PlacePreview -> PernambucoMiniMap) */}
      <div className="pointer-events-none absolute inset-y-0 left-0 right-0 flex flex-col gap-3 p-3 md:right-auto md:w-[calc(clamp(340px,32vw,420px)+2rem)] md:p-4">
        {renderSearchAndListSlot ? renderSearchAndListSlot(slotContext) : searchAndFilters}

        <div className="pointer-events-none flex min-h-0 flex-1 flex-col items-start">
          {placePreviewNode}
        </div>

        <div
          className={`pointer-events-none z-20 shrink-0 self-start ${
            hideMobileCornerOverlays ? "hidden md:block" : "block"
          } ${
            selectedPlace
              ? "md:fixed md:bottom-3 md:left-[calc(clamp(340px,32vw,420px)+2rem)]"
              : "relative"
          }`}
        >
          <PernambucoMiniMap center={viewport.center} />
        </div>
      </div>

      {/* Full Details Dialog rendered at top level so z-50 is never trapped by sibling stacking contexts */}
      {!renderPlaceDetailsSlot && selectedPlace ? (
        <PlaceDetailsModal
          place={selectedPlace}
          isOpen={isDetailsOpen}
          onClose={() => setDetailsPlaceId(null)}
          handleEscape={false}
        />
      ) : null}

      <MariaDaPenhaBookModal
        isOpen={isMariaDaPenhaOpen}
        onClose={() => setIsMariaDaPenhaOpen(false)}
        handleEscape={false}
      />

      <SelfDefenseModal
        isOpen={isSelfDefenseOpen}
        onClose={() => setIsSelfDefenseOpen(false)}
        handleEscape={false}
      />

      <UnderConstructionModal
        isOpen={Boolean(activeTopic)}
        title={activeTopic?.title ?? ""}
        description={activeTopic?.description ?? ""}
        onClose={() => setUnderConstructionTopic(null)}
        handleEscape={false}
      />

      {/* Bottom-right Three Dots Menu (with backdrop blur) & Offline Fallback */}
      {renderEmergencyMenuSlot ? (
        renderEmergencyMenuSlot(slotContext)
      ) : (
        <>
          {mapError ? <MapOfflineFallback errorMessage={mapError} /> : null}
          <ThreeDotsMenu
            isOpen={isMenuOpen}
            onOpenChange={(open) => {
              setIsMenuOpen(open);
              if (open && onboardingPhase === "tour" && tourStepIndex === 8) {
                setTourStepIndex(9);
              }
            }}
            onRestartTour={handleStartTour}
            hideTriggerOnMobile={Boolean(selectedPlace)}
            handleEscape={false}
          />
        </>
      )}

      <OnboardingTour
        phase={onboardingPhase}
        stepIndex={tourStepIndex}
        onStartTour={handleStartTour}
        onSkip={handleCloseOnboarding}
        onNextStep={() => applyTourStep(tourStepIndex + 1)}
        onPrevStep={() => applyTourStep(tourStepIndex - 1)}
        onFinish={handleCloseOnboarding}
      />
    </main>
  );
}
