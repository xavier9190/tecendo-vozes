import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ThreeDotsMenu } from "./ThreeDotsMenu";

afterEach(cleanup);

function ControlledMenuHarness({
  initialOpen = false,
  hideTriggerOnMobile = false,
}: {
  initialOpen?: boolean;
  hideTriggerOnMobile?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(initialOpen);
  return (
    <ThreeDotsMenu
      isOpen={isOpen}
      onOpenChange={setIsOpen}
      hideTriggerOnMobile={hideTriggerOnMobile}
    />
  );
}

describe("ThreeDotsMenu", () => {
  it("renders bottom-right trigger with >= 44x44 touch target and hides on mobile when requested", () => {
    const { rerender } = render(<ControlledMenuHarness />);
    const trigger = screen.getByRole("button", {
      name: "Abrir menu de informações e denúncia",
    });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger.className).toContain("min-h-11");
    expect(trigger.className).toContain("min-w-11");
    expect(trigger.className).toContain("bottom-3");
    expect(trigger.className).toContain("right-3");
    expect(trigger.className).not.toContain("hidden md:flex");

    rerender(<ControlledMenuHarness hideTriggerOnMobile={true} />);
    const hiddenOnMobileTrigger = screen.getByRole("button", {
      name: "Abrir menu de informações e denúncia",
    });
    expect(hiddenOnMobileTrigger.className).toContain("hidden");
    expect(hiddenOnMobileTrigger.className).toContain("md:flex");
  });

  it("opens a blurred overlay with 3 primary buttons ('Sobre nós', 'Faça depoimento', and 'Denuncie')", () => {
    render(<ControlledMenuHarness />);
    const trigger = screen.getByRole("button", {
      name: "Abrir menu de informações e denúncia",
    });
    fireEvent.click(trigger);

    expect(trigger).toHaveAttribute("aria-expanded", "true");

    const backdrop = screen.getByTestId("three-dots-backdrop");
    expect(backdrop.className).toContain("backdrop-blur-md");
    expect(backdrop.className).toContain("animate-tv-backdrop");
    expect(backdrop.className).toContain("bg-tv-purple-deep/45");
    expect(backdrop.className).toContain("items-end");
    expect(backdrop.className).toContain("justify-end");
    expect(trigger.className).toContain("z-[60]");

    const dialog = screen.getByRole("dialog", {
      name: /menu de informações e denúncia/i,
    });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog.className).toContain("animate-tv-menu-grow");

    const buttons = within(dialog).getAllByRole("button");
    expect(buttons).toHaveLength(3);
    expect(buttons[0]).toHaveAccessibleName(/sobre nós/i);
    expect(buttons[1]).toHaveAccessibleName(/faça depoimento/i);
    expect(buttons[2]).toHaveAccessibleName(/denuncie/i);
    expect(buttons[0].className).toContain("min-h-11");
    expect(buttons[1].className).toContain("min-h-11");
    expect(buttons[2].className).toContain("min-h-11");
  });

  it("reveals 'Sobre nós' project/LGPD info and legal links, with a back button", () => {
    render(<ControlledMenuHarness />);
    fireEvent.click(
      screen.getByRole("button", { name: "Abrir menu de informações e denúncia" }),
    );

    fireEvent.click(screen.getByRole("button", { name: /sobre nós/i }));

    const backdrop = screen.getByTestId("three-dots-backdrop");
    expect(backdrop.className).toContain("items-center");
    expect(backdrop.className).toContain("justify-center");

    const dialog = screen.getByRole("dialog");
    expect(dialog.className).toContain("h-dvh");
    expect(dialog.className).toContain("w-full");
    expect(dialog.className).toContain("rounded-none");
    expect(dialog.className).toContain("md:w-[60vw]");
    expect(dialog.className).toContain("md:rounded-2xl");

    const heroBanner = screen.getByTestId("about-hero-banner");
    const editorialGrid = screen.getByTestId("about-editorial-grid");
    const teamCast = screen.getByTestId("about-team-cast");
    const logoStrip = screen.getByTestId("about-logo-strip");
    expect(
      Boolean(
        heroBanner.compareDocumentPosition(editorialGrid) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    ).toBe(true);
    expect(
      Boolean(
        editorialGrid.compareDocumentPosition(teamCast) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    ).toBe(true);
    expect(
      Boolean(
        teamCast.compareDocumentPosition(logoStrip) &
          Node.DOCUMENT_POSITION_FOLLOWING,
      ),
    ).toBe(true);

    expect(dialog).toHaveTextContent(/tecendo vozes/i);
    expect(dialog).toHaveTextContent(/belo jardim/i);
    expect(dialog).toHaveTextContent(/quem somos/i);
    expect(dialog).toHaveTextContent(/eixos de atuação e entregas/i);
    expect(dialog).toHaveTextContent(/instituições envolvidas/i);
    expect(dialog).toHaveTextContent(/equipe executora/i);
    expect(dialog).toHaveTextContent(/FACEPE/);
    expect(dialog).toHaveTextContent(/Edryelle Maria da Silva/);
    expect(dialog).toHaveTextContent(/Adilza Cristina da Silva Galvão/);
    expect(dialog).toHaveTextContent(/Pedro Henrique Reis Xavier/);
    expect(dialog).toHaveTextContent(/Nicole Evellyn de Freitas Muniz/);
    expect(dialog).toHaveTextContent(/Anthony Kaique Fernandes Omena/);
    expect(dialog).toHaveTextContent(/Weverton Danillo Santos Alves/);
    expect(dialog).not.toHaveTextContent(/pedro xavier/i);
    expect(dialog).toHaveTextContent(/zero cookies/i);
    expect(logoStrip).toHaveTextContent(/régua de logos/i);

    const castCards = within(teamCast).getAllByTestId("about-team-cast-card");
    expect(castCards).toHaveLength(14);
    const castScrollBtn = within(teamCast).getByRole("button", {
      name: /avançar lista de pessoas do projeto/i,
    });
    expect(castScrollBtn.className).toContain("min-h-11");
    expect(castScrollBtn.className).toContain("min-w-11");

    expect(screen.getByRole("link", { name: /política de privacidade/i })).toHaveAttribute(
      "href",
      "/privacidade",
    );
    expect(screen.getByRole("link", { name: /termos de uso/i })).toHaveAttribute(
      "href",
      "/termos",
    );

    fireEvent.click(screen.getByRole("button", { name: /voltar/i }));
    expect(within(screen.getByRole("dialog")).getAllByRole("button")).toHaveLength(3);
  });

  it("reveals the testimony form when clicking 'Faça depoimento', validates and submits to /api/depoimento", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true }),
    });
    vi.stubGlobal("fetch", fetchMock);

    try {
      render(<ControlledMenuHarness />);
      fireEvent.click(
        screen.getByRole("button", { name: "Abrir menu de informações e denúncia" }),
      );

      fireEvent.click(screen.getByRole("button", { name: /faça depoimento/i }));

      const dialog = screen.getByRole("dialog");
      expect(dialog).toHaveTextContent(/faça depoimento/i);
      expect(
        within(dialog).getByLabelText(/seu depoimento/i),
      ).toBeInTheDocument();

      const backBtn = within(dialog).getByRole("button", { name: /voltar/i });
      expect(backBtn.className).toContain("min-h-11");
      expect(backBtn.className).toContain("min-w-11");

      // Short message triggers client-side validation error
      fireEvent.change(within(dialog).getByLabelText(/seu depoimento/i), {
        target: { value: "Oi" },
      });
      fireEvent.click(
        within(dialog).getByRole("button", { name: /enviar depoimento/i }),
      );
      expect(within(dialog).getByRole("alert")).toHaveTextContent(
        /pelo menos 10 caracteres/i,
      );
      expect(fetchMock).not.toHaveBeenCalled();

      // Invalid email triggers client-side validation error
      fireEvent.change(within(dialog).getByLabelText(/e-mail \(opcional\)/i), {
        target: { value: "email-invalido" },
      });
      fireEvent.change(within(dialog).getByLabelText(/seu depoimento/i), {
        target: {
          value: "Esse mapa me ajudou muito a encontrar apoio em Belo Jardim.",
        },
      });
      fireEvent.click(
        within(dialog).getByRole("button", { name: /enviar depoimento/i }),
      );
      expect(within(dialog).getByRole("alert")).toHaveTextContent(
        /e-mail válido/i,
      );
      expect(fetchMock).not.toHaveBeenCalled();

      // Toggle anonymous hides name and email fields
      fireEvent.click(
        within(dialog).getByLabelText(/enviar de forma anônima/i),
      );
      expect(
        within(dialog).queryByLabelText(/nome ou apelido/i),
      ).not.toBeInTheDocument();
      expect(
        within(dialog).queryByLabelText(/e-mail \(opcional\)/i),
      ).not.toBeInTheDocument();

      // Valid message submits and shows success state
      fireEvent.change(within(dialog).getByLabelText(/seu depoimento/i), {
        target: {
          value: "Esse mapa me ajudou muito a encontrar apoio em Belo Jardim.",
        },
      });
      fireEvent.click(
        within(dialog).getByRole("button", { name: /enviar depoimento/i }),
      );

      const successBox = await within(dialog).findByTestId("testimony-success");
      expect(successBox).toHaveTextContent(/depoimento enviado com sucesso/i);
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/depoimento",
        expect.objectContaining({ method: "POST" }),
      );

      fireEvent.click(backBtn);
      expect(within(screen.getByRole("dialog")).getAllByRole("button")).toHaveLength(3);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it("reveals 'Denuncie' emergency channels, tel: links, WhatsApp 180, and disclaimer", () => {
    render(<ControlledMenuHarness />);
    fireEvent.click(
      screen.getByRole("button", { name: "Abrir menu de informações e denúncia" }),
    );

    fireEvent.click(screen.getByRole("button", { name: /denuncie/i }));

    const dialog = screen.getByRole("dialog");
    expect(dialog).toHaveTextContent(
      "Este site não é um canal oficial de atendimento ou de denúncia. Em emergência, ligue 180, 190 ou 192.",
    );

    for (const num of ["180", "190", "192", "197", "100"]) {
      const link = within(dialog).getByRole("link", {
        name: new RegExp(`ligar para ${num}`, "i"),
      });
      expect(link).toHaveAttribute("href", `tel:${num}`);
      expect(link.className).toContain("min-h-11");
    }

    const whatsapp = within(dialog).getByRole("link", { name: /whatsapp.*180/i });
    expect(whatsapp).toHaveAttribute("href", "https://wa.me/556196100180");

    fireEvent.click(screen.getByRole("button", { name: /voltar/i }));
    expect(within(screen.getByRole("dialog")).getAllByRole("button")).toHaveLength(3);
  });

  it("closes on backdrop click or Escape and restores focus to the trigger button", () => {
    render(<ControlledMenuHarness />);
    const trigger = screen.getByRole("button", {
      name: "Abrir menu de informações e denúncia",
    });

    fireEvent.click(trigger);
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    fireEvent.click(screen.getByTestId("three-dots-backdrop"));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();

    fireEvent.click(trigger);
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("renders optional 'Rever tour' button when onRestartTour is provided and invokes it after closing", () => {
    const onRestartTour = vi.fn();
    function HarnessWithTour() {
      const [isOpen, setIsOpen] = useState(false);
      return (
        <ThreeDotsMenu
          isOpen={isOpen}
          onOpenChange={setIsOpen}
          onRestartTour={onRestartTour}
        />
      );
    }

    render(<HarnessWithTour />);
    fireEvent.click(
      screen.getByRole("button", { name: "Abrir menu de informações e denúncia" }),
    );

    const dialog = screen.getByRole("dialog");
    const buttons = within(dialog).getAllByRole("button");
    expect(buttons).toHaveLength(4);
    expect(buttons[3]).toHaveAccessibleName(/rever tour/i);
    expect(buttons[3].className).toContain("min-h-11");

    fireEvent.click(buttons[3]);
    expect(onRestartTour).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
