import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { validateDataFiles } from "../../../scripts/validate-data";

describe("scripts/validate-data.ts — trava de build", () => {
  it("aprova o dataset real do repositório em data/locais/", () => {
    const result = validateDataFiles();

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.locais.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("falha com erro claro em português se houver local sem autorização ativa ou termo proibido", () => {
    const tempDir = mkdtempSync(path.join(os.tmpdir(), "tecendo-vozes-gate-"));

    try {
      const invalidLocalPath = path.join(tempDir, "abrigo-teste.json");

      const invalidLocal = {
        id: "abrigo-teste",
        nome: "Casa-Abrigo Sigilosa Teste",
        categoria: "protecao-apoio",
        descricaoCurta: "Descrição teste",
        distrito: "Sede",
        endereco: "Rua Teste, 1",
        coordinates: [-36.424, -8.3358],
        verificado: true,
        autorizacao: {
          status: "pendente",
          responsavelNome: "Teste",
          dataConsentimento: "2026-11-30",
          termosVersao: "1.0",
          escopoPublicacao: "teste",
        },
      };

      writeFileSync(invalidLocalPath, JSON.stringify(invalidLocal), "utf8");

      const result = validateDataFiles({
        locaisDir: tempDir,
      });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        const message = result.errors.join("\n");
        expect(message).toMatch(/proibido|abrigo/i);
        expect(message).toMatch(/autorizaç|pendente/i);
      }
    } finally {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });
});
