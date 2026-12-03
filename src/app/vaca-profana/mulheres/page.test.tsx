import fs from "node:fs";
import path from "node:path";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { MULHERES_VACA_PROFANA } from "@/lib/data/vaca-profana-mulheres";
import MulheresVacaProfanaPage from "./page";

afterEach(cleanup);

describe("Página Mulheres do Centro Cultural Vaca Profana (/vaca-profana/mulheres)", () => {
  it("renderiza as 14 mulheres com fotos WebP existentes, nomes e descrições, sem incluir perfis fora da Vaca Profana", () => {
    render(<MulheresVacaProfanaPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: /conheça nossas mulheres/i }),
    ).toBeInTheDocument();

    const backLinks = screen.getAllByRole("link", { name: /voltar ao mapa/i });
    expect(backLinks[0]).toHaveAttribute("href", "/");
    expect(backLinks[0]?.className).toContain("min-h-11");

    expect(MULHERES_VACA_PROFANA).toHaveLength(14);
    expect(screen.getByRole("list").className).toContain("grid-cols-2");

    for (const mulher of MULHERES_VACA_PROFANA) {
      expect(
        screen.getByRole("heading", { level: 2, name: mulher.nome }),
      ).toBeInTheDocument();
      const img = screen.getByRole("img", { name: mulher.fotoAlt });
      expect(img).toHaveAttribute("src", mulher.fotoUrl);
      expect(mulher.fotoUrl.endsWith(".webp")).toBe(true);

      const diskPath = path.join(
        process.cwd(),
        "public",
        mulher.fotoUrl.replace(/^\//, ""),
      );
      expect(fs.existsSync(diskPath)).toBe(true);
    }

    // Perfis do docx sem 'Vaca' não devem aparecer nesta página
    expect(screen.queryByText(/Auribete Siqueira Costa/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Elisângela Coêlho da Silva/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Elaine Lima/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Mestra Burguesa/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Edryelle Maria da Silva/i)).not.toBeInTheDocument();
  });
});
