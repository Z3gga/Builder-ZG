"use client";

import React, { useMemo } from "react";
import { AlertTriangle, CheckCircle2, Shield, Swords } from "lucide-react";
import type { TeamMember } from "@/types/pokemon";
import { analyzeTeamDefense, analyzeTeamOffense } from "@/lib/pokemon-data";
import { TypeBadge } from "@/components/TypeBadge";

interface TeamAnalysisPanelProps {
  members: TeamMember[];
}

function formatMult(mult: number | null): { text: string; cls: string } {
  if (mult === null) return { text: "—", cls: "text-slate-400" };
  if (mult === 0) return { text: "0×", cls: "bg-sky-100 text-sky-800 border-sky-300 font-bold" };
  if (mult === 0.25) return { text: "¼×", cls: "bg-emerald-100 text-emerald-800 border-emerald-300 font-bold" };
  if (mult === 0.5) return { text: "½×", cls: "bg-emerald-50 text-emerald-700 border-emerald-200 font-semibold" };
  if (mult === 2) return { text: "2×", cls: "bg-rose-100 text-rose-800 border-rose-300 font-bold" };
  if (mult === 4) return { text: "4×", cls: "bg-rose-200 text-rose-900 border-rose-400 font-black" };
  return { text: "1×", cls: "text-slate-400 border-transparent" };
}

export function TeamAnalysisPanel({ members }: TeamAnalysisPanelProps) {
  const defense = useMemo(() => analyzeTeamDefense(members), [members]);
  const offense = useMemo(() => analyzeTeamOffense(members), [members]);

  const urgentWeaknesses = defense.filter(
    (d) => d.weak2x + d.weak4x >= 2 && d.resist2x + d.resist4x + d.immune === 0
  );
  const uncoveredOffense = offense.filter((o) => o.superEffectiveCount === 0);

  if (members.length === 0) {
    return (
      <div className="champions-panel rounded-2xl p-8 text-center text-sm text-white">
        Add at least 1 Pokémon to analyze defensive weaknesses and offensive coverage.
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Quick Alerts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="champions-card-white rounded-2xl p-4">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-indigo-950 mb-2">
            {urgentWeaknesses.length > 0 ? (
              <AlertTriangle className="w-4 h-4 text-rose-500" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            )}
            Defensive Gaps
          </div>
          {urgentWeaknesses.length === 0 ? (
            <p className="text-xs font-medium text-emerald-700">
              No major unresisted shared weaknesses detected across your team.
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5 items-center">
              <span className="text-xs font-semibold text-rose-600 mr-1">
                2+ weak with 0 resists:
              </span>
              {urgentWeaknesses.map((w) => (
                <TypeBadge key={w.type} type={w.type} size="xs" />
              ))}
            </div>
          )}
        </div>

        <div className="champions-card-white rounded-2xl p-4">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-indigo-950 mb-2">
            <Swords className="w-4 h-4 text-amber-500" />
            Offensive Coverage Gaps
          </div>
          {uncoveredOffense.length === 0 ? (
            <p className="text-xs font-medium text-emerald-700">
              Your moveset hits all 18 Pokémon types Super-Effectively!
            </p>
          ) : (
            <div className="flex flex-wrap gap-1.5 items-center">
              <span className="text-xs font-semibold text-amber-700 mr-1">
                No SE move against:
              </span>
              {uncoveredOffense.map((o) => (
                <TypeBadge key={o.type} type={o.type} size="xs" />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Defensive Heatmap Table */}
      <div className="champions-panel rounded-2xl overflow-hidden text-white">
        <div className="px-4 py-3.5 border-b border-white/20 flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#d9f92b]" />
          <h3 className="text-sm font-black text-white">
            Defensive Type Synergy Matrix
          </h3>
        </div>
        <div className="p-3">
          <div className="champions-card-white rounded-xl overflow-x-auto text-slate-800">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-indigo-50/90 text-indigo-950 border-b border-indigo-100">
                  <th className="text-left px-3 py-2.5 font-extrabold">Attacking Type</th>
                  {members.map((m) => (
                    <th
                      key={m.id}
                      className="px-2 py-2.5 font-extrabold text-center truncate max-w-[90px]"
                    >
                      {m.species}
                    </th>
                  ))}
                  <th className="px-3 py-2.5 text-center font-extrabold text-rose-600">
                    Weak
                  </th>
                  <th className="px-3 py-2.5 text-center font-extrabold text-emerald-600">
                    Resist
                  </th>
                  <th className="px-3 py-2.5 text-right font-extrabold">Net</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-indigo-100/80">
                {defense.map((row) => {
                  const totalWeak = row.weak2x + row.weak4x;
                  const totalResist = row.resist2x + row.resist4x + row.immune;
                  return (
                    <tr key={row.type} className="hover:bg-indigo-50/50">
                      <td className="px-3 py-1.5">
                        <TypeBadge type={row.type} size="xs" />
                      </td>
                      {row.multipliers.map((mult, idx) => {
                        const f = formatMult(mult);
                        return (
                          <td key={idx} className="px-2 py-1.5 text-center">
                            <span
                              className={`inline-block min-w-[30px] px-1.5 py-0.5 rounded border text-[11px] font-mono ${f.cls}`}
                            >
                              {f.text}
                            </span>
                          </td>
                        );
                      })}
                      <td className="px-3 py-1.5 text-center font-mono font-bold text-rose-600">
                        {totalWeak > 0 ? totalWeak : "—"}
                      </td>
                      <td className="px-3 py-1.5 text-center font-mono font-bold text-emerald-600">
                        {totalResist > 0 ? totalResist : "—"}
                      </td>
                      <td
                        className={`px-3 py-1.5 text-right font-mono font-black ${
                          row.score > 0
                            ? "text-emerald-600"
                            : row.score < 0
                              ? "text-rose-600"
                              : "text-slate-400"
                        }`}
                      >
                        {row.score > 0 ? `+${row.score}` : row.score}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Offensive Coverage Grid */}
      <div className="champions-panel rounded-2xl p-4 space-y-3 text-white">
        <div className="flex items-center gap-2">
          <Swords className="w-4 h-4 text-[#d9f92b]" />
          <h3 className="text-sm font-black text-white">
            Offensive Coverage by Defending Type
          </h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
          {offense.map((o) => (
            <div
              key={o.type}
              className={`rounded-xl p-2.5 border ${
                o.superEffectiveCount === 0
                  ? "bg-rose-50 border-rose-300 text-rose-950"
                  : o.stabSuperEffectiveCount > 0
                    ? "champions-active-lime"
                    : "champions-card-white text-slate-800"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <TypeBadge type={o.type} size="xs" />
                <span className="font-mono text-xs font-black">
                  {o.superEffectiveCount}×
                </span>
              </div>
              <p className="text-[10px] opacity-80 truncate font-medium">
                {o.coveredBy.length > 0 ? o.coveredBy.join(", ") : "Uncovered"}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

