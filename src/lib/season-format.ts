import regulationMDChanges from "@/data/regulation-md-changes.json";

export interface SeasonFormat {
  expectedDivisions: number | null;
  teamsPerDivision: number | null;
  regularSeasonWeeks: number;
  playoffRounds: number;
  fixturesPerRegularWeek: number | null;
}

export const LEGACY_REGULAR_SEASON_WEEKS = 8;
export const PLAYOFF_ROUNDS = 3;
export const SEASON_11_DIVISIONS = 5;
export const SEASON_11_TEAMS_PER_DIVISION = 16;
export const SEASON_11_FIXTURES_PER_WEEK = SEASON_11_TEAMS_PER_DIVISION / 2;

export function getSeasonFormat(seasonNumber: number | null | undefined): SeasonFormat {
  if ((seasonNumber ?? 0) >= 11) {
    return {
      expectedDivisions: SEASON_11_DIVISIONS,
      teamsPerDivision: SEASON_11_TEAMS_PER_DIVISION,
      regularSeasonWeeks: LEGACY_REGULAR_SEASON_WEEKS,
      playoffRounds: PLAYOFF_ROUNDS,
      fixturesPerRegularWeek: SEASON_11_FIXTURES_PER_WEEK,
    };
  }

  return {
    expectedDivisions: null,
    teamsPerDivision: null,
    regularSeasonWeeks: LEGACY_REGULAR_SEASON_WEEKS,
    playoffRounds: PLAYOFF_ROUNDS,
    fixturesPerRegularWeek: null,
  };
}

export type MovesetFormat = "scarlet-violet" | "national-dex";

export const REGULATION_MD_FIRST_SEASON = regulationMDChanges.effectiveFromSeason;

export function defaultMovesetFormatForSeason(seasonNumber: number): MovesetFormat {
  return seasonNumber >= REGULATION_MD_FIRST_SEASON ? "national-dex" : "scarlet-violet";
}

export function normalizeMovesetFormat(value: unknown, seasonNumber: number): MovesetFormat {
  if (value === "scarlet-violet" || value === "national-dex") return value;
  return defaultMovesetFormatForSeason(seasonNumber);
}

export function isRegulationMDSeason(seasonNumber: number, movesetFormat: string | null | undefined): boolean {
  return seasonNumber >= REGULATION_MD_FIRST_SEASON && movesetFormat === regulationMDChanges.movesetFormat;
}
