export type FormatMode = "reg-md" | "vgc" | "singles";

export type StatKey = "hp" | "atk" | "def" | "spa" | "spd" | "spe";

export type StatsTable = Record<StatKey, number>;

export interface TeamMember {
  id: string;
  species: string;
  nickname?: string;
  item: string;
  ability: string;
  nature: string;
  teraType: string;
  level: number;
  gender?: "M" | "F" | "";
  shiny?: boolean;
  evs: StatsTable;
  ivs: StatsTable;
  moves: [string, string, string, string];
}

export interface TeamData {
  id: string;
  name: string;
  format: FormatMode;
  members: TeamMember[];
}

export interface NatureInfo {
  name: string;
  plus?: Exclude<StatKey, "hp">;
  minus?: Exclude<StatKey, "hp">;
}

export interface SpeciesSummary {
  id: string;
  name: string;
  num: number;
  types: string[];
  baseStats: StatsTable;
  bst: number;
  abilities: string[];
  tier?: string;
}

export interface MoveSummary {
  id: string;
  name: string;
  type: string;
  category: "Physical" | "Special" | "Status";
  basePower: number;
  accuracy: number | true;
  pp: number;
  priority: number;
  isSound?: boolean;
  shortDesc: string;
}

export interface MetaPreset {
  species: string;
  format: FormatMode | "both" | "all";
  roles: string[];
  summary: string;
  set: Omit<TeamMember, "id">;
}
