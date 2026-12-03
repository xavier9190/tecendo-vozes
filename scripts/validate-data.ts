import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  validatePlaceFiles,
  type PlaceFileEntry,
  type ValidationResult,
} from "../src/lib/data/schema";

export interface ValidateDataFilesOptions {
  locaisDir?: string;
  referenceDate?: Date;
}

export function validateDataFiles(
  options: ValidateDataFilesOptions = {},
): ValidationResult {
  const locaisDir = options.locaisDir ?? path.join(process.cwd(), "data", "locais");

  let fileNames: string[];
  try {
    fileNames = readdirSync(locaisDir, { withFileTypes: true })
      .filter(
        (entry) =>
          entry.isFile() &&
          entry.name.toLowerCase().endsWith(".json") &&
          !entry.name.startsWith("_"),
      )
      .map((entry) => entry.name)
      .sort((a, b) => a.localeCompare(b));
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return {
      ok: false,
      errors: [`Não foi possível listar os locais em "${locaisDir}": ${reason}`],
    };
  }

  const entries: PlaceFileEntry[] = [];
  const readErrors: string[] = [];

  for (const fileName of fileNames) {
    const filePath = path.join(locaisDir, fileName);
    try {
      const content = readFileSync(filePath, "utf8");
      entries.push({
        fileName,
        data: JSON.parse(content) as unknown,
      });
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      readErrors.push(
        `Não foi possível ler ou interpretar "${fileName}" (${filePath}): ${reason}`,
      );
    }
  }

  if (readErrors.length > 0) {
    return { ok: false, errors: readErrors };
  }

  return validatePlaceFiles(entries, {
    referenceDate: options.referenceDate,
  });
}

function main(): void {
  const result = validateDataFiles();

  if (!result.ok) {
    console.error("❌ Falha na validação dos dados (build bloqueado):");
    for (const error of result.errors) {
      console.error(`  - ${error}`);
    }
    process.exitCode = 1;
    return;
  }

  console.log(
    `✅ Validação de dados concluída: ${result.locais.length} locais publicados em data/locais/ com autorização LGPD ativa e zero registros proibidos.`,
  );
}

const isEntryPoint =
  typeof process !== "undefined" &&
  Array.isArray(process.argv) &&
  typeof process.argv[1] === "string" &&
  path.resolve(process.argv[1]) === path.resolve(fileURLToPath(import.meta.url));

if (isEntryPoint) {
  main();
}
