import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { Local } from "@/lib/data/schema";

const { mapInstances, MockMap, MockMarker } = vi.hoisted(() => {
  type Handler = (event?: unknown) => void;
  const instances: InstanceType<typeof HoistedMockMap>[] = [];

  class HoistedMockMarker {
    element: HTMLElement;
    constructor(options?: { element?: HTMLElement }) {
      this.element = options?.element ?? document.createElement("div");
    }
    getElement() {
      return this.element;
    }
    setLngLat() {
      return this;
    }
    addTo(map: HoistedMockMap) {
      map.getContainer().appendChild(this.element);
      return this;
    }
    remove() {
      this.element.remove();
    }
  }

  class HoistedMockMap {
    container: HTMLElement;
    listeners = new Map<string, Set<Handler>>();
    center: [number, number] = [-36.424, -8.3358];
    unclusteredFeatures: Array<Record<string, unknown>> = [];

    sources = new Map<string, { data?: { features?: Array<{ properties?: { id?: string } }> }; setData: ReturnType<typeof vi.fn> }>();

    constructor(options: { container: HTMLElement }) {
      this.container = options.container;
      instances.push(this);
    }
    getContainer() {
      return this.container;
    }
    on(event: string, layerOrHandler: string | Handler, maybeHandler?: Handler) {
      if (typeof layerOrHandler === "function") {
        if (!this.listeners.has(event)) {
          this.listeners.set(event, new Set());
        }
        this.listeners.get(event)!.add(layerOrHandler);
      }
      void maybeHandler;
      return this;
    }
    off(event: string, handler: Handler) {
      this.listeners.get(event)?.delete(handler);
      return this;
    }
    emit(event: string, payload?: unknown) {
      for (const handler of this.listeners.get(event) ?? []) {
        handler(payload);
      }
    }
    addSource = vi.fn((id: string, spec: { data?: { features?: Array<{ properties?: { id?: string } }> } }) => {
      const entry = {
        data: spec.data,
        setData: vi.fn((nextData: { features?: Array<{ properties?: { id?: string } }> }) => {
          entry.data = nextData;
        }),
      };
      this.sources.set(id, entry);
      return this;
    });
    getSource = vi.fn((id: string) => this.sources.get(id));
    addLayer = vi.fn();
    getLayer = vi.fn(() => ({ id: "locais-unclustered-point" }));
    setStyle = vi.fn();
    queryRenderedFeatures = () => {
      const sourceData = this.sources.get("tecendo-locais")?.data;
      const activeIds = new Set(
        (sourceData?.features ?? [])
          .map((feature) => feature.properties?.id)
          .filter((id): id is string => typeof id === "string"),
      );
      if (activeIds.size === 0 && sourceData) {
        return [];
      }
      return activeIds.size > 0
        ? this.unclusteredFeatures.filter((feature) =>
            activeIds.has((feature.properties as { id?: string })?.id ?? ""),
          )
        : this.unclusteredFeatures;
    };
    easeTo = vi.fn();
    getCenter = () => ({ lng: this.center[0], lat: this.center[1] });
    getZoom = () => 13;
    getBounds = () => ({
      getWest: () => -36.62,
      getSouth: () => -8.52,
      getEast: () => -36.22,
      getNorth: () => -8.15,
    });
    getCanvas = () => ({ style: { cursor: "" } });
    remove = vi.fn();
  }

  return {
    mapInstances: instances,
    MockMap: HoistedMockMap,
    MockMarker: HoistedMockMarker,
  };
});

vi.mock("maplibre-gl", () => ({
  default: {
    Map: MockMap,
    Marker: MockMarker,
    addProtocol: vi.fn(),
    setWorkerUrl: vi.fn(),
  },
  Map: MockMap,
  Marker: MockMarker,
  addProtocol: vi.fn(),
  setWorkerUrl: vi.fn(),
}));

vi.mock("pmtiles", () => ({
  Protocol: class MockProtocol {
    tile = vi.fn();
  },
}));

import { MapShell } from "./MapShell";

const SAMPLE_PLACES: Local[] = [
  {
    id: "ubs-centro",
    nome: "UBS Centro — Saúde da Mulher",
    categoria: "saude",
    descricaoCurta: "Atendimento de saúde integral da mulher.",
    distrito: "Sede",
    endereco: "Rua Coronel Antônio Marinho, 145",
    coordinates: [-36.424, -8.3358],
  },
];

beforeEach(() => {
  mapInstances.length = 0;
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("MapShell integration", () => {
  it("synchronizes map viewport movements with PernambucoMiniMap", async () => {
    render(<MapShell places={SAMPLE_PLACES} />);
    const map = mapInstances[0];
    map.emit("load");

    const initialDot = screen.getByTestId("minimap-marker-dot");
    const initialCx = Number(initialDot.getAttribute("cx"));

    map.center = [-36.35, -8.25];
    map.emit("moveend");

    await waitFor(() => {
      const updatedDot = screen.getByTestId("minimap-marker-dot");
      expect(Number(updatedDot.getAttribute("cx"))).toBeGreaterThan(initialCx);
    });
  });

  it("tracks selectedPlace for slot consumers and clears selection on Escape", async () => {
    render(
      <MapShell
        places={SAMPLE_PLACES}
        renderPlaceDetailsSlot={({ selectedPlace }) =>
          selectedPlace ? <div data-testid="selected-place">{selectedPlace.nome}</div> : null
        }
      />,
    );

    const map = mapInstances[0];
    map.unclusteredFeatures = [
      {
        type: "Feature",
        geometry: { type: "Point", coordinates: SAMPLE_PLACES[0].coordinates },
        properties: { id: SAMPLE_PLACES[0].id },
      },
    ];
    map.emit("load");

    const marker = await screen.findByTestId("map-marker-ubs-centro");
    fireEvent.click(marker);

    expect(screen.getByTestId("selected-place")).toHaveTextContent(
      "UBS Centro — Saúde da Mulher",
    );

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByTestId("selected-place")).not.toBeInTheDocument();
  });

  it("renders default PlacePreview and PlaceDetailsModal on marker selection and closes modal before preview on Escape", async () => {
    render(<MapShell places={SAMPLE_PLACES} />);

    const map = mapInstances[0];
    map.unclusteredFeatures = [
      {
        type: "Feature",
        geometry: { type: "Point", coordinates: SAMPLE_PLACES[0].coordinates },
        properties: { id: SAMPLE_PLACES[0].id },
      },
    ];
    map.emit("load");

    const marker = await screen.findByTestId("map-marker-ubs-centro");
    marker.focus();
    fireEvent.click(marker);

    // Default PlacePreview opens
    expect(
      screen.getByRole("region", {
        name: /pré-visualização de ubs centro/i,
      }),
    ).toBeInTheDocument();

    // Open PlaceDetailsModal via "Conhecer mais"
    const detailsBtn = screen.getByRole("button", { name: /conhecer mais/i });
    detailsBtn.focus();
    fireEvent.click(detailsBtn);

    expect(screen.getByRole("dialog")).toBeInTheDocument();

    // First Escape closes only PlaceDetailsModal, keeping PlacePreview open and restoring focus to "Conhecer mais"
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(
      screen.getByRole("region", {
        name: /pré-visualização de ubs centro/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /conhecer mais/i })).toHaveFocus();

    // Second Escape closes PlacePreview and restores focus to marker
    fireEvent.keyDown(window, { key: "Escape" });
    expect(
      screen.queryByRole("region", {
        name: /pré-visualização de ubs centro/i,
      }),
    ).not.toBeInTheDocument();
    expect(screen.getByTestId("map-marker-ubs-centro")).toHaveFocus();
  });

  it("renders default #7 ThreeDotsMenu without floating EmergencyBar on map, blurring map when menu opens and closing on Escape", () => {
    render(<MapShell places={SAMPLE_PLACES} />);

    const trigger = screen.getByRole("button", {
      name: "Abrir menu de informações e denúncia",
    });
    expect(trigger).toBeInTheDocument();
    expect(screen.queryByTestId("emergency-bar")).not.toBeInTheDocument();

    fireEvent.click(trigger);
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /sobre nós/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /denuncie/i })).toBeInTheDocument();

    const mapCanvasWrapper = screen.getByTestId("belo-jardim-map-canvas").parentElement
      ?.parentElement;
    expect(mapCanvasWrapper?.className).toContain("blur-sm");

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("closes only ThreeDotsMenu on first Escape when opened over PlacePreview, keeping PlacePreview open until second Escape", async () => {
    render(<MapShell places={SAMPLE_PLACES} />);
    const map = mapInstances[0];
    map.unclusteredFeatures = [
      {
        type: "Feature",
        geometry: { type: "Point", coordinates: SAMPLE_PLACES[0].coordinates },
        properties: { id: SAMPLE_PLACES[0].id },
      },
    ];
    map.emit("load");

    const marker = await screen.findByTestId("map-marker-ubs-centro");
    marker.focus();
    fireEvent.click(marker);

    const preview = screen.getByRole("region", {
      name: /pré-visualização de ubs centro/i,
    });
    expect(preview).toBeInTheDocument();

    const trigger = screen.getByTestId("three-dots-trigger");
    trigger.focus();
    fireEvent.click(trigger);
    expect(screen.getByRole("dialog", { name: /menu de informações e denúncia/i })).toBeInTheDocument();

    // First Escape closes ONLY ThreeDotsMenu; PlacePreview remains open
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
    expect(
      screen.getByRole("region", { name: /pré-visualização de ubs centro/i }),
    ).toBeInTheDocument();

    // Second Escape closes PlacePreview
    fireEvent.keyDown(window, { key: "Escape" });
    expect(
      screen.queryByRole("region", { name: /pré-visualização de ubs centro/i }),
    ).not.toBeInTheDocument();
  });

  it("shows MapOfflineFallback with EmergencyBar on map error without rendering it during normal map usage", async () => {
    render(<MapShell places={SAMPLE_PLACES} />);
    const map = mapInstances[0];
    map.emit("error", { error: new Error("Sem conexão") });

    const fallback = await screen.findByTestId("map-offline-fallback");
    expect(fallback).toBeInTheDocument();
    expect(fallback).toHaveTextContent("Sem conexão");
    expect(screen.getAllByTestId("emergency-bar")).toHaveLength(1);
    expect(within(fallback).queryByRole("button", { name: /visão em lista/i })).not.toBeInTheDocument();
  });

  it("honors a custom renderEmergencyMenuSlot when provided", () => {
    render(
      <MapShell
        places={SAMPLE_PLACES}
        renderEmergencyMenuSlot={() => <div data-testid="custom-slot-7">Custom</div>}
      />,
    );

    expect(screen.getByTestId("custom-slot-7")).toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Abrir menu de informações e denúncia" }),
    ).not.toBeInTheDocument();
  });
});

const MULTI_PLACES: Local[] = [
  ...SAMPLE_PLACES,
  {
    id: "cram-protecao",
    nome: "Centro de Referência de Atendimento à Mulher (CRAM)",
    categoria: "protecao-apoio",
    descricaoCurta: "Acolhimento psicossocial e orientação jurídica.",
    distrito: "Sede",
    endereco: "Rua Pedro Firmino, 88",
    coordinates: [-36.4292, -8.3298],
  },
  {
    id: "casa-artesas-agua-fria",
    nome: "Casa das Artesãs de Água Fria",
    categoria: "artesanato",
    descricaoCurta: "Associação de bordado manual e cerâmica.",
    distrito: "Água Fria",
    endereco: "Rua da Matriz, 32",
    coordinates: [-36.3554, -8.3852],
  },
];

describe("MapShell search and category filters", () => {
  it("synchronizes accent-insensitive search and multi-select category filters across map markers without result counter or list view", async () => {
    const user = userEvent.setup();
    render(<MapShell places={MULTI_PLACES} />);

    expect(screen.queryByText(/locais encontrados/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /visão em lista/i })).not.toBeInTheDocument();

    const map = mapInstances[0];
    map.unclusteredFeatures = MULTI_PLACES.map((place) => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: place.coordinates },
      properties: { id: place.id },
    }));
    map.emit("load");

    expect(await screen.findByTestId("map-marker-ubs-centro")).toBeInTheDocument();
    expect(screen.getByTestId("map-marker-cram-protecao")).toBeInTheDocument();
    expect(screen.getByTestId("map-marker-casa-artesas-agua-fria")).toBeInTheDocument();

    // Multi-select categories: Saúde + Artesanato
    await user.click(screen.getByRole("button", { name: "Saúde" }));
    await user.click(screen.getByRole("button", { name: "Artesanato" }));

    expect(screen.getByRole("button", { name: "Saúde" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Artesanato" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );

    await waitFor(() => {
      expect(screen.getByTestId("map-marker-ubs-centro")).toBeInTheDocument();
      expect(screen.getByTestId("map-marker-casa-artesas-agua-fria")).toBeInTheDocument();
      expect(screen.queryByTestId("map-marker-cram-protecao")).not.toBeInTheDocument();
    });

    // Accent- and case-insensitive search narrows map markers
    const searchInput = screen.getByRole("searchbox", { name: /buscar locais por nome/i });
    await user.type(searchInput, "agua fria");

    await waitFor(() => {
      expect(screen.getByTestId("map-marker-casa-artesas-agua-fria")).toBeInTheDocument();
      expect(screen.queryByTestId("map-marker-ubs-centro")).not.toBeInTheDocument();
    });
  });

  it("performs zero network requests, zero storage reads/writes, and zero URL mutations during search and filtering", async () => {
    const user = userEvent.setup();
    const fetchSpy = vi.spyOn(globalThis, "fetch");
    const xhrOpenSpy = vi.spyOn(window.XMLHttpRequest.prototype, "open");
    const setItemSpy = vi.spyOn(Storage.prototype, "setItem");
    const getItemSpy = vi.spyOn(Storage.prototype, "getItem");
    const pushStateSpy = vi.spyOn(window.history, "pushState");
    const replaceStateSpy = vi.spyOn(window.history, "replaceState");
    const initialHref = window.location.href;

    render(<MapShell places={MULTI_PLACES} />);

    const searchInput = screen.getByRole("searchbox", { name: /buscar locais por nome/i });
    await user.type(searchInput, "Saude");
    await user.click(screen.getByRole("button", { name: "Saúde" }));
    await user.click(screen.getByRole("button", { name: /limpar busca/i }));

    expect(fetchSpy).not.toHaveBeenCalled();
    expect(xhrOpenSpy).not.toHaveBeenCalled();
    expect(setItemSpy).not.toHaveBeenCalled();
    expect(getItemSpy).not.toHaveBeenCalled();
    expect(pushStateSpy).not.toHaveBeenCalled();
    expect(replaceStateSpy).not.toHaveBeenCalled();
    expect(window.location.href).toBe(initialHref);
  });

  it("opens the SelfDefenseModal with 10 videos when clicking 'Defesa Pessoal' and closes on Escape", async () => {
    const user = userEvent.setup();
    render(<MapShell places={MULTI_PLACES} />);

    await user.click(screen.getByRole("button", { name: "Defesa Pessoal" }));

    const dialog = screen.getByTestId("self-defense-dialog");
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveTextContent(/oficina de defesa pessoal/i);
    expect(screen.getAllByTestId("self-defense-video-card")).toHaveLength(10);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByTestId("self-defense-dialog")).not.toBeInTheDocument();
  });

  it("opens the Maria da Penha book modal when clicking 'Maria da Penha' and closes on Escape", async () => {
    const user = userEvent.setup();
    render(<MapShell places={MULTI_PLACES} />);

    await user.click(screen.getByRole("button", { name: "Maria da Penha" }));

    const dialog = screen.getByTestId("maria-da-penha-book-dialog");
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveTextContent(/cartilha lei maria da penha/i);
    expect(screen.getByTestId("book-page-indicator")).toHaveTextContent("Página 1 de 10");

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByTestId("maria-da-penha-book-dialog")).not.toBeInTheDocument();
  });

  it("shows welcome dialog when initialShowWelcome is true, supports skipping, restarting via 'Rever tour', and advancing on marker click without writing client storage", async () => {
    const user = userEvent.setup();
    const setItemSpy = vi.spyOn(Storage.prototype, "setItem");

    render(<MapShell places={MULTI_PLACES} initialShowWelcome />);
    const map = mapInstances[0];
    map.unclusteredFeatures = [
      {
        type: "Feature",
        geometry: { type: "Point", coordinates: MULTI_PLACES[0].coordinates },
        properties: { id: MULTI_PLACES[0].id },
      },
    ];
    map.emit("load");

    expect(
      await screen.findByTestId("onboarding-welcome-dialog"),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /pular e explorar agora/i }));
    expect(screen.queryByTestId("onboarding-welcome-dialog")).not.toBeInTheDocument();

    // Restart tour from ThreeDotsMenu -> Rever tour
    await user.click(screen.getByTestId("three-dots-trigger"));
    await user.click(screen.getByRole("button", { name: /rever tour/i }));

    const tourCard = screen.getByTestId("onboarding-tour-card");
    expect(tourCard).toHaveTextContent(/passo 1 de 11/i);

    await user.click(screen.getByRole("button", { name: /próximo/i }));
    expect(screen.getByTestId("onboarding-tour-card")).toHaveTextContent(/passo 2 de 11/i);

    // Clicking a map marker during Step 2 selects the place and auto-advances to Step 3
    const marker = await screen.findByTestId("map-marker-ubs-centro");
    await user.click(marker);

    expect(screen.getByTestId("onboarding-tour-card")).toHaveTextContent(/passo 3 de 11/i);
    expect(
      screen.getByRole("region", { name: /pré-visualização de ubs centro/i }),
    ).toBeInTheDocument();

    // Clicking "Conhecer mais" during Step 3 opens details and advances to Step 4
    await user.click(screen.getByTestId("place-preview-conhecer-mais"));
    expect(screen.getByTestId("onboarding-tour-card")).toHaveTextContent(/passo 4 de 11/i);
    expect(screen.getByTestId("place-details-route-button")).toBeInTheDocument();

    // Advance to Step 8 (Maria da Penha audio) and verify the book modal & audio bar open
    for (let i = 4; i < 8; i += 1) {
      await user.click(screen.getByRole("button", { name: /próximo/i }));
    }
    expect(screen.getByTestId("onboarding-tour-card")).toHaveTextContent(/passo 8 de 11/i);
    expect(screen.getByTestId("maria-da-penha-book-dialog")).toBeInTheDocument();
    expect(screen.getByTestId("maria-da-penha-audio-bar")).toBeInTheDocument();

    // Advancing to Step 9 closes the book modal and highlights the ThreeDots trigger
    await user.click(screen.getByRole("button", { name: /próximo/i }));
    expect(screen.getByTestId("onboarding-tour-card")).toHaveTextContent(/passo 9 de 11/i);
    expect(screen.queryByTestId("maria-da-penha-book-dialog")).not.toBeInTheDocument();
    expect(screen.queryByTestId("three-dots-menu-dialog")).not.toBeInTheDocument();

    // Clicking the ThreeDots trigger during Step 9 opens the menu and auto-advances to Step 10
    await user.click(screen.getByTestId("three-dots-trigger"));
    expect(screen.getByTestId("onboarding-tour-card")).toHaveTextContent(/passo 10 de 11/i);
    expect(screen.getByTestId("three-dots-menu-dialog")).toBeInTheDocument();

    expect(setItemSpy).not.toHaveBeenCalled();
  });

  it("shows the welcome dialog only on the first visit using browser Cache Storage", async () => {
    const user = userEvent.setup();
    const setItemSpy = vi.spyOn(Storage.prototype, "setItem");
    const store = new Map<string, Map<string, string>>();
    const originalCaches = window.caches;

    Object.defineProperty(window, "caches", {
      configurable: true,
      value: {
        open: vi.fn(async (cacheName: string) => {
          let entries = store.get(cacheName);
          if (!entries) {
            entries = new Map<string, string>();
            store.set(cacheName, entries);
          }
          return {
            match: vi.fn(async (key: string) =>
              entries!.has(key) ? { ok: true } : undefined,
            ),
            put: vi.fn(async (key: string) => {
              entries!.set(key, "1");
            }),
          };
        }),
      },
    });

    try {
      const { unmount } = render(<MapShell places={MULTI_PLACES} initialShowWelcome />);
      expect(
        await screen.findByTestId("onboarding-welcome-dialog"),
      ).toBeInTheDocument();

      await user.click(screen.getByRole("button", { name: /pular e explorar agora/i }));
      expect(screen.queryByTestId("onboarding-welcome-dialog")).not.toBeInTheDocument();
      unmount();

      // Return visit with populated Cache Storage does not reopen welcome modal
      render(<MapShell places={MULTI_PLACES} initialShowWelcome />);
      await waitFor(() => {
        expect(window.caches.open).toHaveBeenCalledTimes(3);
      });
      expect(screen.queryByTestId("onboarding-welcome-dialog")).not.toBeInTheDocument();
      expect(setItemSpy).not.toHaveBeenCalled();
    } finally {
      Object.defineProperty(window, "caches", {
        configurable: true,
        value: originalCaches,
      });
    }
  });
});
