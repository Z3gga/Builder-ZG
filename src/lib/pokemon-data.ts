import { Dex } from "@pkmn/dex";
import { REG_MD_BASE_SPECIES } from "@/lib/reg-md-roster";
import { ZA_MEGAS, ZA_MEGA_BY_NAME, ZA_MEGA_STONES } from "@/lib/za-megas";
import {
  CHAMPIONS_NORMAL_SPRITES,
  CHAMPIONS_SHINY_SPRITES,
} from "@/lib/champions-sprites";
import type {
  FormatMode,
  MoveSummary,
  NatureInfo,
  SpeciesSummary,
  StatKey,
  StatsTable,
  TeamMember,
} from "@/types/pokemon";

const gen9 = Dex.forGen(9);
const nationalDex = Dex;

export const ALL_TYPES = [
  "Normal",
  "Fire",
  "Water",
  "Electric",
  "Grass",
  "Ice",
  "Fighting",
  "Poison",
  "Ground",
  "Flying",
  "Psychic",
  "Bug",
  "Rock",
  "Ghost",
  "Dragon",
  "Dark",
  "Steel",
  "Fairy",
] as const;

export const TYPE_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  Normal: { bg: "#A8A77A", text: "#111827", border: "#8A895F" },
  Fire: { bg: "#EE8130", text: "#FFFFFF", border: "#C26119" },
  Water: { bg: "#6390F0", text: "#FFFFFF", border: "#3B6BD6" },
  Electric: { bg: "#F7D02C", text: "#111827", border: "#D4AE11" },
  Grass: { bg: "#7AC74C", text: "#111827", border: "#5BA132" },
  Ice: { bg: "#96D9D6", text: "#111827", border: "#6CB8B5" },
  Fighting: { bg: "#C22E28", text: "#FFFFFF", border: "#981E19" },
  Poison: { bg: "#A33EA1", text: "#FFFFFF", border: "#7F2A7E" },
  Ground: { bg: "#E2BF65", text: "#111827", border: "#C49D3F" },
  Flying: { bg: "#A98FF3", text: "#111827", border: "#8264DB" },
  Psychic: { bg: "#F95587", text: "#FFFFFF", border: "#D63164" },
  Bug: { bg: "#A6B91A", text: "#111827", border: "#839310" },
  Rock: { bg: "#B6A136", text: "#FFFFFF", border: "#8E7C22" },
  Ghost: { bg: "#735797", text: "#FFFFFF", border: "#563E75" },
  Dragon: { bg: "#6F35FC", text: "#FFFFFF", border: "#4E17D6" },
  Dark: { bg: "#705746", text: "#FFFFFF", border: "#523E30" },
  Steel: { bg: "#B7B7CE", text: "#111827", border: "#9090AD" },
  Fairy: { bg: "#D685AD", text: "#111827", border: "#B5608A" },
};

export const NATURES: NatureInfo[] = [
  { name: "Hardy" },
  { name: "Lonely", plus: "atk", minus: "def" },
  { name: "Brave", plus: "atk", minus: "spe" },
  { name: "Adamant", plus: "atk", minus: "spa" },
  { name: "Naughty", plus: "atk", minus: "spd" },
  { name: "Bold", plus: "def", minus: "atk" },
  { name: "Docile" },
  { name: "Relaxed", plus: "def", minus: "spe" },
  { name: "Impish", plus: "def", minus: "spa" },
  { name: "Lax", plus: "def", minus: "spd" },
  { name: "Timid", plus: "spe", minus: "atk" },
  { name: "Hasty", plus: "spe", minus: "def" },
  { name: "Serious" },
  { name: "Jolly", plus: "spe", minus: "spa" },
  { name: "Naive", plus: "spe", minus: "spd" },
  { name: "Modest", plus: "spa", minus: "atk" },
  { name: "Mild", plus: "spa", minus: "def" },
  { name: "Quiet", plus: "spa", minus: "spe" },
  { name: "Bashful" },
  { name: "Rash", plus: "spa", minus: "spd" },
  { name: "Calm", plus: "spd", minus: "atk" },
  { name: "Gentle", plus: "spd", minus: "def" },
  { name: "Sassy", plus: "spd", minus: "spe" },
  { name: "Careful", plus: "spd", minus: "spa" },
  { name: "Quirky" },
];

export const STAT_LABELS: Record<StatKey, string> = {
  hp: "HP",
  atk: "Atk",
  def: "Def",
  spa: "SpA",
  spd: "SpD",
  spe: "Spe",
};

export const STAT_KEYS: StatKey[] = ["hp", "atk", "def", "spa", "spd", "spe"];

let cachedSpecies: SpeciesSummary[] | null = null;
let cachedRegMdSpecies: SpeciesSummary[] | null = null;
let cachedMoves: MoveSummary[] | null = null;
let cachedItems: string[] | null = null;

export function isRegMdLegal(speciesName: string): boolean {
  const zaMega = ZA_MEGA_BY_NAME.get(speciesName.toLowerCase());
  if (zaMega) {
    return REG_MD_BASE_SPECIES.has(zaMega.baseSpecies);
  }
  const s = nationalDex.species.get(speciesName);
  if (!s || !s.exists) return false;
  if (s.forme && (s.forme.includes("Gmax") || s.forme.includes("Totem") || s.forme === "Starter")) {
    return false;
  }
  // Exclude Pikachu cap forms except Partner/standard
  if (s.baseSpecies === "Pikachu" && s.forme) return false;
  return REG_MD_BASE_SPECIES.has(s.baseSpecies) || REG_MD_BASE_SPECIES.has(s.name);
}

export function getAllSpecies(format?: FormatMode): SpeciesSummary[] {
  if (!cachedSpecies) {
    const list: SpeciesSummary[] = [];
    const seen = new Set<string>();
    for (const s of nationalDex.species.all()) {
      if (
        !s.exists ||
        s.isNonstandard === "CAP" ||
        s.isNonstandard === "Custom" ||
        s.isNonstandard === "Future" ||
        s.isNonstandard === "LGPE"
      ) {
        continue;
      }
      if (s.num <= 0) continue;
      if (s.forme && (s.forme.includes("Gmax") || s.forme.includes("Totem"))) continue;
      const abilities = Object.values(s.abilities).filter(Boolean) as string[];
      const bst =
        s.baseStats.hp +
        s.baseStats.atk +
        s.baseStats.def +
        s.baseStats.spa +
        s.baseStats.spd +
        s.baseStats.spe;
      seen.add(s.name.toLowerCase());
      list.push({
        id: s.id,
        name: s.name,
        num: s.num,
        types: [...s.types],
        baseStats: { ...s.baseStats },
        bst,
        abilities,
        tier: s.tier,
      });
    }
    for (const za of ZA_MEGAS) {
      if (!seen.has(za.name.toLowerCase())) {
        list.push(za);
      }
    }
    list.sort((a, b) => a.num - b.num || a.name.localeCompare(b.name));
    cachedSpecies = list;
  }

  if (format === "reg-md") {
    if (!cachedRegMdSpecies) {
      cachedRegMdSpecies = cachedSpecies.filter((s) => isRegMdLegal(s.name));
    }
    return cachedRegMdSpecies;
  }

  return cachedSpecies;
}

export function getSpeciesInfo(nameOrId: string): SpeciesSummary | undefined {
  const za = ZA_MEGA_BY_NAME.get(nameOrId.toLowerCase());
  if (za) return za;
  const s = nationalDex.species.get(nameOrId);
  if (!s || !s.exists) return undefined;
  const abilities = Object.values(s.abilities).filter(Boolean) as string[];
  const bst =
    s.baseStats.hp +
    s.baseStats.atk +
    s.baseStats.def +
    s.baseStats.spa +
    s.baseStats.spd +
    s.baseStats.spe;
  return {
    id: s.id,
    name: s.name,
    num: s.num,
    types: [...s.types],
    baseStats: { ...s.baseStats },
    bst,
    abilities,
    tier: s.tier,
  };
}

export function getAllMoves(): MoveSummary[] {
  if (cachedMoves) return cachedMoves;
  const list: MoveSummary[] = [];
  for (const m of gen9.moves.all()) {
    if (!m.exists || m.isNonstandard === "CAP" || m.isNonstandard === "Custom" || m.isZ || m.isMax) {
      continue;
    }
    list.push({
      id: m.id,
      name: m.name,
      type: m.type,
      category: m.category,
      basePower: m.basePower,
      accuracy: m.accuracy,
      pp: m.pp,
      priority: m.priority,
      isSound: Boolean(m.flags?.sound),
      shortDesc: m.shortDesc || m.desc || "",
    });
  }
  list.sort((a, b) => a.name.localeCompare(b.name));
  cachedMoves = list;
  return list;
}

export function getMoveInfo(nameOrId: string): MoveSummary | undefined {
  if (!nameOrId) return undefined;
  const m = gen9.moves.get(nameOrId);
  if (!m || !m.exists) return undefined;
  return {
    id: m.id,
    name: m.name,
    type: m.type,
    category: m.category,
    basePower: m.basePower,
    accuracy: m.accuracy,
    pp: m.pp,
    priority: m.priority,
    isSound: Boolean(m.flags?.sound),
    shortDesc: m.shortDesc || m.desc || "",
  };
}

const ATE_ABILITIES: Record<string, string> = {
  pixilate: "Fairy",
  aerilate: "Flying",
  refrigerate: "Ice",
  galvanize: "Electric",
  dragonize: "Dragon",
};

export function getEffectiveMoveType(
  move: MoveSummary,
  ability?: string
): { type: string; changedByAbility?: string } {
  const ab = ability?.trim().toLowerCase();
  if (!ab) return { type: move.type };

  if (move.type === "Normal" && ATE_ABILITIES[ab]) {
    return { type: ATE_ABILITIES[ab], changedByAbility: ability };
  }
  if (ab === "liquid voice" && move.isSound && move.type !== "Water") {
    return { type: "Water", changedByAbility: ability };
  }
  if (ab === "normalize" && move.type !== "Normal" && move.category !== "Status") {
    return { type: "Normal", changedByAbility: ability };
  }
  return { type: move.type };
}

export function getAllItems(): string[] {
  if (cachedItems) return cachedItems;
  const baseItems = nationalDex.items
    .all()
    .filter((i) => i.exists && i.isNonstandard !== "CAP" && i.isNonstandard !== "Custom")
    .map((i) => i.name);
  const items = Array.from(new Set([...baseItems, ...ZA_MEGA_STONES])).sort((a, b) =>
    a.localeCompare(b)
  );
  cachedItems = items;
  return items;
}

function getShowdownSpriteId(speciesName: string): string {
  const s = nationalDex.species.get(speciesName);
  const name = s?.exists ? s.name : speciesName;
  return name
    .toLowerCase()
    .replace(/['’.:\s]+/g, "")
    .replace(/[^a-z0-9-]/g, "");
}

export function getChampionsSpriteUrl(
  speciesName: string,
  shiny = false
): string | undefined {
  const za = ZA_MEGA_BY_NAME.get(speciesName.toLowerCase());
  const dexSpecies = za ? undefined : nationalDex.species.get(speciesName);
  const num = za ? za.num : dexSpecies?.exists ? dexSpecies.num : 0;
  if (!num || num <= 0) return undefined;

  const baseName = za
    ? za.baseSpecies
    : dexSpecies?.baseSpecies || dexSpecies?.name || speciesName;
  const fullName = za ? za.name : dexSpecies?.name || speciesName;
  const formePart = fullName
    .slice(baseName.length)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

  const padNum = String(num).padStart(4, "0");
  const dict = shiny ? CHAMPIONS_SHINY_SPRITES : CHAMPIONS_NORMAL_SPRITES;
  if (dict[`${padNum}${formePart}`]) return dict[`${padNum}${formePart}`];
  if (formePart.includes("mega") && dict[`${padNum}mega`]) {
    return dict[`${padNum}mega`];
  }
  return dict[padNum];
}

export function getSpriteUrl(speciesName: string, shiny = false): string {
  const champsUrl = getChampionsSpriteUrl(speciesName, shiny);
  if (champsUrl) return champsUrl;
  const spriteId = getShowdownSpriteId(speciesName);
  const folder = shiny ? "ani-shiny" : "ani";
  return `https://play.pokemonshowdown.com/sprites/${folder}/${spriteId}.gif`;
}

export function getFallbackSpriteUrl(speciesName: string, shiny = false): string {
  const spriteId = getShowdownSpriteId(speciesName);
  const folder = shiny ? "gen5-shiny" : "gen5";
  return `https://play.pokemonshowdown.com/sprites/${folder}/${spriteId}.png`;
}

export function getBaseFallbackSpriteUrl(speciesName: string, shiny = false): string {
  const za = ZA_MEGA_BY_NAME.get(speciesName.toLowerCase());
  const baseName = za ? za.baseSpecies : speciesName.split("-Mega")[0];
  const spriteId = getShowdownSpriteId(baseName);
  const folder = shiny ? "ani-shiny" : "ani";
  return `https://play.pokemonshowdown.com/sprites/${folder}/${spriteId}.gif`;
}

export function calculateStat(
  stat: StatKey,
  base: number,
  iv: number,
  ev: number,
  level: number,
  natureName: string,
  speciesName?: string
): number {
  if (stat === "hp") {
    if (speciesName?.toLowerCase() === "shedinja") return 1;
    return Math.floor(((2 * base + iv + Math.floor(ev / 4)) * level) / 100) + level + 10;
  }
  const raw = Math.floor(((2 * base + iv + Math.floor(ev / 4)) * level) / 100) + 5;
  const nature = NATURES.find((n) => n.name.toLowerCase() === natureName.toLowerCase());
  if (!nature) return raw;
  if (nature.plus === stat) return Math.floor(raw * 1.1);
  if (nature.minus === stat) return Math.floor(raw * 0.9);
  return raw;
}

export function calculateAllStats(member: TeamMember): StatsTable {
  const species = getSpeciesInfo(member.species);
  const base = species?.baseStats ?? { hp: 80, atk: 80, def: 80, spa: 80, spd: 80, spe: 80 };
  return {
    hp: calculateStat("hp", base.hp, member.ivs.hp, member.evs.hp, member.level, member.nature, member.species),
    atk: calculateStat("atk", base.atk, member.ivs.atk, member.evs.atk, member.level, member.nature),
    def: calculateStat("def", base.def, member.ivs.def, member.evs.def, member.level, member.nature),
    spa: calculateStat("spa", base.spa, member.ivs.spa, member.evs.spa, member.level, member.nature),
    spd: calculateStat("spd", base.spd, member.ivs.spd, member.evs.spd, member.level, member.nature),
    spe: calculateStat("spe", base.spe, member.ivs.spe, member.evs.spe, member.level, member.nature),
  };
}

export function getTotalEvs(evs: StatsTable): number {
  return evs.hp + evs.atk + evs.def + evs.spa + evs.spd + evs.spe;
}

// Type effectiveness chart: attackingType -> defendingType -> multiplier
const TYPE_CHART_RAW: Record<string, Record<string, number>> = {
  Normal: { Rock: 0.5, Ghost: 0, Steel: 0.5 },
  Fire: { Fire: 0.5, Water: 0.5, Grass: 2, Ice: 2, Bug: 2, Rock: 0.5, Dragon: 0.5, Steel: 2 },
  Water: { Fire: 2, Water: 0.5, Grass: 0.5, Ground: 2, Rock: 2, Dragon: 0.5 },
  Electric: { Water: 2, Electric: 0.5, Grass: 0.5, Ground: 0, Flying: 2, Dragon: 0.5 },
  Grass: { Fire: 0.5, Water: 2, Grass: 0.5, Poison: 0.5, Ground: 2, Flying: 0.5, Bug: 0.5, Rock: 2, Dragon: 0.5, Steel: 0.5 },
  Ice: { Fire: 0.5, Water: 0.5, Grass: 2, Ice: 0.5, Ground: 2, Flying: 2, Dragon: 2, Steel: 0.5 },
  Fighting: { Normal: 2, Ice: 2, Poison: 0.5, Flying: 0.5, Psychic: 0.5, Bug: 0.5, Rock: 2, Ghost: 0, Dark: 2, Steel: 2, Fairy: 0.5 },
  Poison: { Grass: 2, Poison: 0.5, Ground: 0.5, Rock: 0.5, Ghost: 0.5, Steel: 0, Fairy: 2 },
  Ground: { Fire: 2, Electric: 2, Grass: 0.5, Poison: 2, Flying: 0, Bug: 0.5, Rock: 2, Steel: 2 },
  Flying: { Electric: 0.5, Grass: 2, Fighting: 2, Bug: 2, Rock: 0.5, Steel: 0.5 },
  Psychic: { Fighting: 2, Poison: 2, Psychic: 0.5, Dark: 0, Steel: 0.5 },
  Bug: { Fire: 0.5, Grass: 2, Fighting: 0.5, Poison: 0.5, Flying: 0.5, Psychic: 2, Ghost: 0.5, Dark: 2, Steel: 0.5, Fairy: 0.5 },
  Rock: { Fire: 2, Ice: 2, Fighting: 0.5, Ground: 0.5, Flying: 2, Bug: 2, Steel: 0.5 },
  Ghost: { Normal: 0, Psychic: 2, Ghost: 2, Dark: 0.5 },
  Dragon: { Dragon: 2, Steel: 0.5, Fairy: 0 },
  Dark: { Fighting: 0.5, Psychic: 2, Ghost: 2, Dark: 0.5, Fairy: 0.5 },
  Steel: { Fire: 0.5, Water: 0.5, Electric: 0.5, Ice: 2, Rock: 2, Steel: 0.5, Fairy: 2 },
  Fairy: { Fire: 0.5, Fighting: 2, Poison: 0.5, Dragon: 2, Dark: 2, Steel: 0.5 },
};

export function getTypeEffectiveness(
  attackType: string,
  defenderTypes: string[],
  ability?: string
): number {
  let mult = 1;
  const chart = TYPE_CHART_RAW[attackType] || {};
  for (const defType of defenderTypes) {
    if (chart[defType] !== undefined) {
      mult *= chart[defType];
    }
  }
  const ab = ability?.toLowerCase();
  if (ab === "levitate" && attackType === "Ground") return 0;
  if (ab === "earth eater" && attackType === "Ground") return 0;
  if ((ab === "flash fire" || ab === "well-baked body") && attackType === "Fire") return 0;
  if ((ab === "water absorb" || ab === "storm drain" || ab === "dry skin") && attackType === "Water") return 0;
  if ((ab === "volt absorb" || ab === "lightning rod" || ab === "motor drive") && attackType === "Electric") return 0;
  if (ab === "sap sipper" && attackType === "Grass") return 0;
  if (ab === "thick fat" && (attackType === "Fire" || attackType === "Ice")) mult *= 0.5;
  if (ab === "purifying salt" && attackType === "Ghost") mult *= 0.5;
  return mult;
}

export interface TypeDefenseSummary {
  type: string;
  weak4x: number;
  weak2x: number;
  neutral: number;
  resist2x: number;
  resist4x: number;
  immune: number;
  score: number;
  multipliers: (number | null)[];
}

export function analyzeTeamDefense(members: TeamMember[]): TypeDefenseSummary[] {
  return ALL_TYPES.map((atkType) => {
    let weak4x = 0;
    let weak2x = 0;
    let neutral = 0;
    let resist2x = 0;
    let resist4x = 0;
    let immune = 0;
    const multipliers: (number | null)[] = [];

    for (const m of members) {
      const info = getSpeciesInfo(m.species);
      if (!info) {
        multipliers.push(null);
        continue;
      }
      const mult = getTypeEffectiveness(atkType, info.types, m.ability);
      multipliers.push(mult);
      if (mult === 0) immune++;
      else if (mult === 0.25) resist4x++;
      else if (mult === 0.5) resist2x++;
      else if (mult === 1) neutral++;
      else if (mult === 2) weak2x++;
      else if (mult === 4) weak4x++;
    }

    const score = immune * 2 + resist4x * 1.5 + resist2x * 1 - weak2x * 1 - weak4x * 2;
    return {
      type: atkType,
      weak4x,
      weak2x,
      neutral,
      resist2x,
      resist4x,
      immune,
      score,
      multipliers,
    };
  });
}

export interface TypeOffenseSummary {
  type: string;
  superEffectiveCount: number;
  stabSuperEffectiveCount: number;
  coveredBy: string[];
}

export function analyzeTeamOffense(members: TeamMember[]): TypeOffenseSummary[] {
  return ALL_TYPES.map((defType) => {
    let superEffectiveCount = 0;
    let stabSuperEffectiveCount = 0;
    const coveredBy: string[] = [];

    for (const m of members) {
      const info = getSpeciesInfo(m.species);
      if (!info) continue;
      let memberHitsSE = false;
      let memberHitsStabSE = false;
      for (const moveName of m.moves) {
        if (!moveName) continue;
        const move = getMoveInfo(moveName);
        if (!move || move.category === "Status") continue;
        const effectiveType = getEffectiveMoveType(move, m.ability).type;
        const eff = getTypeEffectiveness(effectiveType, [defType]);
        if (eff >= 2) {
          memberHitsSE = true;
          if (info.types.includes(effectiveType)) {
            memberHitsStabSE = true;
          }
        }
      }
      if (memberHitsSE) {
        superEffectiveCount++;
        coveredBy.push(m.species);
      }
      if (memberHitsStabSE) {
        stabSuperEffectiveCount++;
      }
    }

    return {
      type: defType,
      superEffectiveCount,
      stabSuperEffectiveCount,
      coveredBy,
    };
  });
}

export function createDefaultMember(speciesName: string, format: FormatMode = "reg-md"): TeamMember {
  const info = getSpeciesInfo(speciesName);
  const firstType = info?.types[0] || "Normal";
  const firstAbility = info?.abilities[0] || "";
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    species: info?.name || speciesName,
    item: "",
    ability: firstAbility,
    nature: "Serious",
    teraType: firstType,
    level: format === "singles" ? 100 : 50,
    gender: "",
    shiny: false,
    evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
    ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
    moves: ["", "", "", ""],
  };
}
