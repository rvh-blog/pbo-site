import { db } from "@/lib/db";
import { seasonPokemonMoves, seasonPokemonPrices, seasons } from "@/lib/schema";
import { eq } from "drizzle-orm";
import { regulationMDMovesForPokemon } from "@/lib/regulation-md-data";
import { isRegulationMDSeason } from "@/lib/season-format";

export async function getSeasonPokemonMovesMap(seasonId: number) {
  const [season, overrides] = await Promise.all([
    db.query.seasons.findFirst({
      where: eq(seasons.id, seasonId),
      columns: { seasonNumber: true, movesetFormat: true },
    }),
    db.query.seasonPokemonMoves.findMany({
      where: eq(seasonPokemonMoves.seasonId, seasonId),
    }),
  ]);

  const movesByPokemon = new Map(overrides.map((override) => [override.pokemonId, override.moves]));
  if (season && isRegulationMDSeason(season.seasonNumber, season.movesetFormat)) {
    const pricedPokemon = await db.query.seasonPokemonPrices.findMany({
      where: eq(seasonPokemonPrices.seasonId, seasonId),
      with: {
        pokemon: { columns: { name: true, displayName: true, moves: true } },
      },
    });

    for (const row of pricedPokemon) {
      if (!row.pokemon) continue;
      const additions = regulationMDMovesForPokemon(row.pokemon.name, row.pokemon.displayName);
      if (additions.length === 0) continue;
      const currentMoves = movesByPokemon.get(row.pokemonId) || row.pokemon.moves || [];
      movesByPokemon.set(row.pokemonId, Array.from(new Set([...currentMoves, ...additions])));
    }
  }

  return movesByPokemon;
}

export function movesForSeasonPokemon(
  pokemonId: number,
  defaultMoves: string[] | null | undefined,
  seasonMoves: Map<number, string[]>
) {
  return seasonMoves.get(pokemonId) || defaultMoves || [];
}
