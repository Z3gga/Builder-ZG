"use client";

import React, { useMemo } from "react";
import { Plus, Sparkles } from "lucide-react";
import type { FormatMode, MetaPreset, TeamMember } from "@/types/pokemon";
import { getSmartSuggestions } from "@/lib/meta-assistant";
import { PokemonSprite } from "@/components/PokemonSprite";
import { TypeBadge } from "@/components/TypeBadge";
import { getSpeciesInfo } from "@/lib/pokemon-data";

interface SmartAssistantPanelProps {
  members: TeamMember[];
  format: FormatMode;
  threats?: TeamMember[];
  onAddPreset: (preset: MetaPreset) => void;
}

export function SmartAssistantPanel({
  members,
  format,
  threats = [],
  onAddPreset,
}: SmartAssistantPanelProps) {
  const suggestions = useMemo(
    () => getSmartSuggestions(members, format, threats),
    [members, format, threats]
  );

  const isFull = members.length >= 6;

  return (
    <div className="champions-panel rounded-2xl p-4 sm:p-5 text-white">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-white/20">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-[#d9f92b]" />
          </div>
          <div>
            <h3 className="text-sm font-black text-white">
              Smart Meta Teammate Assistant
            </h3>
            <p className="text-xs text-indigo-100">
              Analyzes your team&apos;s uncovered weaknesses, offensive gaps, and missing competitive roles
            </p>
          </div>
        </div>
        {isFull && (
          <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-white/15 border border-white/25 text-white">
            Team Full (6/6) — Remove a slot to add
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {suggestions.map(({ preset, score, reasons }) => {
          const info = getSpeciesInfo(preset.species);
          return (
            <div
              key={preset.species}
              className="champions-card-white rounded-2xl p-3.5 flex flex-col justify-between gap-3 text-slate-800"
            >
              <div className="flex items-start gap-3">
                <div className="w-14 h-14 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center shrink-0">
                  <PokemonSprite species={preset.species} size={48} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="text-sm font-black text-slate-900 truncate">
                      {preset.species}
                    </h4>
                    <span className="text-[10px] font-mono font-black px-2 py-0.5 rounded-full bg-indigo-600 text-white">
                      Fit {score}
                    </span>
                  </div>
                  <div className="flex items-center gap-1 mt-1 flex-wrap">
                    {info?.types.map((t) => (
                      <TypeBadge key={t} type={t} size="xs" />
                    ))}
                    <span className="text-[10px] font-semibold text-slate-500 ml-1">
                      @ {preset.set.item}
                    </span>
                  </div>
                  <ul className="mt-2 space-y-0.5">
                    {reasons.slice(0, 2).map((r, i) => (
                      <li
                        key={i}
                        className="text-[11px] font-semibold text-emerald-700 flex items-center gap-1.5"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-2 border-t border-indigo-100">
                <div className="flex flex-wrap gap-1">
                  {preset.roles.slice(0, 3).map((role) => (
                    <span
                      key={role}
                      className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-900"
                    >
                      {role}
                    </span>
                  ))}
                </div>
                <button
                  type="button"
                  disabled={isFull}
                  onClick={() => onAddPreset(preset)}
                  className="px-3 py-1 rounded-full champions-active-lime disabled:opacity-40 text-xs font-black flex items-center gap-1 shrink-0 cursor-pointer transition-transform active:scale-95"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Set
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
