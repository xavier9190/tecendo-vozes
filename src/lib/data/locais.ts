import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import {
  toLocaisGeoJson,
  validatePlaceFiles,
  type LocaisGeoJson,
  type Local,
  type PlaceFileEntry,
} from "./schema";

let cachedData: {
  locais: Local[];
  geojson: LocaisGeoJson;
} | null = null;

function readDefaultPlaceFiles(): { ok: true; entries: PlaceFileEntry[] } | { ok: false; errors: string[] } {
  const dirPath = path.join(process.cwd(), "data", "locais");
  let fileNames: string[];
  try {
    fileNames = readdirSync(dirPath, { withFileTypes: true })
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
      errors: [`Não foi possível listar os locais em "${dirPath}": ${reason}`],
    };
  }

  const entries: PlaceFileEntry[] = [];
  const readErrors: string[] = [];

  for (const fileName of fileNames) {
    const filePath = path.join(process.cwd(), "data", "locais", fileName);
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

  return { ok: true, entries };
}

function loadValidatedDataset(): {
  locais: Local[];
  geojson: LocaisGeoJson;
} {
  const isProduction = process.env.NODE_ENV === "production";
  if (isProduction && cachedData) {
    return cachedData;
  }

  const filesResult = readDefaultPlaceFiles();
  const result = filesResult.ok
    ? validatePlaceFiles(filesResult.entries)
    : filesResult;

  if (!result.ok) {
    throw new Error(
      `Falha na validação LGPD/Schema dos dados de locais:\n- ${result.errors.join("\n- ")}`,
    );
  }

  const dataset = {
    locais: result.locais,
    geojson: result.geojson ?? toLocaisGeoJson(result.locais),
  };

  if (isProduction) {
    cachedData = dataset;
  }

  return dataset;
}

export function getLocais(): Local[] {
  return loadValidatedDataset().locais;
}

export function getLocaisGeoJson(): LocaisGeoJson {
  return loadValidatedDataset().geojson;
}

export function getLocalById(id: string): Local | undefined {
  return loadValidatedDataset().locais.find((local) => local.id === id);
}
