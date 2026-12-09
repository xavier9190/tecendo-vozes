import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ONBOARDING_STEPS, OnboardingTour } from "./OnboardingTour";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("OnboardingTour", () => {
  it("renders nothing when closed", () => {
    render(
      <OnboardingTour
        phase="closed"
        stepIndex={0}
        onStartTour={vi.fn()}
        onSkip={vi.fn()}
        onNextStep={vi.fn()}
        onPrevStep={vi.fn()}
        onFinish={vi.fn()}
      />,
    );

    expect(screen.queryByTestId("onboarding-welcome-dialog")).not.toBeInTheDocument();
    expect(screen.queryByTestId("onboarding-tour-card")).not.toBeInTheDocument();
  });

  it("renders the welcome dialog with summarized project text, 2 >=44px action buttons, and no stick figure", () => {
    const onStartTour = vi.fn();
    const onSkip = vi.fn();

    render(
      <OnboardingTour
        phase="welcome"
        stepIndex={0}
        onStartTour={onStartTour}
        onSkip={onSkip}
        onNextStep={vi.fn()}
        onPrevStep={vi.fn()}
        onFinish={vi.fn()}
      />,
    );

    const dialog = screen.getByTestId("onboarding-welcome-dialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveTextContent(/Tecendo Vozes/);
    expect(dialog).toHaveTextContent(/EREM Professora Maria Galvão/i);
    expect(dialog).toHaveTextContent(/FACEPE/);
    expect(screen.queryByTestId("stick-figure-fallback")).not.toBeInTheDocument();
    expect(screen.queryByTestId("stick-figure-3d-canvas")).not.toBeInTheDocument();

    const startBtn = within(dialog).getByRole("button", {
      name: /conhecer o mapa com guia/i,
    });
    const skipBtn = within(dialog).getByRole("button", {
      name: /pular e explorar agora/i,
    });
    expect(startBtn.className).toContain("min-h-11");
    expect(skipBtn.className).toContain("min-h-11");

    fireEvent.click(startBtn);
    expect(onStartTour).toHaveBeenCalledTimes(1);

    fireEvent.click(skipBtn);
    expect(onSkip).toHaveBeenCalledTimes(1);
  });

  it("renders tour steps as clean speech bubbles with step counter, navigation buttons, and final completion CTA", () => {
    const onNextStep = vi.fn();
    const onPrevStep = vi.fn();
    const onSkip = vi.fn();
    const onFinish = vi.fn();

    const { rerender } = render(
      <OnboardingTour
        phase="tour"
        stepIndex={0}
        onStartTour={vi.fn()}
        onSkip={onSkip}
        onNextStep={onNextStep}
        onPrevStep={onPrevStep}
        onFinish={onFinish}
      />,
    );

    const card = screen.getByTestId("onboarding-tour-card");
    expect(card).toHaveTextContent(`Passo 1 de ${ONBOARDING_STEPS.length}`);
    expect(card).toHaveTextContent(ONBOARDING_STEPS[0].title);
    expect(screen.queryByTestId("stick-figure-fallback")).not.toBeInTheDocument();
    expect(screen.queryByTestId("stick-figure-3d-canvas")).not.toBeInTheDocument();
    expect(within(card).queryByRole("button", { name: /^voltar$/i })).not.toBeInTheDocument();

    const nextBtn = within(card).getByRole("button", { name: /próximo/i });
    const skipBtn = within(card).getByRole("button", { name: /pular tutorial/i });
    expect(nextBtn.className).toContain("min-h-11");
    expect(skipBtn.className).toContain("min-h-11");

    fireEvent.click(nextBtn);
    expect(onNextStep).toHaveBeenCalledTimes(1);

    fireEvent.click(skipBtn);
    expect(onSkip).toHaveBeenCalledTimes(1);

    // Middle step has Voltar
    rerender(
      <OnboardingTour
        phase="tour"
        stepIndex={2}
        onStartTour={vi.fn()}
        onSkip={onSkip}
        onNextStep={onNextStep}
        onPrevStep={onPrevStep}
        onFinish={onFinish}
      />,
    );
    expect(screen.getByTestId("onboarding-tour-card")).toHaveTextContent(
      `Passo 3 de ${ONBOARDING_STEPS.length}`,
    );
    fireEvent.click(screen.getByRole("button", { name: /^voltar$/i }));
    expect(onPrevStep).toHaveBeenCalledTimes(1);

    // Final step shows "Começar a explorar"
    rerender(
      <OnboardingTour
        phase="tour"
        stepIndex={ONBOARDING_STEPS.length - 1}
        onStartTour={vi.fn()}
        onSkip={onSkip}
        onNextStep={onNextStep}
        onPrevStep={onPrevStep}
        onFinish={onFinish}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /começar a explorar/i }));
    expect(onFinish).toHaveBeenCalledTimes(1);
  });

  it("renders a rounded-corner SVG mask spotlight around lower-half elements and places the mobile balloon at the top to avoid overlap", async () => {
    const miniMapEl = document.createElement("div");
    miniMapEl.setAttribute("data-testid", "pernambuco-minimap");
    vi.spyOn(miniMapEl, "getBoundingClientRect").mockReturnValue({
      x: 20,
      y: 620,
      left: 20,
      top: 620,
      right: 180,
      bottom: 720,
      width: 160,
      height: 100,
      toJSON: () => ({}),
    });
    document.body.appendChild(miniMapEl);

    try {
      const { rerender } = render(
        <OnboardingTour
          phase="tour"
          stepIndex={0}
          onStartTour={vi.fn()}
          onSkip={vi.fn()}
          onNextStep={vi.fn()}
          onPrevStep={vi.fn()}
          onFinish={vi.fn()}
        />,
      );

      await waitFor(() => {
        expect(screen.getByTestId("onboarding-spotlight-overlay")).toBeInTheDocument();
      });

      const overlay = screen.getByTestId("onboarding-spotlight-overlay");
      expect(overlay.style.maskImage || overlay.style.webkitMaskImage).toContain(
        "data:image/svg+xml",
      );

      const ring = screen.getByTestId("onboarding-spotlight-ring");
      expect(ring).toHaveStyle({
        left: "10px",
        top: "610px",
        width: "180px",
        height: "120px",
        borderRadius: "20px",
      });

      const layer = screen.getByTestId("onboarding-tour-layer");
      expect(layer.className).toContain("z-[70]");
      expect(layer).toHaveAttribute("data-placement", "top");
      expect(layer.className).toContain("items-start");

      // Upper-half target moves mobile balloon to the bottom
      const searchEl = document.createElement("div");
      searchEl.setAttribute("data-testid", "search-bar-row");
      vi.spyOn(searchEl, "getBoundingClientRect").mockReturnValue({
        x: 16,
        y: 16,
        left: 16,
        top: 16,
        right: 360,
        bottom: 64,
        width: 344,
        height: 48,
        toJSON: () => ({}),
      });
      document.body.appendChild(searchEl);

      try {
        rerender(
          <OnboardingTour
            phase="tour"
            stepIndex={4}
            onStartTour={vi.fn()}
            onSkip={vi.fn()}
            onNextStep={vi.fn()}
            onPrevStep={vi.fn()}
            onFinish={vi.fn()}
          />,
        );

        await waitFor(() => {
          expect(screen.getByTestId("onboarding-tour-layer")).toHaveAttribute(
            "data-placement",
            "bottom",
          );
        });
        expect(screen.getByTestId("onboarding-tour-layer").className).toContain("items-end");
        expect(screen.queryByTestId("onboarding-click-hand")).not.toBeInTheDocument();
        expect(screen.getByTestId("onboarding-blocker-full").className).toContain(
          "pointer-events-auto",
        );
        expect(screen.queryByTestId("onboarding-blocker-top")).not.toBeInTheDocument();

        // Step 2 (markers) shows the pointing click hand
        rerender(
          <OnboardingTour
            phase="tour"
            stepIndex={1}
            onStartTour={vi.fn()}
            onSkip={vi.fn()}
            onNextStep={vi.fn()}
            onPrevStep={vi.fn()}
            onFinish={vi.fn()}
          />,
        );

        await waitFor(() => {
          expect(screen.getByTestId("onboarding-click-hand")).toBeInTheDocument();
        });

        // Interaction blockers surround the spotlight cutout and block touches outside
        expect(screen.getByTestId("onboarding-blocker-top").className).toContain(
          "pointer-events-auto",
        );
        expect(screen.getByTestId("onboarding-blocker-bottom").className).toContain(
          "z-[64]",
        );
        expect(screen.getByTestId("onboarding-blocker-left")).toBeInTheDocument();
        expect(screen.getByTestId("onboarding-blocker-right")).toBeInTheDocument();

        // Final step without spotlight renders a blocking backdrop
        rerender(
          <OnboardingTour
            phase="tour"
            stepIndex={ONBOARDING_STEPS.length - 1}
            onStartTour={vi.fn()}
            onSkip={vi.fn()}
            onNextStep={vi.fn()}
            onPrevStep={vi.fn()}
            onFinish={vi.fn()}
          />,
        );
        const backdrop = await screen.findByTestId("onboarding-tour-backdrop");
        expect(backdrop.className).toContain("pointer-events-auto");
        expect(backdrop.className).toContain("z-[64]");
      } finally {
        searchEl.remove();
      }
    } finally {
      miniMapEl.remove();
    }
  });

  it("plays step narration audio and supports muting/resuming via the audio toggle button", () => {
    const playSpy = vi
      .spyOn(HTMLMediaElement.prototype, "play")
      .mockImplementation(() => Promise.resolve());
    const pauseSpy = vi
      .spyOn(HTMLMediaElement.prototype, "pause")
      .mockImplementation(() => {});

    const { rerender } = render(
      <OnboardingTour
        phase="tour"
        stepIndex={0}
        onStartTour={vi.fn()}
        onSkip={vi.fn()}
        onNextStep={vi.fn()}
        onPrevStep={vi.fn()}
        onFinish={vi.fn()}
      />,
    );

    const audioEl = screen.getByTestId("onboarding-tour-audio") as HTMLAudioElement;
    expect(audioEl.getAttribute("src")).toBe("/audio/tour/01-territory.mp3");
    expect(playSpy).toHaveBeenCalledTimes(1);

    // Simulate browser audio playback starting
    fireEvent(audioEl, new Event("play"));

    const toggleBtn = screen.getByTestId("onboarding-audio-toggle");
    expect(toggleBtn.className).toContain("min-h-11");
    expect(toggleBtn).toHaveTextContent(/pausar/i);

    // Mute/pause audio
    fireEvent.click(toggleBtn);
    expect(pauseSpy).toHaveBeenCalled();
    expect(toggleBtn).toHaveTextContent(/sem áudio/i);

    // Advancing to next step stays muted
    rerender(
      <OnboardingTour
        phase="tour"
        stepIndex={1}
        onStartTour={vi.fn()}
        onSkip={vi.fn()}
        onNextStep={vi.fn()}
        onPrevStep={vi.fn()}
        onFinish={vi.fn()}
      />,
    );
    expect(audioEl.getAttribute("src")).toBe("/audio/tour/02-markers.mp3");
    expect(playSpy).toHaveBeenCalledTimes(1);

    // Re-enabling audio plays current step
    fireEvent.click(toggleBtn);
    expect(playSpy).toHaveBeenCalledTimes(2);
  });
});
