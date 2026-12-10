import regulationMDChanges from "@/data/regulation-md-changes.json";
import { isRegulationMDSeason } from "@/lib/season-format";

type RegulationMDMoveStatOverride = {
  previousAccuracy: number;
  accuracy: number;
  previousEffectChance?: number;
  effectChance?: number;
};

export function regulationMDMoveUpdate(moveName: string): RegulationMDMoveStatOverride | null {
  const moveId = moveName.toLowerCase().replace(/[^a-z0-9]/g, "");
  return regulationMDChanges.moveStats[moveId as keyof typeof regulationMDChanges.moveStats] ?? null;
}

function normalizeSpeciesName(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function regulationMDMovesForPokemon(name: string, displayName?: string | null): string[] {
  const normalizedNames = new Set<string>();

  for (const candidate of [displayName, name]) {
    if (!candidate) continue;
    const normalized = normalizeSpeciesName(candidate);
    normalizedNames.add(normalized);

    const megaSuffixStripped = candidate.replace(/[-\s]?mega$/i, "");
    const megaPrefixStripped = candidate.replace(/^mega[-\s]?/i, "");
    if (megaSuffixStripped !== candidate) normalizedNames.add(normalizeSpeciesName(megaSuffixStripped));
    if (megaPrefixStripped !== candidate) normalizedNames.add(normalizeSpeciesName(megaPrefixStripped));
  }

  return Object.entries(regulationMDChanges.moveCompatibility)
    .filter(([, learners]) => learners.some((learner) => normalizedNames.has(normalizeSpeciesName(learner))))
    .map(([move]) => move);
}

export function abilityDescriptionsForSeason<T extends Record<string, string>>(
  descriptions: T,
  seasonNumber: number | null | undefined,
  movesetFormat: string | null | undefined
): T | (T & typeof regulationMDChanges.abilityDescriptions) {
  if (seasonNumber === null || seasonNumber === undefined || !isRegulationMDSeason(seasonNumber, movesetFormat)) {
    return descriptions;
  }

  return { ...descriptions, ...regulationMDChanges.abilityDescriptions };
}
