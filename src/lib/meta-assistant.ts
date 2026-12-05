import type { FormatMode, MetaPreset, TeamMember } from "@/types/pokemon";
import {
  analyzeTeamDefense,
  analyzeTeamOffense,
  calculateAllStats,
  calculateStat,
  getAllSpecies,
  getSpeciesInfo,
  getTypeEffectiveness,
  isRegMdLegal,
} from "@/lib/pokemon-data";

export const META_PRESETS: MetaPreset[] = [
  {
    species: "Heatran-Mega",
    format: "reg-md",
    roles: ["Special Sweeper", "Bulky Support", "Fire/Steel Core"],
    summary: "Reg M-D Mega powerhouse with 175 SpA, Fire/Steel typing, and Water Compaction.",
    set: {
      species: "Heatran-Mega",
      item: "Heatranite",
      ability: "Water Compaction",
      nature: "Modest",
      teraType: "Grass",
      level: 50,
      evs: { hp: 252, atk: 0, def: 4, spa: 252, spd: 0, spe: 0 },
      ivs: { hp: 31, atk: 0, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Heat Wave", "Earth Power", "Flash Cannon", "Protect"],
    },
  },
  {
    species: "Dragonite-Mega",
    format: "reg-md",
    roles: ["Special Sweeper", "Mixed Sweeper", "Priority"],
    summary: "Legends Z-A Mega Dragonite with 145 SpA, Multiscale, and Extreme Speed / Draco Meteor.",
    set: {
      species: "Dragonite-Mega",
      item: "Dragonitite",
      ability: "Multiscale",
      nature: "Timid",
      teraType: "Normal",
      level: 50,
      evs: { hp: 4, atk: 0, def: 0, spa: 252, spd: 0, spe: 252 },
      ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Draco Meteor", "Hurricane", "Extreme Speed", "Protect"],
    },
  },
  {
    species: "Garchomp-Mega-Z",
    format: "reg-md",
    roles: ["Physical Breaker", "Speed Control"],
    summary: "151 Base Speed Z-Mega with 130 Atk / 141 SpA and Tough Claws.",
    set: {
      species: "Garchomp-Mega-Z",
      item: "Garchompite Z",
      ability: "Tough Claws",
      nature: "Jolly",
      teraType: "Ground",
      level: 50,
      evs: { hp: 4, atk: 252, def: 0, spa: 0, spd: 0, spe: 252 },
      ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Earthquake", "Dragon Claw", "Rock Slide", "Protect"],
    },
  },
  {
    species: "Lucario-Mega-Z",
    format: "reg-md",
    roles: ["Special Sweeper", "Speed Control"],
    summary: "151 Base Speed Z-Mega with 164 SpA, Prankster, and Aura Sphere / Flash Cannon.",
    set: {
      species: "Lucario-Mega-Z",
      item: "Lucarionite Z",
      ability: "Prankster",
      nature: "Timid",
      teraType: "Steel",
      level: 50,
      evs: { hp: 4, atk: 0, def: 0, spa: 252, spd: 0, spe: 252 },
      ivs: { hp: 31, atk: 0, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Aura Sphere", "Flash Cannon", "Vacuum Wave", "Protect"],
    },
  },
  {
    species: "Tatsugiri-Mega",
    format: "reg-md",
    roles: ["Special Sweeper"],
    summary: "Reg M-D Mega Tatsugiri with 155 SpA and Special Order.",
    set: {
      species: "Tatsugiri-Mega",
      item: "Tatsugirite",
      ability: "Special Order",
      nature: "Timid",
      teraType: "Water",
      level: 50,
      evs: { hp: 4, atk: 0, def: 0, spa: 252, spd: 0, spe: 252 },
      ivs: { hp: 31, atk: 0, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Draco Meteor", "Muddy Water", "Icy Wind", "Protect"],
    },
  },
  {
    species: "Latios-Mega",
    format: "reg-md",
    roles: ["Special Sweeper", "Speed Control", "Tailwind"],
    summary: "Reg M-D Mega powerhouse with 160 SpA, Levitate, and fast Luster Purge / Draco Meteor.",
    set: {
      species: "Latios-Mega",
      item: "Latiosite",
      ability: "Levitate",
      nature: "Timid",
      teraType: "Dragon",
      level: 50,
      evs: { hp: 4, atk: 0, def: 0, spa: 252, spd: 0, spe: 252 },
      ivs: { hp: 31, atk: 0, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Luster Purge", "Draco Meteor", "Tailwind", "Protect"],
    },
  },
  {
    species: "Latias-Mega",
    format: "reg-md",
    roles: ["Bulky Support", "Special Sweeper", "Speed Control"],
    summary: "Reg M-D bulky Mega with 120/150 defenses, Levitate, and Calm Mind / Mist Ball.",
    set: {
      species: "Latias-Mega",
      item: "Latiasite",
      ability: "Levitate",
      nature: "Timid",
      teraType: "Steel",
      level: 50,
      evs: { hp: 252, atk: 0, def: 68, spa: 4, spd: 4, spe: 180 },
      ivs: { hp: 31, atk: 0, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Mist Ball", "Draco Meteor", "Calm Mind", "Recover"],
    },
  },
  {
    species: "Heatran",
    format: "reg-md",
    roles: ["Special Sweeper", "Bulky Support", "Fire/Steel Core"],
    summary: "Reg M-D Fire/Steel anchor with Heat Wave spread, Earth Power, and Flash Fire.",
    set: {
      species: "Heatran",
      item: "Leftovers",
      ability: "Flash Fire",
      nature: "Modest",
      teraType: "Grass",
      level: 50,
      evs: { hp: 252, atk: 0, def: 4, spa: 252, spd: 0, spe: 0 },
      ivs: { hp: 31, atk: 0, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Heat Wave", "Earth Power", "Flash Cannon", "Protect"],
    },
  },
  {
    species: "Regieleki",
    format: "reg-md",
    roles: ["Speed Control", "Special Sweeper", "Pivot"],
    summary: "Fastest Pokémon in Reg M-D (200 Base Speed) with Electroweb Speed Control & Volt Switch.",
    set: {
      species: "Regieleki",
      item: "Focus Sash",
      ability: "Transistor",
      nature: "Timid",
      teraType: "Electric",
      level: 50,
      evs: { hp: 4, atk: 0, def: 0, spa: 252, spd: 0, spe: 252 },
      ivs: { hp: 31, atk: 0, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Thunderbolt", "Electroweb", "Volt Switch", "Protect"],
    },
  },
  {
    species: "Dondozo",
    format: "reg-md",
    roles: ["Physical Breaker", "Bulky Support"],
    summary: "Reg M-D Unaware tank that pairs with Tatsugiri for Commander sweeps.",
    set: {
      species: "Dondozo",
      item: "Leftovers",
      ability: "Unaware",
      nature: "Adamant",
      teraType: "Grass",
      level: 50,
      evs: { hp: 252, atk: 252, def: 0, spa: 0, spd: 4, spe: 0 },
      ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Wave Crash", "Order Up", "Earthquake", "Protect"],
    },
  },
  {
    species: "Tatsugiri",
    format: "reg-md",
    roles: ["Special Sweeper", "Commander"],
    summary: "Reg M-D Commander partner for Dondozo with fast Draco Meteor & Muddy Water.",
    set: {
      species: "Tatsugiri",
      item: "Choice Scarf",
      ability: "Commander",
      nature: "Timid",
      teraType: "Dragon",
      level: 50,
      evs: { hp: 4, atk: 0, def: 0, spa: 252, spd: 0, spe: 252 },
      ivs: { hp: 31, atk: 0, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Draco Meteor", "Muddy Water", "Icy Wind", "Helping Hand"],
    },
  },
  {
    species: "Whimsicott",
    format: "reg-md",
    roles: ["Speed Control", "Tailwind", "Bulky Support"],
    summary: "Prankster Tailwind, Encore, and Helping Hand support staple in Reg M-D.",
    set: {
      species: "Whimsicott",
      item: "Focus Sash",
      ability: "Prankster",
      nature: "Timid",
      teraType: "Ghost",
      level: 50,
      evs: { hp: 4, atk: 0, def: 0, spa: 252, spd: 0, spe: 252 },
      ivs: { hp: 31, atk: 0, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Moonblast", "Tailwind", "Encore", "Protect"],
    },
  },
  {
    species: "Archaludon",
    format: "reg-md",
    roles: ["Special Sweeper", "Bulky Support", "Steel/Dragon"],
    summary: "Stamina + Body Press / Electro Shot powerhouse that pairs with Pelipper Rain.",
    set: {
      species: "Archaludon",
      item: "Assault Vest",
      ability: "Stamina",
      nature: "Modest",
      teraType: "Grass",
      level: 50,
      evs: { hp: 252, atk: 0, def: 4, spa: 252, spd: 0, spe: 0 },
      ivs: { hp: 31, atk: 0, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Draco Meteor", "Flash Cannon", "Electro Shot", "Body Press"],
    },
  },
  {
    species: "Dragonite",
    format: "reg-md",
    roles: ["Physical Breaker", "Priority"],
    summary: "Multiscale + Extreme Speed priority cleaner and Tailwind/Scale Shot threat.",
    set: {
      species: "Dragonite",
      item: "Choice Band",
      ability: "Inner Focus",
      nature: "Adamant",
      teraType: "Normal",
      level: 50,
      evs: { hp: 4, atk: 252, def: 0, spa: 0, spd: 0, spe: 252 },
      ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Extreme Speed", "Outrage", "Stomping Tantrum", "Aerial Ace"],
    },
  },
  {
    species: "Gardevoir-Mega",
    format: "reg-md",
    roles: ["Special Sweeper", "Trick Room"],
    summary: "Pixilate Hyper Voice spread nuker with massive 165 Special Attack.",
    set: {
      species: "Gardevoir-Mega",
      item: "Gardevoirite",
      ability: "Pixilate",
      nature: "Timid",
      teraType: "Fairy",
      level: 50,
      evs: { hp: 4, atk: 0, def: 0, spa: 252, spd: 0, spe: 252 },
      ivs: { hp: 31, atk: 0, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Hyper Voice", "Psychic", "Trick Room", "Protect"],
    },
  },
  {
    species: "Incineroar",
    format: "vgc",
    roles: ["Intimidate", "Pivot", "Fake Out", "Bulky Support"],
    summary: "Premier VGC Intimidate pivot with Fake Out, Parting Shot, and Fire/Dark utility.",
    set: {
      species: "Incineroar",
      item: "Safety Goggles",
      ability: "Intimidate",
      nature: "Careful",
      teraType: "Ghost",
      level: 50,
      evs: { hp: 252, atk: 4, def: 100, spa: 0, spd: 148, spe: 4 },
      ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Fake Out", "Flare Blitz", "Knock Off", "Parting Shot"],
    },
  },
  {
    species: "Flutter Mane",
    format: "vgc",
    roles: ["Special Sweeper", "Speed Control", "Fairy/Ghost"],
    summary: "Blistering fast Special Attacker with Protosynthesis and Icy Wind/Moonblast pressure.",
    set: {
      species: "Flutter Mane",
      item: "Booster Energy",
      ability: "Protosynthesis",
      nature: "Timid",
      teraType: "Fairy",
      level: 50,
      evs: { hp: 100, atk: 0, def: 132, spa: 124, spd: 4, spe: 148 },
      ivs: { hp: 31, atk: 0, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Moonblast", "Shadow Ball", "Icy Wind", "Protect"],
    },
  },
  {
    species: "Rillaboom",
    format: "both",
    roles: ["Pivot", "Priority", "Terrain Control", "Physical Breaker"],
    summary: "Grassy Surge setter with Grassy Glide priority, Fake Out, and U-turn momentum.",
    set: {
      species: "Rillaboom",
      item: "Assault Vest",
      ability: "Grassy Surge",
      nature: "Adamant",
      teraType: "Fire",
      level: 50,
      evs: { hp: 252, atk: 116, def: 4, spa: 0, spd: 76, spe: 60 },
      ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Fake Out", "Grassy Glide", "Wood Hammer", "U-turn"],
    },
  },
  {
    species: "Urshifu-Rapid-Strike",
    format: "vgc",
    roles: ["Physical Breaker", "Priority", "Anti-Protect"],
    summary: "Unseen Fist bypasses Protect; Surging Strikes breaks sashes and Focus Sash leads.",
    set: {
      species: "Urshifu-Rapid-Strike",
      item: "Choice Scarf",
      ability: "Unseen Fist",
      nature: "Adamant",
      teraType: "Water",
      level: 50,
      evs: { hp: 4, atk: 252, def: 0, spa: 0, spd: 0, spe: 252 },
      ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Surging Strikes", "Close Combat", "Aqua Jet", "U-turn"],
    },
  },
  {
    species: "Tornadus",
    format: "vgc",
    roles: ["Speed Control", "Tailwind", "Weather Setter"],
    summary: "Prankster Tailwind & Rain Dance/Sunny Day enabler with Bleakwind Storm.",
    set: {
      species: "Tornadus",
      item: "Covert Cloak",
      ability: "Prankster",
      nature: "Timid",
      teraType: "Steel",
      level: 50,
      evs: { hp: 252, atk: 0, def: 116, spa: 4, spd: 4, spe: 132 },
      ivs: { hp: 31, atk: 0, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Bleakwind Storm", "Tailwind", "Rain Dance", "Protect"],
    },
  },
  {
    species: "Raging Bolt",
    format: "vgc",
    roles: ["Special Sweeper", "Priority", "Bulky Offense"],
    summary: "Electric/Dragon tank with Thunderclap priority and massive Special Attack.",
    set: {
      species: "Raging Bolt",
      item: "Leftovers",
      ability: "Protosynthesis",
      nature: "Modest",
      teraType: "Fairy",
      level: 50,
      evs: { hp: 188, atk: 0, def: 132, spa: 108, spd: 76, spe: 4 },
      ivs: { hp: 31, atk: 20, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Thunderclap", "Draco Meteor", "Calm Mind", "Protect"],
    },
  },
  {
    species: "Amoonguss",
    format: "vgc",
    roles: ["Redirector", "Sleep Control", "Bulky Support"],
    summary: "Rage Powder redirection, Spore pressure, and Pollen Puff healing with Regenerator.",
    set: {
      species: "Amoonguss",
      item: "Rocky Helmet",
      ability: "Regenerator",
      nature: "Sassy",
      teraType: "Water",
      level: 50,
      evs: { hp: 236, atk: 0, def: 156, spa: 0, spd: 116, spe: 0 },
      ivs: { hp: 31, atk: 0, def: 31, spa: 31, spd: 31, spe: 0 },
      moves: ["Spore", "Rage Powder", "Pollen Puff", "Protect"],
    },
  },
  {
    species: "Ogerpon-Wellspring",
    format: "both",
    roles: ["Redirector", "Physical Breaker", "Water Immunity"],
    summary: "Water Absorb + Follow Me utility paired with Ivy Cudgel offensive pressure.",
    set: {
      species: "Ogerpon-Wellspring",
      item: "Wellspring Mask",
      ability: "Water Absorb",
      nature: "Jolly",
      teraType: "Water",
      level: 50,
      evs: { hp: 252, atk: 4, def: 116, spa: 0, spd: 4, spe: 132 },
      ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Ivy Cudgel", "Horn Leech", "Follow Me", "Spiky Shield"],
    },
  },
  {
    species: "Chien-Pao",
    format: "vgc",
    roles: ["Physical Breaker", "Priority", "Speed Control"],
    summary: "Sword of Ruin boosts physical teammates' damage by 25% with Sucker Punch & Icicle Crash.",
    set: {
      species: "Chien-Pao",
      item: "Focus Sash",
      ability: "Sword of Ruin",
      nature: "Jolly",
      teraType: "Ghost",
      level: 50,
      evs: { hp: 4, atk: 252, def: 0, spa: 0, spd: 0, spe: 252 },
      ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Icicle Crash", "Sucker Punch", "Sacred Sword", "Protect"],
    },
  },
  {
    species: "Farigiraf",
    format: "vgc",
    roles: ["Anti-Priority", "Trick Room", "Bulky Support"],
    summary: "Armor Tail blocks Fake Out and Extreme Speed while enabling Trick Room or Helping Hand.",
    set: {
      species: "Farigiraf",
      item: "Throat Spray",
      ability: "Armor Tail",
      nature: "Modest",
      teraType: "Fairy",
      level: 50,
      evs: { hp: 228, atk: 0, def: 116, spa: 108, spd: 52, spe: 4 },
      ivs: { hp: 31, atk: 0, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Hyper Voice", "Psychic", "Trick Room", "Protect"],
    },
  },
  {
    species: "Gholdengo",
    format: "both",
    roles: ["Special Sweeper", "Status Immune", "Spinblocker"],
    summary: "Good as Gold blocks status moves; Make It Rain dishes massive Steel spread damage.",
    set: {
      species: "Gholdengo",
      item: "Choice Specs",
      ability: "Good as Gold",
      nature: "Timid",
      teraType: "Steel",
      level: 50,
      evs: { hp: 4, atk: 0, def: 0, spa: 252, spd: 0, spe: 252 },
      ivs: { hp: 31, atk: 0, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Make It Rain", "Shadow Ball", "Thunderbolt", "Trick"],
    },
  },
  {
    species: "Kingambit",
    format: "both",
    roles: ["Physical Breaker", "Priority", "Late-Game Cleaner"],
    summary: "Supreme Overlord + Sucker Punch makes Kingambit the deadliest late-game sweeper.",
    set: {
      species: "Kingambit",
      item: "Black Glasses",
      ability: "Supreme Overlord",
      nature: "Adamant",
      teraType: "Dark",
      level: 100,
      evs: { hp: 252, atk: 252, def: 4, spa: 0, spd: 0, spe: 0 },
      ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Kowtow Cleave", "Sucker Punch", "Iron Head", "Swords Dance"],
    },
  },
  {
    species: "Great Tusk",
    format: "singles",
    roles: ["Hazard Control", "Hazard Setter", "Physical Breaker"],
    summary: "Premier OU Rapid Spinner, Stealth Rocker, and Ground/Fighting breaker.",
    set: {
      species: "Great Tusk",
      item: "Booster Energy",
      ability: "Protosynthesis",
      nature: "Jolly",
      teraType: "Steel",
      level: 100,
      evs: { hp: 4, atk: 252, def: 0, spa: 0, spd: 0, spe: 252 },
      ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Headlong Rush", "Close Combat", "Ice Spinner", "Rapid Spin"],
    },
  },
  {
    species: "Dragapult",
    format: "singles",
    roles: ["Pivot", "Special Sweeper", "Speed Control"],
    summary: "142 Base Speed pivot with U-turn, Hex/Shadow Ball, and Draco Meteor.",
    set: {
      species: "Dragapult",
      item: "Choice Specs",
      ability: "Infiltrator",
      nature: "Timid",
      teraType: "Ghost",
      level: 100,
      evs: { hp: 0, atk: 0, def: 0, spa: 252, spd: 4, spe: 252 },
      ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Shadow Ball", "Draco Meteor", "Flamethrower", "U-turn"],
    },
  },
  {
    species: "Iron Valiant",
    format: "singles",
    roles: ["Speed Control", "Mixed Sweeper", "Late-Game Cleaner"],
    summary: "Booster Energy Speed sweeper with Moonblast, Close Combat, and Encore utility.",
    set: {
      species: "Iron Valiant",
      item: "Booster Energy",
      ability: "Quark Drive",
      nature: "Naive",
      teraType: "Fairy",
      level: 100,
      evs: { hp: 0, atk: 4, def: 0, spa: 252, spd: 0, spe: 252 },
      ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Moonblast", "Close Combat", "Knock Off", "Encore"],
    },
  },
  {
    species: "Ting-Lu",
    format: "both",
    roles: ["Hazard Setter", "Bulky Support", "Special Wall"],
    summary: "Vessel of Ruin cuts opposing Special Attack by 25%; sets Stealth Rock and Spikes.",
    set: {
      species: "Ting-Lu",
      item: "Leftovers",
      ability: "Vessel of Ruin",
      nature: "Careful",
      teraType: "Poison",
      level: 100,
      evs: { hp: 252, atk: 4, def: 0, spa: 0, spd: 252, spe: 0 },
      ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Earthquake", "Ruination", "Stealth Rock", "Whirlwind"],
    },
  },
  {
    species: "Landorus-Therian",
    format: "singles",
    roles: ["Intimidate", "Pivot", "Hazard Setter"],
    summary: "Classic Intimidate + U-turn + Stealth Rock Ground/Flying glue.",
    set: {
      species: "Landorus-Therian",
      item: "Rocky Helmet",
      ability: "Intimidate",
      nature: "Impish",
      teraType: "Water",
      level: 100,
      evs: { hp: 252, atk: 4, def: 252, spa: 0, spd: 0, spe: 0 },
      ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Earthquake", "U-turn", "Stealth Rock", "Taunt"],
    },
  },
  {
    species: "Pelipper",
    format: "both",
    roles: ["Weather Setter", "Tailwind", "Pivot"],
    summary: "Drizzle setter enabling Rain sweepers, Hurricane, and Weather Ball.",
    set: {
      species: "Pelipper",
      item: "Focus Sash",
      ability: "Drizzle",
      nature: "Modest",
      teraType: "Ghost",
      level: 50,
      evs: { hp: 4, atk: 0, def: 0, spa: 252, spd: 0, spe: 252 },
      ivs: { hp: 31, atk: 0, def: 31, spa: 31, spd: 31, spe: 31 },
      moves: ["Weather Ball", "Hurricane", "Tailwind", "Protect"],
    },
  },
];

export type MetaSpeedSpread = "max" | "neutral" | "uninvested" | "min";

export interface SpeedTierEntry {
  id: string;
  species: string;
  name: string;
  baseSpe: number;
  speed: number;
  scarfOrPlus1: number;
  tailwindOrPlus2: number;
  isUserTeam: boolean;
  isThreat?: boolean;
  tag: string;
}

function matchesFormat(
  presetFormat: MetaPreset["format"],
  activeFormat: FormatMode,
  species: string
): boolean {
  if (activeFormat === "reg-md") {
    if (!isRegMdLegal(species)) return false;
    return presetFormat === "reg-md" || presetFormat === "vgc" || presetFormat === "both" || presetFormat === "all";
  }
  if (presetFormat === "all" || presetFormat === "both") return true;
  return presetFormat === activeFormat;
}

export function getSpeedTiers(
  members: TeamMember[],
  format: FormatMode,
  metaSpread: MetaSpeedSpread = "max",
  threats: TeamMember[] = []
): SpeedTierEntry[] {
  const entries: SpeedTierEntry[] = [];
  const threatSpeciesSet = new Set(threats.map((t) => t.species.toLowerCase()));

  for (const m of members) {
    const stats = calculateAllStats(m);
    const info = getSpeciesInfo(m.species);
    const baseSpe = stats.spe;
    entries.push({
      id: m.id,
      species: m.species,
      name: m.nickname ? `${m.nickname} (${m.species})` : m.species,
      baseSpe: info?.baseStats.spe ?? 0,
      speed: baseSpe,
      scarfOrPlus1: Math.floor(baseSpe * 1.5),
      tailwindOrPlus2: baseSpe * 2,
      isUserTeam: true,
      tag: `${m.nature} ${m.evs.spe} Spe`,
    });
  }

  const level = format === "singles" ? 100 : 50;
  const allSpecies = getAllSpecies(format);

  const spreadNature =
    metaSpread === "max"
      ? "Jolly"
      : metaSpread === "min"
        ? "Brave"
        : "Serious";
  const spreadEv = metaSpread === "max" || metaSpread === "neutral" ? 252 : 0;
  const spreadIv = metaSpread === "min" ? 0 : 31;
  const spreadTag =
    metaSpread === "max"
      ? "252+ Spe"
      : metaSpread === "neutral"
        ? "252 Spe"
        : metaSpread === "uninvested"
          ? "0 Spe"
          : "0- Spe (TR)";

  for (const s of allSpecies) {
    const speStat = calculateStat(
      "spe",
      s.baseStats.spe,
      spreadIv,
      spreadEv,
      level,
      spreadNature,
      s.name
    );
    entries.push({
      id: `dex-${s.id}`,
      species: s.name,
      name: s.name,
      baseSpe: s.baseStats.spe,
      speed: speStat,
      scarfOrPlus1: Math.floor(speStat * 1.5),
      tailwindOrPlus2: speStat * 2,
      isUserTeam: false,
      isThreat: threatSpeciesSet.has(s.name.toLowerCase()),
      tag: `Base ${s.baseStats.spe} · ${spreadTag}`,
    });
  }

  return entries.sort((a, b) => b.speed - a.speed || b.baseSpe - a.baseSpe);
}

export interface SmartSuggestion {
  preset: MetaPreset;
  score: number;
  reasons: string[];
}

export function getSmartSuggestions(
  members: TeamMember[],
  format: FormatMode,
  threats: TeamMember[] = []
): SmartSuggestion[] {
  const existingSpecies = new Set(members.map((m) => m.species.toLowerCase()));
  const defense = analyzeTeamDefense(members);
  const offense = analyzeTeamOffense(members);

  const urgentWeakTypes = defense
    .filter((d) => d.weak2x + d.weak4x >= 2 && d.resist2x + d.resist4x + d.immune === 0)
    .map((d) => d.type);

  const weakTypes = defense
    .filter((d) => d.score < 0)
    .map((d) => d.type);

  const uncoveredOffenseTypes = offense
    .filter((o) => o.superEffectiveCount === 0)
    .map((o) => o.type);

  const existingRoles = new Set<string>();
  for (const m of members) {
    const ab = m.ability.toLowerCase();
    if (ab === "intimidate") existingRoles.add("Intimidate");
    if (m.moves.some((mv) => ["Tailwind", "Icy Wind", "Trick Room", "Electroweb"].includes(mv))) {
      existingRoles.add("Speed Control");
    }
    if (m.moves.some((mv) => ["Follow Me", "Rage Powder"].includes(mv))) {
      existingRoles.add("Redirector");
    }
    if (m.moves.some((mv) => ["U-turn", "Volt Switch", "Parting Shot", "Flip Turn"].includes(mv))) {
      existingRoles.add("Pivot");
    }
    if (m.moves.some((mv) => ["Stealth Rock", "Spikes", "Rapid Spin", "Defog"].includes(mv))) {
      existingRoles.add("Hazard Control");
    }
  }

  const candidates = META_PRESETS.filter(
    (p) =>
      !existingSpecies.has(p.species.toLowerCase()) &&
      matchesFormat(p.format, format, p.species)
  );

  const scored: SmartSuggestion[] = candidates.map((preset) => {
    let score = 10;
    const reasons: string[] = [];
    const info = getSpeciesInfo(preset.species);

    if (info) {
      const resistedUrgent: string[] = [];
      const resistedWeak: string[] = [];

      for (const t of urgentWeakTypes) {
        const mult = getTypeEffectiveness(t, info.types, preset.set.ability);
        if (mult <= 0.5) {
          score += 18;
          resistedUrgent.push(t);
        }
      }
      for (const t of weakTypes) {
        if (urgentWeakTypes.includes(t)) continue;
        const mult = getTypeEffectiveness(t, info.types, preset.set.ability);
        if (mult <= 0.5) {
          score += 7;
          resistedWeak.push(t);
        }
      }

      if (resistedUrgent.length > 0) {
        reasons.push(`Patches uncovered ${resistedUrgent.join(" & ")} weakness`);
      } else if (resistedWeak.length > 0) {
        reasons.push(`Resists ${resistedWeak.slice(0, 2).join(" & ")}`);
      }

      // Offensive coverage check
      const hitsUncovered: string[] = [];
      for (const defType of uncoveredOffenseTypes) {
        for (const t of info.types) {
          if (getTypeEffectiveness(t, [defType]) >= 2) {
            hitsUncovered.push(defType);
            break;
          }
        }
      }
      if (hitsUncovered.length > 0) {
        score += hitsUncovered.length * 4;
        reasons.push(`Adds SE STAB vs ${hitsUncovered.slice(0, 3).join(", ")}`);
      }

      // Priority Meta Threat checks
      for (const threat of threats) {
        const threatInfo = getSpeciesInfo(threat.species);
        if (!threatInfo) continue;
        const hitsThreatSE = info.types.some(
          (t) => getTypeEffectiveness(t, threatInfo.types, threat.ability) >= 2
        );
        const resistsThreatStabs = threatInfo.types.every(
          (t) => getTypeEffectiveness(t, info.types, preset.set.ability) <= 1
        ) && threatInfo.types.some(
          (t) => getTypeEffectiveness(t, info.types, preset.set.ability) <= 0.5
        );
        if (hitsThreatSE && resistsThreatStabs) {
          score += 22;
          reasons.push(`Counters Threat: ${threat.species} (SE STAB + resists)`);
        } else if (hitsThreatSE) {
          score += 14;
          reasons.push(`Hits Threat ${threat.species} Super-Effectively`);
        } else if (resistsThreatStabs) {
          score += 10;
          reasons.push(`Resists Threat ${threat.species} STABs`);
        }
      }
    }

    const isDoubles = format === "reg-md" || format === "vgc";
    // Role synergy
    if (!existingRoles.has("Speed Control") && preset.roles.includes("Speed Control")) {
      score += 15;
      reasons.push("Adds vital Speed Control");
    }
    if (isDoubles && !existingRoles.has("Intimidate") && preset.roles.includes("Intimidate")) {
      score += 14;
      reasons.push("Provides Intimidate & Fake Out pressure");
    }
    if (isDoubles && !existingRoles.has("Redirector") && preset.roles.includes("Redirector")) {
      score += 12;
      reasons.push("Adds Follow Me / Rage Powder redirection");
    }
    if (!existingRoles.has("Pivot") && preset.roles.includes("Pivot")) {
      score += 8;
      reasons.push("Brings pivot momentum");
    }
    if (format === "singles" && !existingRoles.has("Hazard Control") && (preset.roles.includes("Hazard Control") || preset.roles.includes("Hazard Setter"))) {
      score += 14;
      reasons.push("Covers Stealth Rock / Rapid Spin");
    }

    if (reasons.length === 0) {
      reasons.push(preset.summary);
    }

    return { preset, score, reasons };
  });

  return scored.sort((a, b) => b.score - a.score).slice(0, 6);
}
