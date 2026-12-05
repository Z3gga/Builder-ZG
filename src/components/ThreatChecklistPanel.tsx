"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Crosshair,
  Plus,
  ShieldAlert,
  X,
} from "lucide-react";
import type { FormatMode, TeamMember } from "@/types/pokemon";
import {
  calculateAllStats,
  getEffectiveMoveType,
  getMoveInfo,
  getSpeciesInfo,
  getTypeEffectiveness,
} from "@/lib/pokemon-data";
import { PokemonSprite } from "@/components/PokemonSprite";
import { TypeBadge } from "@/components/TypeBadge";

interface ThreatChecklistPanelProps {
  members: TeamMember[];
  format: FormatMode;
  customThreats: TeamMember[];
  onAddCustomThreat: () => void;
  onRemoveCustomThreat: (id: string) => void;
  onCalcThreat: (speciesOrMember: string | TeamMember) => void;
}

type ThreatCategory = "Mega Threats" | "Setups & Cores" | "Archetypes";
type ThreatStatus = "covered" | "partial" | "exposed";

interface ThreatDefinition {
  id: string;
  name: string;
  species: string;
  category: ThreatCategory;
  description: string;
  whatBeatsIt: string;
  evaluate: (members: TeamMember[]) => {
    status: ThreatStatus;
    answers: string[];
    gaps: string[];
  };
}

function teamHasMoves(members: TeamMember[], moveNames: string[]): string[] {
  const lower = new Set(moveNames.map((m) => m.toLowerCase()));
  const hits: string[] = [];
  for (const m of members) {
    for (const mv of m.moves) {
      if (mv && lower.has(mv.toLowerCase())) {
        hits.push(`${m.species} (${mv})`);
      }
    }
  }
  return hits;
}

function teamHasAbilities(members: TeamMember[], abilities: string[]): string[] {
  const lower = new Set(abilities.map((a) => a.toLowerCase()));
  return members
    .filter((m) => lower.has(m.ability.toLowerCase()))
    .map((m) => `${m.species} (${m.ability})`);
}

function teamSeCoverageAgainst(
  members: TeamMember[],
  targetTypes: string[],
  targetAbility?: string
): string[] {
  const answers: string[] = [];
  for (const m of members) {
    for (const mvName of m.moves) {
      if (!mvName) continue;
      const mv = getMoveInfo(mvName);
      if (!mv || mv.category === "Status") continue;
      const effType = getEffectiveMoveType(mv, m.ability).type;
      if (getTypeEffectiveness(effType, targetTypes, targetAbility) >= 2) {
        answers.push(`${m.species} (${mv.name})`);
        break;
      }
    }
  }
  return answers;
}

function teamSpecialSeAgainst(
  members: TeamMember[],
  targetTypes: string[],
  targetAbility?: string
): string[] {
  const answers: string[] = [];
  for (const m of members) {
    for (const mvName of m.moves) {
      if (!mvName) continue;
      const mv = getMoveInfo(mvName);
      if (!mv || mv.category !== "Special") continue;
      const effType = getEffectiveMoveType(mv, m.ability).type;
      if (getTypeEffectiveness(effType, targetTypes, targetAbility) >= 2) {
        answers.push(`${m.species} (${mv.name})`);
        break;
      }
    }
  }
  return answers;
}

function teamResistsTypes(members: TeamMember[], attackTypes: string[]): string[] {
  const res: string[] = [];
  for (const m of members) {
    const info = getSpeciesInfo(m.species);
    if (!info) continue;
    const resistsAll = attackTypes.every(
      (t) => getTypeEffectiveness(t, info.types, m.ability) <= 0.5
    );
    if (resistsAll) res.push(m.species);
  }
  return res;
}

const META_THREAT_CHECKLIST: ThreatDefinition[] = [
  {
    id: "dondozo",
    name: "Dondozo",
    species: "Dondozo",
    category: "Setups & Cores",
    description: "Commander omni-boosted tank (+2 all stats) that walls physical teams.",
    whatBeatsIt: "Haze, Clear Smog, Unaware, Perish Song, Whirlwind/Roar, or Grass/Electric Special pressure.",
    evaluate: (members) => {
      const resets = teamHasMoves(members, ["Haze", "Clear Smog", "Perish Song", "Whirlwind", "Roar"]);
      const unaware = teamHasAbilities(members, ["Unaware"]);
      const specSe = teamSpecialSeAgainst(members, ["Water"], "Unaware");
      const answers = [...resets, ...unaware, ...specSe];
      if (resets.length > 0 || unaware.length > 0 || specSe.length >= 2) {
        return { status: "covered", answers, gaps: [] };
      }
      if (specSe.length === 1) {
        return {
          status: "partial",
          answers,
          gaps: ["Only 1 Special SE answer; Haze / Clear Smog / Perish Song recommended"],
        };
      }
      return {
        status: "exposed",
        answers: [],
        gaps: ["No Haze/Clear Smog, Unaware, or Grass/Electric Special pressure"],
      };
    },
  },
  {
    id: "mega-golisopod",
    name: "Mega Golisopod",
    species: "Golisopod-Mega",
    category: "Mega Threats",
    description: "175 Base Defense + Tough Claws First Impression & Liquidation wallbreaker.",
    whatBeatsIt: "Special Electric, Flying, or Rock attacks, or Intimidate + burn.",
    evaluate: (members) => {
      const specSe = teamSpecialSeAgainst(members, ["Bug", "Water"]);
      const anySe = teamSeCoverageAgainst(members, ["Bug", "Water"]);
      const intim = teamHasAbilities(members, ["Intimidate"]);
      const answers = [...new Set([...specSe, ...intim])];
      if (specSe.length > 0 || (anySe.length >= 2 && intim.length > 0)) {
        return { status: "covered", answers: [...new Set([...answers, ...anySe])], gaps: [] };
      }
      if (anySe.length > 0 || intim.length > 0) {
        return {
          status: "partial",
          answers: [...new Set([...answers, ...anySe])],
          gaps: ["175 Def shrugs off physical hits — add Special Electric/Flying/Rock"],
        };
      }
      return {
        status: "exposed",
        answers: [],
        gaps: ["No Electric/Flying/Rock coverage or Intimidate"],
      };
    },
  },
  {
    id: "perish",
    name: "Perish",
    species: "Gengar-Mega",
    category: "Archetypes",
    description: "Perish Song / Shadow Tag trap teams (Mega Gengar, Politoed, Gothitelle) forcing 3-turn KOs.",
    whatBeatsIt: "Pivot moves (U-turn, Volt Switch, Parting Shot, Flip Turn), Ghost-types, Taunt, or Soundproof.",
    evaluate: (members) => {
      const pivots = teamHasMoves(members, ["U-turn", "Volt Switch", "Parting Shot", "Flip Turn"]);
      const disruption = teamHasMoves(members, ["Taunt", "Whirlwind", "Roar"]);
      const ghosts = members
        .filter((m) => getSpeciesInfo(m.species)?.types.includes("Ghost"))
        .map((m) => `${m.species} (Ghost)`);
      const soundproof = teamHasAbilities(members, ["Good as Gold", "Soundproof"]);
      const answers = [...pivots, ...ghosts, ...soundproof, ...disruption];
      if (pivots.length >= 2 || ghosts.length >= 2 || (pivots.length >= 1 && (ghosts.length >= 1 || disruption.length >= 1))) {
        return { status: "covered", answers, gaps: [] };
      }
      if (answers.length >= 1) {
        return {
          status: "partial",
          answers,
          gaps: ["Add another Pivot (U-turn/Parting Shot) or Ghost-type to escape trap"],
        };
      }
      return {
        status: "exposed",
        answers: [],
        gaps: ["No Pivots, Ghost-types, Taunt, or Soundproof — vulnerable to Perish Trap"],
      };
    },
  },
  {
    id: "mega-charizard-y",
    name: "Mega Charizard Y",
    species: "Charizard-Mega-Y",
    category: "Mega Threats",
    description: "Drought Sun Heat Wave / Solar Beam nuke that melts unprepared teams.",
    whatBeatsIt: "Weather reset (Rain/Sand/Snow), Rock/Electric/Water moves, or Fire resists.",
    evaluate: (members) => {
      const se = teamSeCoverageAgainst(members, ["Fire", "Flying"]);
      const weather = teamHasAbilities(members, ["Drizzle", "Sand Stream", "Snow Warning"]);
      const resists = teamResistsTypes(members, ["Fire"]);
      const answers = [...new Set([...se, ...weather, ...resists])];
      if ((se.length > 0 && resists.length > 0) || weather.length > 0) {
        return { status: "covered", answers, gaps: [] };
      }
      if (answers.length > 0) {
        return {
          status: "partial",
          answers,
          gaps: ["Add Rock/Electric pressure or a Fire resist / Weather control"],
        };
      }
      return {
        status: "exposed",
        answers: [],
        gaps: ["No Rock/Electric coverage, Fire resists, or Weather reset"],
      };
    },
  },
  {
    id: "rain-archaludon",
    name: "Rain Archaludon",
    species: "Archaludon",
    category: "Setups & Cores",
    description: "Pelipper Drizzle + Stamina Archaludon Body Press & 1-turn Electro Shot.",
    whatBeatsIt: "Special Ground/Fighting attacks, Weather control (Sun/Sand/Snow), or Electric/Water resists.",
    evaluate: (members) => {
      const se = teamSpecialSeAgainst(members, ["Steel", "Dragon"]);
      const anySe = teamSeCoverageAgainst(members, ["Steel", "Dragon"]);
      const weather = teamHasAbilities(members, ["Drought", "Sand Stream", "Snow Warning"]);
      const answers = [...new Set([...se, ...weather, ...anySe])];
      if (se.length > 0 || weather.length > 0) {
        return { status: "covered", answers, gaps: [] };
      }
      if (anySe.length > 0) {
        return {
          status: "partial",
          answers,
          gaps: ["Physical hits trigger Stamina — Special Ground/Fighting preferred"],
        };
      }
      return {
        status: "exposed",
        answers: [],
        gaps: ["No Ground/Fighting pressure or Weather counter"],
      };
    },
  },
  {
    id: "expanding-force",
    name: "Expanding Force",
    species: "Gardevoir-Mega",
    category: "Archetypes",
    description: "Psychic Terrain + Expanding Force spread spam (blocks priority moves).",
    whatBeatsIt: "Dark-types (immune!), Wide Guard, Terrain overwrite (Grassy/Electric/Misty Surge), or Snarl.",
    evaluate: (members) => {
      const darks = members
        .filter((m) => getSpeciesInfo(m.species)?.types.includes("Dark"))
        .map((m) => `${m.species} (Dark Immune)`);
      const terrain = teamHasAbilities(members, ["Grassy Surge", "Electric Surge", "Misty Surge"]);
      const utility = teamHasMoves(members, ["Wide Guard", "Snarl", "Ice Spinner"]);
      const answers = [...darks, ...terrain, ...utility];
      if (darks.length > 0 && (terrain.length > 0 || utility.length > 0)) {
        return { status: "covered", answers, gaps: [] };
      }
      if (answers.length > 0) {
        return {
          status: "partial",
          answers,
          gaps: ["Add Dark immunity, Terrain overwrite, or Wide Guard"],
        };
      }
      return {
        status: "exposed",
        answers: [],
        gaps: ["No Dark-types, Terrain control, or Wide Guard vs Expanding Force"],
      };
    },
  },
  {
    id: "trick-room",
    name: "Trick Room",
    species: "Farigiraf",
    category: "Archetypes",
    description: "Hard Trick Room setters + slow sweepers that reverse speed order.",
    whatBeatsIt: "Taunt, Imprison, Encore, Roar/Whirlwind, or your own slow TR counter-attacker.",
    evaluate: (members) => {
      const stoppers = teamHasMoves(members, ["Taunt", "Imprison", "Encore", "Trick Room", "Whirlwind", "Roar"]);
      const slowMons = members
        .filter((m) => calculateAllStats(m).spe <= 75)
        .map((m) => `${m.species} (${calculateAllStats(m).spe} Spe)`);
      const answers = [...stoppers, ...slowMons];
      if (stoppers.length > 0 && slowMons.length > 0) {
        return { status: "covered", answers, gaps: [] };
      }
      if (answers.length > 0) {
        return { status: "partial", answers, gaps: ["Add Taunt/Encore/Imprison or a slow TR check"] };
      }
      return { status: "exposed", answers: [], gaps: ["No Trick Room denial or slow Pokémon"] };
    },
  },
  {
    id: "hyper-offense-regidrago",
    name: "Hyper Offense de Mega Regidrago",
    species: "Regidrago",
    category: "Setups & Cores",
    description: "Fast Tailwind/Scarf Dragon Energy spread nukes that sweep frail teams.",
    whatBeatsIt: "Fairy-types (immune to Dragon!), Wide Guard, Steel resists, or Speed Control (Tailwind/Icy Wind).",
    evaluate: (members) => {
      const fairies = members
        .filter((m) => getSpeciesInfo(m.species)?.types.includes("Fairy"))
        .map((m) => `${m.species} (Fairy Immune)`);
      const steels = members
        .filter((m) => getSpeciesInfo(m.species)?.types.includes("Steel"))
        .map((m) => `${m.species} (Steel)`);
      const speedCtrl = teamHasMoves(members, ["Tailwind", "Icy Wind", "Electroweb", "Wide Guard"]);
      const answers = [...fairies, ...steels, ...speedCtrl];
      if (fairies.length > 0 || (steels.length > 0 && speedCtrl.length > 0)) {
        return { status: "covered", answers, gaps: [] };
      }
      if (answers.length > 0) {
        return {
          status: "partial",
          answers,
          gaps: ["Add a Fairy-type immunity or Wide Guard + Speed Control"],
        };
      }
      return {
        status: "exposed",
        answers: [],
        gaps: ["No Fairy immunity, Steel resist, or Wide Guard vs Dragon Energy"],
      };
    },
  },
  {
    id: "balance",
    name: "Los Balance",
    species: "Incineroar",
    category: "Archetypes",
    description: "Fire-Water-Grass + Intimidate/Fake Out/Parting Shot pivot cores that outgrind teams.",
    whatBeatsIt: "Clear Amulet / Defiant / Competitive / Inner Focus, Knock Off, Taunt, and strong Wallbreakers.",
    evaluate: (members) => {
      const antiIntim = teamHasAbilities(members, ["Defiant", "Competitive", "Inner Focus", "Clear Body"]);
      const clearAmulet = members
        .filter((m) => m.item.toLowerCase() === "clear amulet")
        .map((m) => `${m.species} (Clear Amulet)`);
      const disruption = teamHasMoves(members, ["Taunt", "Knock Off", "Encore", "U-turn", "Parting Shot"]);
      const answers = [...new Set([...antiIntim, ...clearAmulet, ...disruption])];
      if ((antiIntim.length > 0 || clearAmulet.length > 0) && disruption.length >= 1) {
        return { status: "covered", answers, gaps: [] };
      }
      if (answers.length > 0) {
        return {
          status: "partial",
          answers,
          gaps: ["Add Clear Amulet, Defiant/Inner Focus, or Taunt/Knock Off to break FWG cycles"],
        };
      }
      return {
        status: "exposed",
        answers: [],
        gaps: ["No Intimidate counter or Taunt/Knock Off to break Balance cycles"],
      };
    },
  },
  {
    id: "sand",
    name: "Sand",
    species: "Tyranitar-Mega",
    category: "Archetypes",
    description: "Sand Stream Tyranitar + Sand Rush / Mega Excadrill fast physical offense.",
    whatBeatsIt: "Water/Fighting/Ground coverage, Intimidate, Weather reset (Rain/Sun/Snow), or Grass moves.",
    evaluate: (members) => {
      const seRockGround = teamSeCoverageAgainst(members, ["Ground", "Steel"]);
      const seTyranitar = teamSeCoverageAgainst(members, ["Rock", "Dark"]);
      const intim = teamHasAbilities(members, ["Intimidate"]);
      const weather = teamHasAbilities(members, ["Drizzle", "Drought", "Snow Warning"]);
      const answers = [...new Set([...seRockGround, ...seTyranitar, ...intim, ...weather])];
      if ((seRockGround.length > 0 || seTyranitar.length > 0) && (intim.length > 0 || weather.length > 0)) {
        return { status: "covered", answers, gaps: [] };
      }
      if (answers.length > 0) {
        return {
          status: "partial",
          answers,
          gaps: ["Pair Water/Fighting/Ground coverage with Intimidate or Weather control"],
        };
      }
      return {
        status: "exposed",
        answers: [],
        gaps: ["No Fighting/Water/Ground coverage, Intimidate, or Weather reset vs Sand"],
      };
    },
  },
  {
    id: "mega-staraptor",
    name: "Mega Staraptor",
    species: "Staraptor-Mega",
    category: "Mega Threats",
    description: "140 Atk Contrary Close Combat / Brave Bird nuke that snowballs defenses.",
    whatBeatsIt: "Electric/Rock/Ice coverage, Ghost-types (immune to Close Combat), Intimidate, or Priority.",
    evaluate: (members) => {
      const se = teamSeCoverageAgainst(members, ["Normal", "Flying"]);
      const ghosts = members
        .filter((m) => getSpeciesInfo(m.species)?.types.includes("Ghost"))
        .map((m) => `${m.species} (Ghost)`);
      const prio = teamHasMoves(members, ["Fake Out", "Extreme Speed", "Sucker Punch", "Ice Shard", "Thunderclap"]);
      const answers = [...new Set([...se, ...ghosts, ...prio])];
      if (se.length > 0 && (ghosts.length > 0 || prio.length > 0)) {
        return { status: "covered", answers, gaps: [] };
      }
      if (answers.length > 0) {
        return {
          status: "partial",
          answers,
          gaps: ["Add Electric/Rock/Ice coverage or a Ghost/Priority check"],
        };
      }
      return {
        status: "exposed",
        answers: [],
        gaps: ["No Electric/Rock/Ice coverage, Ghost-type, or Priority"],
      };
    },
  },
  {
    id: "mega-floette",
    name: "Mega Floette",
    species: "Floette-Mega",
    category: "Mega Threats",
    description: "155 SpA + Fairy Aura Light of Ruin / Moonblast special nuclear threat.",
    whatBeatsIt: "Steel or Poison coverage, Fire/Steel resists, or Snarl / Light Screen.",
    evaluate: (members) => {
      const se = teamSeCoverageAgainst(members, ["Fairy"]);
      const resists = teamResistsTypes(members, ["Fairy"]);
      const utility = teamHasMoves(members, ["Snarl", "Light Screen"]);
      const answers = [...new Set([...se, ...resists, ...utility])];
      if (se.length > 0 && (resists.length > 0 || utility.length > 0)) {
        return { status: "covered", answers, gaps: [] };
      }
      if (answers.length > 0) {
        return {
          status: "partial",
          answers,
          gaps: ["Add Steel/Poison coverage alongside a Fairy resist"],
        };
      }
      return {
        status: "exposed",
        answers: [],
        gaps: ["No Steel/Poison coverage or Fairy resists vs Fairy Aura"],
      };
    },
  },
];

export function ThreatChecklistPanel({
  members,
  format,
  customThreats,
  onAddCustomThreat,
  onRemoveCustomThreat,
  onCalcThreat,
}: ThreatChecklistPanelProps) {
  const [statusFilter, setStatusFilter] = useState<"all" | ThreatStatus>("all");
  const [catFilter, setCatFilter] = useState<"All" | ThreatCategory>("All");
  const [markedPlanned, setMarkedPlanned] = useState<Record<string, boolean>>({});

  const evaluated = useMemo(() => {
    return META_THREAT_CHECKLIST.map((def) => {
      const res = def.evaluate(members);
      const isOverridden = markedPlanned[def.id];
      const finalStatus: ThreatStatus = isOverridden ? "covered" : res.status;
      return {
        ...def,
        ...res,
        finalStatus,
        isOverridden,
      };
    });
  }, [members, markedPlanned]);

  const counts = useMemo(() => {
    let covered = 0;
    let partial = 0;
    let exposed = 0;
    for (const e of evaluated) {
      if (e.finalStatus === "covered") covered++;
      else if (e.finalStatus === "partial") partial++;
      else exposed++;
    }
    return { covered, partial, exposed };
  }, [evaluated]);

  const visibleThreats = useMemo(() => {
    return evaluated.filter((item) => {
      if (statusFilter !== "all" && item.finalStatus !== statusFilter) return false;
      if (catFilter !== "All" && item.category !== catFilter) return false;
      return true;
    });
  }, [evaluated, statusFilter, catFilter]);

  return (
    <div className="space-y-5">
      {/* Top: Custom Priority Threats (Max 2) */}
      <div className="champions-panel rounded-2xl p-4 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Crosshair className="w-4 h-4 text-[#d9f92b]" />
            <div>
              <h3 className="text-sm font-black text-white">
                Custom Priority Threats ({customThreats.length}/2)
              </h3>
              <p className="text-[11px] text-indigo-100">
                Pin up to 2 specific meta Pokémon to track across Speed Tiers, Damage Calc, and Smart Assistant
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {Array.from({ length: 2 }).map((_, idx) => {
            const threat = customThreats[idx];
            if (!threat) {
              const canAdd = idx === customThreats.length;
              return (
                <button
                  key={`empty-threat-${idx}`}
                  type="button"
                  disabled={!canAdd}
                  onClick={onAddCustomThreat}
                  className={`h-24 rounded-2xl border-2 border-dashed flex items-center justify-center gap-2 transition-all ${
                    canAdd
                      ? "border-[#d9f92b]/80 bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                      : "border-white/20 bg-white/5 text-white/40 cursor-not-allowed"
                  }`}
                >
                  <Plus className="w-4 h-4" />
                  <span className="text-xs font-bold">
                    {canAdd ? `Pin Priority Threat #${idx + 1}` : `Threat Slot #${idx + 1}`}
                  </span>
                </button>
              );
            }

            const threatInfo = getSpeciesInfo(threat.species);
            const threatStats = calculateAllStats(threat);
            const fasterTeammates = members
              .filter((m) => calculateAllStats(m).spe > threatStats.spe)
              .map((m) => m.species);
            const seAnswers = teamSeCoverageAgainst(
              members,
              threatInfo?.types ?? ["Normal"],
              threat.ability
            );

            return (
              <div
                key={threat.id}
                className="champions-card-white rounded-2xl p-3 flex items-center gap-3 text-slate-800"
              >
                <div className="w-14 h-14 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0 relative">
                  <PokemonSprite species={threat.species} size={48} />
                  <span className="absolute -top-1.5 -left-1.5 px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[9px] font-black uppercase shadow">
                    #{idx + 1}
                  </span>
                </div>

                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-xs font-black text-slate-900 truncate">
                      {threat.species}
                    </span>
                    {threatInfo?.types.map((t) => (
                      <TypeBadge key={t} type={t} size="xs" />
                    ))}
                    <span className="text-[10px] font-mono text-slate-500 font-semibold">
                      {threatStats.spe} Spe
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-[10px] font-semibold">
                    <span
                      className={`px-2 py-0.5 rounded-full ${
                        fasterTeammates.length > 0
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {fasterTeammates.length > 0
                        ? `Outsped by: ${fasterTeammates.slice(0, 2).join(", ")}`
                        : "Outspeeds your team"}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full ${
                        seAnswers.length > 0
                          ? "bg-indigo-100 text-indigo-800"
                          : "bg-rose-100 text-rose-800"
                      }`}
                    >
                      {seAnswers.length > 0 ? `SE: ${seAnswers[0]}` : "No SE move!"}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onCalcThreat(threat)}
                    className="px-2.5 py-1 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Calculator className="w-3 h-3" />
                    Calc
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveCustomThreat(threat.id)}
                    className="px-2.5 py-1 rounded-full bg-rose-100 hover:bg-rose-200 text-rose-700 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                    Remove
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Meta Threat & Archetype Checklist */}
      <div className="champions-panel rounded-2xl p-4 sm:p-5 text-white space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/20">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center">
              <ClipboardCheck className="w-4 h-4 text-[#d9f92b]" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white">
                Meta Threat & Archetype Checklist ({format === "reg-md" ? "Reg M-D" : format === "vgc" ? "VGC" : "Singles"})
              </h3>
              <p className="text-[11px] text-indigo-100">
                Scan every dangerous Pokémon & strategy so you never forget a win-condition or counter
              </p>
            </div>
          </div>

          {/* Summary Pills */}
          <div className="flex items-center gap-2 text-xs font-black">
            <span className="px-2.5 py-1 rounded-full bg-emerald-400/20 border border-emerald-300/40 text-emerald-200">
              {counts.covered} Covered
            </span>
            <span className="px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-300/40 text-amber-200">
              {counts.partial} Partial
            </span>
            <span className="px-2.5 py-1 rounded-full bg-rose-500/30 border border-rose-300/50 text-rose-100">
              {counts.exposed} Exposed
            </span>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-1 rounded-full bg-indigo-950/60 border border-white/25 p-1">
            {(
              [
                { id: "all", label: `All (${evaluated.length})` },
                { id: "exposed", label: `Exposed (${counts.exposed})` },
                { id: "partial", label: `Partial (${counts.partial})` },
                { id: "covered", label: `Covered (${counts.covered})` },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setStatusFilter(f.id)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                  statusFilter === f.id
                    ? "bg-[#d9f92b] text-[#1a2e05]"
                    : "text-indigo-100 hover:text-white"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 rounded-full bg-indigo-950/60 border border-white/25 p-1">
            {(["All", "Mega Threats", "Setups & Cores", "Archetypes"] as const).map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCatFilter(cat)}
                  className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                    catFilter === cat
                      ? "bg-white text-indigo-950"
                      : "text-indigo-100 hover:text-white"
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>
        </div>

        {/* Checklist Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {visibleThreats.map((item) => {
            const statusBadge =
              item.finalStatus === "covered"
                ? {
                    cls: "bg-emerald-100 text-emerald-800 border-emerald-300",
                    icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />,
                    label: item.isOverridden ? "Planned" : "Covered",
                  }
                : item.finalStatus === "partial"
                  ? {
                      cls: "bg-amber-100 text-amber-800 border-amber-300",
                      icon: <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />,
                      label: "Partial",
                    }
                  : {
                      cls: "bg-rose-100 text-rose-800 border-rose-300",
                      icon: <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />,
                      label: "No Plan!",
                    };

            return (
              <div
                key={item.id}
                className={`rounded-2xl p-3.5 flex flex-col justify-between gap-2.5 transition-all ${
                  item.finalStatus === "exposed"
                    ? "bg-rose-50 border-2 border-rose-400 text-slate-900"
                    : "champions-card-white text-slate-800"
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className="w-14 h-14 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center shrink-0">
                    <PokemonSprite species={item.species} size={48} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-black text-slate-900 truncate">
                        {item.name}
                      </h4>
                      <span
                        className={`px-2 py-0.5 rounded-full border text-[10px] font-black flex items-center gap-1 shrink-0 ${statusBadge.cls}`}
                      >
                        {statusBadge.icon}
                        {statusBadge.label}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Team Answers or Gaps */}
                <div className="space-y-1 text-[11px] bg-indigo-50/70 rounded-xl p-2.5 border border-indigo-100">
                  {item.answers.length > 0 && (
                    <div className="text-emerald-800 font-semibold">
                      <span className="font-black">Your Answers: </span>
                      {item.answers.slice(0, 3).join(", ")}
                    </div>
                  )}
                  {item.gaps.length > 0 && (
                    <div className="text-rose-700 font-semibold">
                      <span className="font-black">Gap: </span>
                      {item.gaps[0]}
                    </div>
                  )}
                  <div className="text-[10px] text-slate-500">
                    <span className="font-bold">Gameplan:</span> {item.whatBeatsIt}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-900">
                    {item.category}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setMarkedPlanned((prev) => ({
                          ...prev,
                          [item.id]: !prev[item.id],
                        }))
                      }
                      className={`px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer transition-colors ${
                        item.isOverridden
                          ? "champions-active-lime"
                          : "bg-slate-200 hover:bg-slate-300 text-slate-800"
                      }`}
                    >
                      {item.isOverridden ? "✓ Planned" : "Mark Planned"}
                    </button>
                    <button
                      type="button"
                      onClick={() => onCalcThreat(item.species)}
                      className="px-2.5 py-1 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Calculator className="w-3 h-3" />
                      Calc
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
