import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Local } from "@/lib/data/schema";
import { PlaceDetailsModal } from "./PlaceDetailsModal";

const FULL_PLACE: Local = {
  id: "casa-das-artesas-agua-fria",
  nome: "Casa das Artesãs de Água Fria",
  categoria: "artesanato",
  descricaoCurta: "Associação de mulheres produtoras de bordado manual e cerâmica.",
  descricaoCompleta:
    "Coletivo formado por artesãs do distrito de Água Fria que organiza feiras locais e oficinas.",
  distrito: "Água Fria",
  endereco: "Rua da Matriz, 32, Distrito de Água Fria, Belo Jardim - PE",
  coordinates: [-36.3554, -8.3852],
  horarioFuncionamento: "Terça a sábado, 09h às 17h",
  telefone: "(81) 3726-1040",
  whatsapp: "5581993104422",
  instagram: "@artesasaguafria",
  site: "https://artesasaguafria.example.org",
  midia: {
    fotos: [
      {
        url: "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E",
        alt: "Mostruário de bordado e cerâmica",
      },
      {
        url: "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E",
        alt: "Oficina coletiva de artesanato",
      },
    ],
    youtubeVideoId: "ScMzIvxBSi4",
  },
};

const MINIMAL_PLACE: Local = {
  id: "nucleo-cohab",
  nome: "Núcleo Comunitário — Cohab",
  categoria: "protecao-apoio",
  descricaoCurta: "Plantão de orientação jurídica gratuita.",
  distrito: "Sede",
  endereco: "Rua Projetada 12, 54, Cohab I, Belo Jardim - PE",
  coordinates: [-36.4335, -8.3412],
};

afterEach(cleanup);

describe("PlaceDetailsModal", () => {
  it("renders nothing when closed and renders accessible dialog with full details, contacts, and Como chegar when open", () => {
    const { rerender } = render(
      <PlaceDetailsModal place={FULL_PLACE} isOpen={false} onClose={vi.fn()} />,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    rerender(
      <PlaceDetailsModal place={FULL_PLACE} isOpen={true} onClose={vi.fn()} />,
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    const labelledBy = dialog.getAttribute("aria-labelledby");
    expect(labelledBy).toBeTruthy();
    expect(document.getElementById(labelledBy!)?.textContent).toBe(
      FULL_PLACE.nome,
    );

    expect(screen.getByText(FULL_PLACE.descricaoCompleta!)).toBeInTheDocument();
    expect(
      screen.getByText(/Água Fria — Rua da Matriz, 32/),
    ).toBeInTheDocument();
    expect(
      screen.getByText(FULL_PLACE.horarioFuncionamento!),
    ).toBeInTheDocument();
    expect(screen.queryByText(/local verificado/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/aguardando verificação/i)).not.toBeInTheDocument();

    const phoneLink = screen.getByRole("link", { name: /\(81\) 3726-1040/ });
    expect(phoneLink).toHaveAttribute("href", "tel:8137261040");

    const whatsappLink = screen.getByRole("link", { name: /whatsapp/i });
    expect(whatsappLink).toHaveAttribute("href", "https://wa.me/5581993104422");
    expect(whatsappLink).toHaveAttribute("target", "_blank");
    expect(whatsappLink).toHaveAttribute("rel", "noopener noreferrer");

    const instagramLink = screen.getByRole("link", { name: /@artesasaguafria/i });
    expect(instagramLink).toHaveAttribute(
      "href",
      "https://instagram.com/artesasaguafria",
    );

    const siteLink = screen.getByRole("link", { name: /site oficial/i });
    expect(siteLink).toHaveAttribute("href", FULL_PLACE.site);

    const directionsLink = screen.getByRole("link", { name: /como chegar/i });
    expect(directionsLink).toHaveAttribute(
      "href",
      "https://www.google.com/maps/dir/?api=1&destination=-8.3852%2C-36.3554",
    );
    expect(directionsLink).toHaveAttribute("target", "_blank");
    expect(directionsLink).toHaveAttribute("rel", "noopener noreferrer");
  });

  it("shows friendly fallbacks when horarioFuncionamento and optional fields are absent", () => {
    render(
      <PlaceDetailsModal place={MINIMAL_PLACE} isOpen={true} onClose={vi.fn()} />,
    );

    expect(screen.getByText(MINIMAL_PLACE.descricaoCurta)).toBeInTheDocument();
    expect(screen.getByText("Horário não informado")).toBeInTheDocument();
    expect(screen.queryByText(/aguardando verificação/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/local verificado/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /whatsapp/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /site oficial/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(document.querySelector("iframe")).toBeNull();
  });

  it("renders youtube-nocookie iframe with privacy note and accessible keyboard-navigable photo gallery when media is present", () => {
    render(
      <PlaceDetailsModal place={FULL_PLACE} isOpen={true} onClose={vi.fn()} />,
    );

    const iframe = screen.getByTitle(/vídeo.*casa das artesãs de água fria/i);
    expect(iframe.tagName).toBe("IFRAME");
    expect(iframe).toHaveAttribute(
      "src",
      "https://www.youtube-nocookie.com/embed/ScMzIvxBSi4",
    );
    expect(iframe).toHaveAttribute("allowfullscreen");
    expect(screen.getByText(/youtube-nocookie\.com/i)).toBeInTheDocument();

    const activeImg = screen.getByRole("img", {
      name: "Mostruário de bordado e cerâmica",
    });
    expect(activeImg).toBeInTheDocument();

    const secondThumb = screen.getByRole("button", {
      name: /foto 2 de 2.*oficina coletiva de artesanato/i,
    });
    expect(secondThumb).toHaveAttribute("aria-pressed", "false");
    expect(secondThumb.className).toContain("min-h-11");

    fireEvent.click(secondThumb);
    expect(secondThumb).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("img", { name: "Oficina coletiva de artesanato" }),
    ).toBeInTheDocument();
  });

  it("closes on >=44px close button, backdrop click, and Escape without propagating to underlying window listeners, restoring focus", () => {
    const parentEscapeListener = vi.fn();
    window.addEventListener("keydown", parentEscapeListener);

    function Harness() {
      const [open, setOpen] = useState(false);
      return (
        <div>
          <button type="button" onClick={() => setOpen(true)}>
            Ver detalhes do local
          </button>
          <PlaceDetailsModal
            place={FULL_PLACE}
            isOpen={open}
            onClose={() => setOpen(false)}
          />
        </div>
      );
    }

    try {
      render(<Harness />);
      const trigger = screen.getByRole("button", {
        name: /ver detalhes do local/i,
      });
      trigger.focus();
      fireEvent.click(trigger);

      const closeBtn = screen.getByRole("button", { name: /fechar detalhes/i });
      expect(closeBtn.className).toContain("min-h-11");
      expect(closeBtn.className).toContain("min-w-11");
      expect(closeBtn).toHaveFocus();

      // Close via Escape
      fireEvent.keyDown(window, { key: "Escape" });
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(trigger).toHaveFocus();
      expect(parentEscapeListener).not.toHaveBeenCalled();

      // Re-open and close via backdrop click
      fireEvent.click(trigger);
      const backdrop = screen.getByTestId("place-details-backdrop");
      fireEvent.click(backdrop);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(trigger).toHaveFocus();

      // Re-open and close via close button
      fireEvent.click(trigger);
      fireEvent.click(screen.getByRole("button", { name: /fechar detalhes/i }));
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(trigger).toHaveFocus();
    } finally {
      window.removeEventListener("keydown", parentEscapeListener);
    }
  });

  it("renders editorial layout with top video banner and side-by-side grid in order without footer logo strip", () => {
    const { rerender } = render(
      <PlaceDetailsModal place={FULL_PLACE} isOpen={true} onClose={vi.fn()} />,
    );

    const dialog = screen.getByRole("dialog");
    expect(dialog.className).toContain("h-dvh");
    expect(dialog.className).toContain("w-full");
    expect(dialog.className).toContain("rounded-none");
    expect(dialog.className).toContain("md:w-[60vw]");
    expect(dialog.className).toContain("md:rounded-2xl");

    const videoSection = screen.getByTestId("place-details-video-section");
    const editorialGrid = screen.getByTestId("place-details-editorial-grid");

    expect(
      Boolean(
        videoSection.compareDocumentPosition(editorialGrid) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    ).toBe(true);
    expect(screen.queryByTestId("place-details-logo-strip")).not.toBeInTheDocument();
    expect(screen.queryByText(/realização e apoio/i)).not.toBeInTheDocument();

    // Place with photo and no video shows top hero image instead of video placeholder
    const PHOTO_ONLY_PLACE: Local = {
      ...MINIMAL_PLACE,
      midia: {
        fotos: [
          {
            url: "data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E",
            alt: "Fachada do Núcleo Comunitário",
          },
        ],
      },
    };
    rerender(
      <PlaceDetailsModal place={PHOTO_ONLY_PLACE} isOpen={true} onClose={vi.fn()} />,
    );
    expect(screen.queryByTestId("place-details-video-section")).not.toBeInTheDocument();
    expect(screen.queryByText(/breve vídeo de apresentação/i)).not.toBeInTheDocument();
    expect(screen.getByTestId("place-details-hero-image")).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Fachada do Núcleo Comunitário" }),
    ).toBeInTheDocument();
    expect(document.querySelector("iframe")).toBeNull();

    // Minimal place without video or photo omits video placeholder and keeps editorial grid
    rerender(
      <PlaceDetailsModal place={MINIMAL_PLACE} isOpen={true} onClose={vi.fn()} />,
    );
    expect(screen.queryByTestId("place-details-video-section")).not.toBeInTheDocument();
    expect(screen.queryByTestId("place-details-hero-image")).not.toBeInTheDocument();
    expect(screen.queryByText(/breve vídeo de apresentação/i)).not.toBeInTheDocument();
    expect(screen.getByTestId("place-details-editorial-grid")).toBeInTheDocument();
    expect(screen.queryByTestId("place-details-logo-strip")).not.toBeInTheDocument();
    expect(document.querySelector("iframe")).toBeNull();
    expect(screen.queryByRole("img")).not.toBeInTheDocument();
  });

  it("renders optional destaqueLink callout with text and >=44px navigation button when configured", () => {
    const placeWithFeaturedLink: Local = {
      ...FULL_PLACE,
      destaqueLink: {
        texto: "Conheça nossas mulheres e as histórias do coletivo.",
        botaoTexto: "Conheça nossas mulheres",
        href: "/vaca-profana/mulheres",
      },
    };

    render(
      <PlaceDetailsModal
        place={placeWithFeaturedLink}
        isOpen={true}
        onClose={vi.fn()}
      />,
    );

    const featuredLink = screen.getByTestId("place-details-featured-link");
    const videoSection = screen.getByTestId("place-details-video-section");
    const editorialGrid = screen.getByTestId("place-details-editorial-grid");
    expect(featuredLink).toBeInTheDocument();
    expect(
      Boolean(
        videoSection.compareDocumentPosition(featuredLink) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    ).toBe(true);
    expect(
      Boolean(
        featuredLink.compareDocumentPosition(editorialGrid) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    ).toBe(true);
    expect(
      screen.getByText("Conheça nossas mulheres e as histórias do coletivo."),
    ).toBeInTheDocument();

    const ctaLink = screen.getByRole("link", { name: /conheça nossas mulheres/i });
    expect(ctaLink).toHaveAttribute("href", "/vaca-profana/mulheres");
    expect(ctaLink.className).toContain("min-h-11");
  });
});
