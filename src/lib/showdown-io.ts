import { Sets, Teams } from "@pkmn/sets";
import type { FormatMode, TeamMember } from "@/types/pokemon";
import { getSpeciesInfo } from "@/lib/pokemon-data";

export function exportMemberToShowdown(member: TeamMember): string {
  const pokemonSet = {
    name: member.nickname || "",
    species: member.species,
    item: member.item || "",
    ability: member.ability || "",
    moves: member.moves.filter(Boolean),
    nature: member.nature || "Serious",
    evs: member.evs,
    ivs: member.ivs,
    level: member.level,
    gender: member.gender || undefined,
    shiny: member.shiny || undefined,
    teraType: member.teraType || undefined,
  };
  return Sets.exportSet(pokemonSet).trim();
}

export function exportTeamToShowdown(members: TeamMember[]): string {
  return members.map(exportMemberToShowdown).join("\n\n");
}

export function importTeamFromShowdown(
  paste: string,
  format: FormatMode = "reg-md"
): TeamMember[] {
  const trimmed = paste.trim();
  if (!trimmed) return [];

  const parsedTeam = Teams.importTeam(trimmed);
  const rawSets = parsedTeam?.team ?? [];

  // Fallback: split by double newlines and parse individual sets if Teams.importTeam returned empty
  const setsToConvert =
    rawSets.length > 0
      ? rawSets
      : trimmed
          .split(/\r?\n\r?\n+/)
          .map((block) => Sets.importSet(block))
          .filter((s): s is NonNullable<typeof s> => Boolean(s && s.species));

  return setsToConvert
    .filter((s) => Boolean(s.species))
    .slice(0, 6)
    .map((s, idx) => {
      const rawSpecies = s.species ?? "";
      const speciesInfo = getSpeciesInfo(rawSpecies);
      const defaultLevel = format === "singles" ? 100 : 50;
      const moves: [string, string, string, string] = [
        s.moves?.[0] || "",
        s.moves?.[1] || "",
        s.moves?.[2] || "",
        s.moves?.[3] || "",
      ];
      return {
        id: `${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
        species: speciesInfo?.name || rawSpecies,
      nickname: s.name && s.name !== s.species ? s.name : undefined,
      item: s.item || "",
      ability: s.ability || speciesInfo?.abilities[0] || "",
      nature: s.nature || "Serious",
      teraType: s.teraType || speciesInfo?.types[0] || "Normal",
      level: s.level || defaultLevel,
      gender: (s.gender as "M" | "F" | undefined) || "",
      shiny: Boolean(s.shiny),
      evs: {
        hp: s.evs?.hp ?? 0,
        atk: s.evs?.atk ?? 0,
        def: s.evs?.def ?? 0,
        spa: s.evs?.spa ?? 0,
        spd: s.evs?.spd ?? 0,
        spe: s.evs?.spe ?? 0,
      },
      ivs: {
        hp: s.ivs?.hp ?? 31,
        atk: s.ivs?.atk ?? 31,
        def: s.ivs?.def ?? 31,
        spa: s.ivs?.spa ?? 31,
        spd: s.ivs?.spd ?? 31,
        spe: s.ivs?.spe ?? 31,
      },
      moves,
    };
  });
}
