import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MariaDaPenhaBookModal } from "./MariaDaPenhaBookModal";

describe("MariaDaPenhaBookModal", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders nothing when closed", () => {
    render(<MariaDaPenhaBookModal isOpen={false} onClose={vi.fn()} />);
    expect(screen.queryByTestId("maria-da-penha-book-dialog")).not.toBeInTheDocument();
  });

  it("renders page 1 and navigates through pages with buttons and footer dots", async () => {
    const user = userEvent.setup();
    render(<MariaDaPenhaBookModal isOpen onClose={vi.fn()} />);

    expect(screen.getByTestId("book-page-indicator")).toHaveTextContent("Página 1 de 10");
    expect(screen.getByRole("img")).toHaveAttribute(
      "src",
      "/maria-da-penha-fotos/pagina_01.webp",
    );
    expect(screen.getByRole("button", { name: "Página anterior" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Próxima página" }));
    expect(screen.getByTestId("book-page-indicator")).toHaveTextContent("Página 2 de 10");
    expect(screen.getByRole("img")).toHaveAttribute(
      "src",
      "/maria-da-penha-fotos/pagina_02.webp",
    );

    await user.click(screen.getByRole("button", { name: "Ir para página 10" }));
    expect(screen.getByTestId("book-page-indicator")).toHaveTextContent("Página 10 de 10");
    expect(screen.getByRole("button", { name: "Próxima página" })).toBeDisabled();
  });

  it("supports keyboard arrow navigation and Escape", () => {
    const onClose = vi.fn();
    render(<MariaDaPenhaBookModal isOpen onClose={onClose} />);

    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByTestId("book-page-indicator")).toHaveTextContent("Página 2 de 10");

    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(screen.getByTestId("book-page-indicator")).toHaveTextContent("Página 1 de 10");

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("supports toggling two-page open-book spread mode", async () => {
    const user = userEvent.setup();
    render(<MariaDaPenhaBookModal isOpen onClose={vi.fn()} />);

    await user.click(screen.getByRole("button", { name: /livro aberto/i }));
    expect(screen.getByTestId("book-page-indicator")).toHaveTextContent("Páginas 1–2 de 10");
    expect(screen.getAllByRole("img")).toHaveLength(2);

    await user.click(screen.getByRole("button", { name: "Próxima página" }));
    expect(screen.getByTestId("book-page-indicator")).toHaveTextContent("Páginas 3–4 de 10");
  });

  it("forces single-page view on mobile viewports", () => {
    const originalMatchMedia = window.matchMedia;
    window.matchMedia = vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));

    try {
      render(<MariaDaPenhaBookModal isOpen onClose={vi.fn()} />);
      expect(screen.getByTestId("book-page-indicator")).toHaveTextContent("Página 1 de 10");
      expect(screen.getAllByRole("img")).toHaveLength(1);
    } finally {
      window.matchMedia = originalMatchMedia;
    }
  });
});
