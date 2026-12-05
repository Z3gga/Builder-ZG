import { calculate, Field, Generations, Move, Pokemon } from "@smogon/calc";
import type { FormatMode, StatKey, TeamMember } from "@/types/pokemon";
import { ZA_MEGA_BY_NAME } from "@/lib/za-megas";
import { getEffectiveMoveType, getMoveInfo } from "@/lib/pokemon-data";

const gen = Generations.get(9);

function buildCalcPokemon(
  member: TeamMember,
  useTera: boolean,
  burned: boolean,
  boosts: Partial<Record<Exclude<StatKey, "hp">, number>>
): Pokemon {
  const za = ZA_MEGA_BY_NAME.get(member.species.toLowerCase());
  const speciesName = za ? za.baseSpecies : member.species;
  const poke = new Pokemon(gen, speciesName, {
    level: member.level,
    item: member.item || undefined,
    ability: member.ability || undefined,
    nature: member.nature || "Serious",
    evs: member.evs,
    ivs: member.ivs,
    teraType: useTera ? (member.teraType as never) : undefined,
    status: burned ? "brn" : undefined,
    boosts,
    overrides: za
      ? {
          types: za.types as [never] | [never, never],
          baseStats: za.baseStats,
        }
      : undefined,
  });
  return poke;
}

export interface CalcFieldOptions {
  format: FormatMode;
  weather: "" | "Sun" | "Rain" | "Sand" | "Snow";
  terrain: "" | "Electric" | "Grassy" | "Psychic" | "Misty";
  isReflect: boolean;
  isLightScreen: boolean;
  isHelpingHand: boolean;
  isCrit: boolean;
  attackerTera: boolean;
  defenderTera: boolean;
  attackerBurned: boolean;
  attackerBoosts: Partial<Record<Exclude<StatKey, "hp">, number>>;
  defenderBoosts: Partial<Record<Exclude<StatKey, "hp">, number>>;
}

export interface DamageCalcOutput {
  minDamage: number;
  maxDamage: number;
  minPercent: number;
  maxPercent: number;
  defenderMaxHp: number;
  koText: string;
  description: string;
  rolls: number[];
  error?: string;
}

export function runDamageCalculation(
  attacker: TeamMember,
  defender: TeamMember,
  moveName: string,
  options: CalcFieldOptions
): DamageCalcOutput {
  try {
    if (!moveName) {
      return {
        minDamage: 0,
        maxDamage: 0,
        minPercent: 0,
        maxPercent: 0,
        defenderMaxHp: 100,
        koText: "Select a move",
        description: "",
        rolls: [],
      };
    }

    const atkPokemon = buildCalcPokemon(
      attacker,
      options.attackerTera,
      options.attackerBurned,
      options.attackerBoosts
    );

    const defPokemon = buildCalcPokemon(
      defender,
      options.defenderTera,
      false,
      options.defenderBoosts
    );

    const moveInfo = getMoveInfo(moveName);
    const isDragonize =
      attacker.ability.toLowerCase() === "dragonize" &&
      moveInfo?.type === "Normal";
    const effectiveMoveType = moveInfo
      ? getEffectiveMoveType(moveInfo, attacker.ability).type
      : undefined;

    const move = new Move(gen, moveName, {
      isCrit: options.isCrit,
      overrides: isDragonize
        ? {
            type: effectiveMoveType as never,
            basePower: moveInfo ? Math.floor(moveInfo.basePower * 1.2) : undefined,
          }
        : undefined,
    });

    const field = new Field({
      gameType: options.format === "singles" ? "Singles" : "Doubles",
      weather: options.weather || undefined,
      terrain: options.terrain || undefined,
      attackerSide: {
        isHelpingHand: options.isHelpingHand,
      },
      defenderSide: {
        isReflect: options.isReflect,
        isLightScreen: options.isLightScreen,
      },
    });

    const result = calculate(gen, atkPokemon, defPokemon, move, field);
    const range = result.range();
    const minDamage = range[0];
    const maxDamage = range[1];
    const defenderMaxHp = defPokemon.maxHP() || 1;
    const minPercent = Number(((minDamage / defenderMaxHp) * 100).toFixed(1));
    const maxPercent = Number(((maxDamage / defenderMaxHp) * 100).toFixed(1));

    let koText = "No KO";
    try {
      const ko = result.kochance();
      if (ko && ko.text) {
        koText = ko.text;
      } else if (minDamage === 0 && maxDamage === 0) {
        koText = "0% (Immune / Status)";
      }
    } catch {
      koText = maxPercent >= 100 ? "Possible OHKO" : `${minPercent}% - ${maxPercent}%`;
    }

    const rawRolls = Array.isArray(result.damage)
      ? result.damage.flat().filter((n): n is number => typeof n === "number")
      : typeof result.damage === "number"
        ? [result.damage]
        : [minDamage, maxDamage];

    return {
      minDamage,
      maxDamage,
      minPercent,
      maxPercent,
      defenderMaxHp,
      koText,
      description: result.fullDesc(),
      rolls: rawRolls.slice(0, 16),
    };
  } catch (err) {
    return {
      minDamage: 0,
      maxDamage: 0,
      minPercent: 0,
      maxPercent: 0,
      defenderMaxHp: 100,
      koText: "Calculation unavailable",
      description: "",
      rolls: [],
      error: err instanceof Error ? err.message : "Unknown calc error",
    };
  }
}
