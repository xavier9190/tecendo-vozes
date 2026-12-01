import { describe, expect, it } from "vitest";
import { CATEGORY_IDS } from "../theme/categories";
import { BELO_JARDIM_DISTRICTS } from "./schema";
import { getLocalById, getLocais, getLocaisGeoJson } from "./locais";

describe("dataset curado em data/locais/ e acessores (locais.ts)", () => {
  it("carrega todos os JSONs válidos de data/locais/ sem expor metadados de autorização", () => {
    const locais = getLocais();

    expect(locais.length).toBeGreaterThanOrEqual(1);

    const ids = new Set<string>();
    for (const local of locais) {
      expect(ids.has(local.id)).toBe(false);
      ids.add(local.id);
      expect(CATEGORY_IDS).toContain(local.categoria);
      expect(BELO_JARDIM_DISTRICTS).toContain(local.distrito);
      expect("autorizacao" in local).toBe(false);
    }
  });

  it("retorna GeoJSON em paridade e busca por ID funcionando", () => {
    const locais = getLocais();
    const geojson = getLocaisGeoJson();

    expect(geojson.type).toBe("FeatureCollection");
    expect(geojson.features).toHaveLength(locais.length);

    for (const feature of geojson.features) {
      expect("autorizacao" in feature.properties).toBe(false);
    }

    const primeiro = locais[0]!;
    expect(getLocalById(primeiro.id)).toEqual(primeiro);
    expect(getLocalById("id-que-nao-existe")).toBeUndefined();
  });
});
