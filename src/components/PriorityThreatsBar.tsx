"use client";

import React from "react";
import { Calculator, Crosshair, Plus, ShieldAlert, X } from "lucide-react";
import type { TeamMember } from "@/types/pokemon";
import {
  calculateAllStats,
  getEffectiveMoveType,
  getMoveInfo,
  getSpeciesInfo,
  getTypeEffectiveness,
} from "@/lib/pokemon-data";
import { PokemonSprite } from "@/components/PokemonSprite";
import { TypeBadge } from "@/components/TypeBadge";

interface PriorityThreatsBarProps {
  threats: TeamMember[];
  teamMembers: TeamMember[];
  onAddClick: () => void;
  onRemoveThreat: (id: string) => void;
  onCalcThreat: (threat: TeamMember) => void;
}

export function PriorityThreatsBar({
  threats,
  teamMembers,
  onAddClick,
  onRemoveThreat,
  onCalcThreat,
}: PriorityThreatsBarProps) {
  return (
    <section
      aria-label="Priority Meta Threats"
      className="champions-panel rounded-2xl p-3.5 text-white"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5 px-1">
        <div className="flex items-center gap-2">
          <Crosshair className="w-4 h-4 text-[#d9f92b]" />
          <span className="text-xs font-black uppercase tracking-wider text-white">
            Priority Meta Threats ({threats.length}/2)
          </span>
          <span className="hidden sm:inline text-[11px] text-indigo-100">
            — Key meta Pokémon your team must be able to defeat
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {Array.from({ length: 2 }).map((_, idx) => {
          const threat = threats[idx];
          if (!threat) {
            const canAdd = idx === threats.length;
            return (
              <button
                key={`empty-threat-${idx}`}
                type="button"
                disabled={!canAdd}
                onClick={onAddClick}
                className={`h-24 rounded-2xl border-2 border-dashed flex items-center justify-center gap-2 transition-all ${
                  canAdd
                    ? "border-rose-300/70 bg-rose-500/15 hover:bg-rose-500/25 text-white cursor-pointer"
                    : "border-white/20 bg-white/5 text-white/40 cursor-not-allowed"
                }`}
              >
                <Plus className="w-4 h-4" />
                <span className="text-xs font-bold">
                  {canAdd ? `Add Priority Threat #${idx + 1}` : `Threat Slot #${idx + 1}`}
                </span>
              </button>
            );
          }

          const threatInfo = getSpeciesInfo(threat.species);
          const threatStats = calculateAllStats(threat);

          // Check team speed & SE answers against this threat
          const fasterTeammates = teamMembers
            .filter((m) => calculateAllStats(m).spe > threatStats.spe)
            .map((m) => m.species);

          const seAnswers: string[] = [];
          for (const m of teamMembers) {
            for (const mvName of m.moves) {
              if (!mvName) continue;
              const mv = getMoveInfo(mvName);
              if (!mv || mv.category === "Status") continue;
              const effType = getEffectiveMoveType(mv, m.ability).type;
              const mult = getTypeEffectiveness(
                effType,
                threatInfo?.types ?? ["Normal"],
                threat.ability
              );
              if (mult >= 2) {
                seAnswers.push(`${m.species} (${mv.name})`);
                break;
              }
            }
          }

          return (
            <div
              key={threat.id}
              className="champions-card-white rounded-2xl p-3 flex items-center gap-3 text-slate-800 relative"
            >
              <div className="w-14 h-14 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-center shrink-0 relative">
                <PokemonSprite species={threat.species} size={48} />
                <span className="absolute -top-1.5 -left-1.5 px-1.5 py-0.5 rounded-full bg-rose-600 text-white text-[9px] font-black uppercase shadow">
                  Threat {idx + 1}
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
                  {teamMembers.length === 0 ? (
                    <span className="text-slate-400">Add team members to check matchup</span>
                  ) : (
                    <>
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
                        className={`px-2 py-0.5 rounded-full flex items-center gap-1 ${
                          seAnswers.length > 0
                            ? "bg-indigo-100 text-indigo-800"
                            : "bg-rose-100 text-rose-800"
                        }`}
                      >
                        {seAnswers.length === 0 && <ShieldAlert className="w-3 h-3" />}
                        {seAnswers.length > 0
                          ? `SE: ${seAnswers[0]}`
                          : "No SE move!"}
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => onCalcThreat(threat)}
                  title="Open in Damage Calc"
                  className="px-2.5 py-1 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Calculator className="w-3 h-3" />
                  Calc
                </button>
                <button
                  type="button"
                  onClick={() => onRemoveThreat(threat.id)}
                  title="Remove Threat"
                  className="px-2.5 py-1 rounded-full bg-rose-100 hover:bg-rose-200 text-rose-700 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition-colors"
                >
                  <X className="w-3 h-3" />
                  Remove
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
