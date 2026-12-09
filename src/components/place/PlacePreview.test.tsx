import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Local } from "@/lib/data/schema";
import { PlacePreview } from "./PlacePreview";

const VERIFIED_PLACE: Local = {
  id: "ubs-centro-saude-mulher",
  nome: "UBS Centro — Espaço Saúde da Mulher",
  categoria: "saude",
  descricaoCurta:
    "Pré-natal, exames preventivos, planejamento reprodutivo e acompanhamento ginecológico.",
  distrito: "Sede",
  endereco: "Rua Coronel Antônio Marinho, 145, Centro, Belo Jardim - PE",
  coordinates: [-36.424, -8.3358],
  horarioFuncionamento: "Segunda a sexta, 07h30 às 16h30",
  midia: {
    fotos: [
      {
        url: "https://example.com/ubs-centro.jpg",
        alt: "Fachada da UBS Centro",
      },
    ],
  },
};

afterEach(cleanup);

describe("PlacePreview", () => {
  it("renders Google Maps-style ~1/3 desktop panel / mobile bottom sheet with hero image, description, location, Conhecer mais, and >=44px close button", () => {
    render(
      <PlacePreview
        place={VERIFIED_PLACE}
        onClose={vi.fn()}
        onOpenDetails={vi.fn()}
      />,
    );

    const preview = screen.getByRole("region", {
      name: /pré-visualização de ubs centro/i,
    });
    expect(preview).toBeInTheDocument();

    // Responsive presentation classes & entrance animation
    expect(preview.className).toContain("animate-tv-place-panel");
    expect(preview.className).toContain("max-md:max-h-[48dvh]");
    expect(preview.className).toContain("max-md:bottom-0");
    expect(preview.className).toContain("md:relative");
    expect(preview.className).toContain("md:w-[32vw]");
    expect(preview.className).toContain("md:z-40");

    // Hero image + core content rendered once (same DOM in mobile and desktop)
    const heroImage = screen.getByTestId("place-preview-image");
    expect(heroImage).toHaveAttribute("src", "https://example.com/ubs-centro.jpg");
    expect(heroImage).toHaveAttribute("alt", "Fachada da UBS Centro");

    expect(
      screen.getByRole("heading", { level: 2, name: VERIFIED_PLACE.nome }),
    ).toBeInTheDocument();
    expect(screen.getByText("Saúde")).toBeInTheDocument();
    expect(screen.queryByText(/local verificado/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/aguardando verificação/i)).not.toBeInTheDocument();
    expect(screen.getByText(VERIFIED_PLACE.descricaoCurta)).toBeInTheDocument();
    expect(screen.getByText(/Sede/)).toBeInTheDocument();
    expect(screen.getByText(/Rua Coronel Antônio Marinho, 145/)).toBeInTheDocument();
    expect(screen.getByText(VERIFIED_PLACE.horarioFuncionamento!)).toBeInTheDocument();

    const detailsButton = screen.getByRole("button", { name: /conhecer mais/i });
    expect(detailsButton.className).toContain("min-h-11");

    // "Como chegar" belongs strictly to PlaceDetailsModal (no duplicate route link in preview)
    expect(screen.queryByRole("link", { name: /como chegar/i })).not.toBeInTheDocument();

    const closeButton = screen.getByRole("button", {
      name: /fechar pré-visualização/i,
    });
    expect(closeButton.className).toContain("min-h-11");
    expect(closeButton.className).toContain("min-w-11");
  });

  it("shows graceful photo placeholder, unverified status, and triggers onOpenDetails and onClose from buttons and Escape", () => {
    const onClose = vi.fn();
    const onOpenDetails = vi.fn();
    const unverifiedPlace: Local = {
      ...VERIFIED_PLACE,
      id: "biblioteca-tecer",
      nome: "Biblioteca Comunitária Tecer",
      categoria: "arte-cultura",
      horarioFuncionamento: undefined,
      midia: undefined,
    };

    render(
      <PlacePreview
        place={unverifiedPlace}
        onClose={onClose}
        onOpenDetails={onOpenDetails}
      />,
    );

    expect(screen.queryByTestId("place-preview-image")).not.toBeInTheDocument();
    expect(screen.getByTestId("place-preview-image-placeholder")).toBeInTheDocument();
    expect(screen.queryByText(/aguardando verificação/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/local verificado/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /conhecer mais/i }));
    expect(onOpenDetails).toHaveBeenCalledWith(unverifiedPlace);

    fireEvent.click(
      screen.getByRole("button", { name: /fechar pré-visualização/i }),
    );
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("restores focus to the previously focused trigger element when closed", () => {
    function Harness() {
      const [open, setOpen] = useState(false);
      return (
        <div>
          <button type="button" onClick={() => setOpen(true)}>
            Abrir marcador
          </button>
          {open ? (
            <PlacePreview
              place={VERIFIED_PLACE}
              onClose={() => setOpen(false)}
              onOpenDetails={vi.fn()}
            />
          ) : null}
        </div>
      );
    }

    render(<Harness />);
    const trigger = screen.getByRole("button", { name: /abrir marcador/i });
    trigger.focus();
    expect(trigger).toHaveFocus();

    fireEvent.click(trigger);
    const closeBtn = screen.getByRole("button", {
      name: /fechar pré-visualização/i,
    });
    expect(closeBtn).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(
      screen.queryByRole("button", { name: /fechar pré-visualização/i }),
    ).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("toggles mobile fullscreen expansion with upward transition via top expand button", () => {
    render(
      <PlacePreview
        place={VERIFIED_PLACE}
        onClose={vi.fn()}
        onOpenDetails={vi.fn()}
      />,
    );

    const preview = screen.getByRole("region", {
      name: /pré-visualização de ubs centro/i,
    });
    const expandBtn = screen.getByTestId("place-preview-expand-toggle");

    expect(expandBtn.className).toContain("md:hidden");
    expect(expandBtn.className).toContain("min-h-11");
    expect(expandBtn.className).toContain("top-0");
    expect(expandBtn.className).toContain("-translate-y-1/2");
    expect(expandBtn.textContent).toBe("");
    expect(expandBtn.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
    expect(expandBtn).toHaveAttribute("aria-expanded", "false");
    expect(preview.className).toContain("max-md:h-[48dvh]");
    expect(preview.className).toContain("max-md:max-h-[48dvh]");
    expect(preview.className).toContain("max-md:transition-[height,max-height,border-radius]");

    fireEvent.click(expandBtn);
    expect(expandBtn).toHaveAttribute("aria-expanded", "true");
    expect(expandBtn.className).toContain("top-3");
    expect(expandBtn.className).toContain("translate-y-0");
    expect(preview.className).toContain("max-md:h-[100dvh]");
    expect(preview.className).toContain("max-md:max-h-[100dvh]");
    expect(preview.className).toContain("max-md:rounded-none");

    fireEvent.click(expandBtn);
    expect(expandBtn).toHaveAttribute("aria-expanded", "false");
    expect(expandBtn.className).toContain("top-0");
    expect(expandBtn.className).toContain("-translate-y-1/2");
    expect(preview.className).toContain("max-md:h-[48dvh]");
    expect(preview.className).toContain("max-md:max-h-[48dvh]");
    expect(preview.className).toContain("max-md:rounded-t-2xl");
  });

  it("allows grabbing and dragging the expand arrow handle up to fullscreen and back down", () => {
    render(
      <PlacePreview
        place={VERIFIED_PLACE}
        onClose={vi.fn()}
        onOpenDetails={vi.fn()}
      />,
    );

    const preview = screen.getByRole("region", {
      name: /pré-visualização de ubs centro/i,
    });
    const expandBtn = screen.getByTestId("place-preview-expand-toggle");
    expect(expandBtn.className).toContain("touch-none");

    // Drag up by 120px -> live height updates while dragging, then snaps to fullscreen
    fireEvent.pointerDown(expandBtn, { pointerId: 1, clientY: 400, button: 0 });
    fireEvent.pointerMove(expandBtn, { pointerId: 1, clientY: 280 });
    expect(preview.className).toContain("max-md:transition-none");
    expect(preview.style.height).not.toBe("");

    fireEvent.pointerUp(expandBtn, { pointerId: 1, clientY: 280 });
    expect(expandBtn).toHaveAttribute("aria-expanded", "true");
    expect(preview.className).toContain("max-md:h-[100dvh]");
    expect(preview.style.height).toBe("");

    // Simulated trailing click after drag must not undo the expansion
    fireEvent.click(expandBtn);
    expect(expandBtn).toHaveAttribute("aria-expanded", "true");

    // Drag down by 120px -> snaps back to collapsed 48dvh
    fireEvent.pointerDown(expandBtn, { pointerId: 2, clientY: 100, button: 0 });
    fireEvent.pointerMove(expandBtn, { pointerId: 2, clientY: 220 });
    fireEvent.pointerUp(expandBtn, { pointerId: 2, clientY: 220 });
    expect(expandBtn).toHaveAttribute("aria-expanded", "false");
    expect(preview.className).toContain("max-md:h-[48dvh]");
  });
});
