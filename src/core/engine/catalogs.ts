import majorsJson from "@/data/catalogs/majors.json";
import universitiesJson from "@/data/catalogs/universities.json";
import {
  Major,
  University,
  parseMajorsCatalog,
  parseUniversitiesCatalog,
} from "./schema";

export interface Catalogs {
  universities: University[];
  majors: Major[];
  universityById: Record<string, University>;
  majorById: Record<string, Major>;
}

let catalogCache: Catalogs | null = null;

function ensureUniqueIds<T extends { id: string }>(items: T[], label: string): void {
  const seen = new Set<string>();

  for (const item of items) {
    if (seen.has(item.id)) {
      throw new Error(`[CatalogValidation:${label}] duplicate id '${item.id}'`);
    }

    seen.add(item.id);
  }
}

function toIdMap<T extends { id: string }>(items: T[]): Record<string, T> {
  return Object.fromEntries(items.map((item) => [item.id, item]));
}

export function loadCatalogs(): Catalogs {
  const universities = parseUniversitiesCatalog(universitiesJson);
  const majors = parseMajorsCatalog(majorsJson);

  ensureUniqueIds(universities, "universities.json");
  ensureUniqueIds(majors, "majors.json");

  return {
    universities,
    majors,
    universityById: toIdMap(universities),
    majorById: toIdMap(majors),
  };
}

export function getCatalogs(): Catalogs {
  if (catalogCache) {
    return catalogCache;
  }

  catalogCache = loadCatalogs();
  return catalogCache;
}