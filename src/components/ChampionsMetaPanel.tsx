"use client";

import React, { useMemo, useState } from "react";
import { ChevronRight, Plus, Shield, Sparkles, Swords, Zap } from "lucide-react";
import type { FormatMode, MetaPreset, TeamMember } from "@/types/pokemon";
import { META_PRESETS } from "@/lib/meta-assistant";
import {
  NATURES,
  STAT_KEYS,
  STAT_LABELS,
  getEffectiveMoveType,
  getMoveInfo,
  getSpeciesInfo,
  isRegMdLegal,
} from "@/lib/pokemon-data";
import { PokemonSprite } from "@/components/PokemonSprite";
import { TypeBadge } from "@/components/TypeBadge";

interface ChampionsMetaPanelProps {
  format: FormatMode;
  teamCount: number;
  onAddPreset: (preset: MetaPreset) => void;
}

export function ChampionsMetaPanel({
  format,
  teamCount,
  onAddPreset,
}: ChampionsMetaPanelProps) {
  const rankedPresets = useMemo(() => {
    const filtered = META_PRESETS.filter((p) =>
      format === "reg-md"
        ? isRegMdLegal(p.species)
        : format === "vgc"
          ? p.format === "vgc" || p.format === "both" || p.format === "reg-md"
          : p.format === "singles" || p.format === "both"
    );
    return filtered;
  }, [format]);

  const [selectedIdx, setSelectedIdx] = useState(0);
  const safeIdx = selectedIdx < rankedPresets.length ? selectedIdx : 0;
  const activePreset = rankedPresets[safeIdx];
  const speciesInfo = useMemo(
    () => (activePreset ? getSpeciesInfo(activePreset.species) : undefined),
    [activePreset]
  );

  if (!activePreset) return null;

  const natureObj = NATURES.find((n) => n.name === activePreset.set.nature);

  // Simulated usage percentages for realistic Champions Ranked Battle display
  const moveUsages = [98.4, 89.2, 76.5, 64.1];
  const statPoints = STAT_KEYS.map((k) => Math.round(activePreset.set.evs[k] / 8));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left: Ranked Pokémon List (Image 1 style) */}
      <div className="lg:col-span-4 champions-panel rounded-2xl p-3.5 text-white">
        <div className="flex items-center justify-between px-2 pb-3 border-b border-white/20 mb-3">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#d9f92b] text-[#1a2e05] text-[11px] font-black uppercase tracking-wider">
              {format === "reg-md" ? "Reg M-D" : format === "vgc" ? "VGC" : "Singles"}
            </span>
            <span className="text-xs font-bold text-indigo-100">
              Top Usage Rankings
            </span>
          </div>
          <span className="text-[11px] text-indigo-200 font-mono">
            {rankedPresets.length} Pokémon
          </span>
        </div>

        <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
          {rankedPresets.map((preset, idx) => {
            const info = getSpeciesInfo(preset.species);
            const isSelected = idx === safeIdx;
            return (
              <button
                key={preset.species}
                type="button"
                onClick={() => setSelectedIdx(idx)}
                className={`w-full rounded-full px-3 py-1.5 flex items-center gap-3 transition-all relative ${
                  isSelected
                    ? "champions-active-lime scale-[1.01]"
                    : "champions-card-white text-slate-800 hover:brightness-105"
                }`}
              >
                {isSelected && (
                  <ChevronRight className="w-4 h-4 text-amber-500 fill-amber-400 shrink-0 -ml-1" />
                )}
                <span
                  className={`w-5 text-center font-mono text-xs font-black ${
                    isSelected ? "text-[#1a2e05]" : "text-indigo-900/70"
                  }`}
                >
                  {idx + 1}
                </span>
                <div className="w-9 h-9 shrink-0 flex items-center justify-center">
                  <PokemonSprite species={preset.species} size={36} />
                </div>
                <span className="font-bold text-xs sm:text-sm truncate flex-1 text-left">
                  {preset.species}
                </span>
                <div className="flex items-center gap-1 shrink-0">
                  {info?.types.map((t) => (
                    <TypeBadge key={t} type={t} size="xs" />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right: Champions 3-Card Meta Inspector (Images 2 & 4 style) */}
      <div className="lg:col-span-8 space-y-4">
        {/* Top Pokémon Banner */}
        <div className="champions-card-white rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="text-xl font-black text-indigo-900 font-mono">
              #{safeIdx + 1}
            </span>
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center">
              <PokemonSprite species={activePreset.species} size={60} />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-mono text-indigo-500 font-bold">
                  No. {speciesInfo?.num ?? "—"}
                </span>
                <h2 className="text-lg font-black text-slate-900">
                  {activePreset.species}
                </h2>
                {speciesInfo?.types.map((t) => (
                  <TypeBadge key={t} type={t} size="sm" />
                ))}
              </div>
              <p className="text-xs text-slate-600 mt-1">{activePreset.summary}</p>
            </div>
          </div>

          <button
            type="button"
            disabled={teamCount >= 6}
            onClick={() => onAddPreset(activePreset)}
            className="px-4 py-2 rounded-full champions-active-lime disabled:opacity-45 font-black text-xs flex items-center gap-1.5 transition-transform active:scale-95 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            {teamCount >= 6 ? "Team Full (6/6)" : "Add to Team"}
          </button>
        </div>

        {/* 3-Column Carousel Grid: Moves | Item & Ability | Stat Points */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Column 1: Moves */}
          <div className="champions-panel rounded-2xl p-3.5 text-white space-y-2.5">
            <div className="text-center text-xs font-extrabold tracking-wide uppercase text-white pb-1.5 border-b border-white/20 flex items-center justify-center gap-1.5">
              <Swords className="w-3.5 h-3.5 text-[#d9f92b]" />
              Top Moves
            </div>
            <div className="space-y-2">
              {activePreset.set.moves.filter(Boolean).map((moveName, idx) => {
                const mv = getMoveInfo(moveName);
                const effType = mv
                  ? getEffectiveMoveType(mv, activePreset.set.ability).type
                  : undefined;
                const isFirst = idx === 0;
                return (
                  <div
                    key={moveName}
                    className={`rounded-full px-3 py-2 flex items-center justify-between gap-2 ${
                      isFirst
                        ? "champions-active-lime"
                        : "champions-card-white text-slate-800"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="text-[10px] font-mono leading-tight text-center w-9 shrink-0">
                        <div className="font-black">{idx + 1}</div>
                        <div className="opacity-75">{moveUsages[idx]}%</div>
                      </div>
                      {effType && <TypeBadge type={effType} size="xs" />}
                      <span className="text-xs font-bold truncate">{moveName}</span>
                    </div>
                    <span className="text-[10px] font-bold opacity-75 shrink-0">
                      {mv?.category === "Physical" ? (
                        <Zap className="w-3.5 h-3.5 text-orange-500" />
                      ) : mv?.category === "Special" ? (
                        <Sparkles className="w-3.5 h-3.5 text-sky-500" />
                      ) : (
                        <Shield className="w-3.5 h-3.5 text-slate-500" />
                      )}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Column 2: Ability, Item & Tera */}
          <div className="champions-panel rounded-2xl p-3.5 text-white space-y-2.5">
            <div className="text-center text-xs font-extrabold tracking-wide uppercase text-white pb-1.5 border-b border-white/20">
              Build Core
            </div>
            <div className="space-y-2">
              <div className="champions-active-lime rounded-full px-3.5 py-2 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold uppercase opacity-75">
                    Held Item
                  </div>
                  <div className="text-xs font-black">
                    {activePreset.set.item || "None"}
                  </div>
                </div>
                <span className="text-[11px] font-mono font-bold">63.4%</span>
              </div>

              <div className="champions-card-white text-slate-800 rounded-full px-3.5 py-2 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold uppercase text-indigo-500">
                    Ability
                  </div>
                  <div className="text-xs font-black">{activePreset.set.ability}</div>
                </div>
                <span className="text-[11px] font-mono font-bold text-slate-500">
                  99.8%
                </span>
              </div>

              <div className="champions-card-white text-slate-800 rounded-full px-3.5 py-2 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold uppercase text-indigo-500">
                    Tera Type
                  </div>
                  <div className="mt-0.5">
                    <TypeBadge type={activePreset.set.teraType} size="xs" isTera />
                  </div>
                </div>
                <span className="text-[11px] font-mono font-bold text-slate-500">
                  74.2%
                </span>
              </div>

              <div className="champions-card-white text-slate-800 rounded-full px-3.5 py-2 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-bold uppercase text-indigo-500">
                    Nature
                  </div>
                  <div className="text-xs font-black">
                    {activePreset.set.nature}
                    {natureObj?.plus && natureObj?.minus && (
                      <span className="ml-1.5 text-[10px] font-semibold text-slate-500">
                        (↑{STAT_LABELS[natureObj.plus]} ↓{STAT_LABELS[natureObj.minus]})
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Column 3: Stat Points / EVs (Image 4 style) */}
          <div className="champions-panel rounded-2xl p-3.5 text-white space-y-2.5">
            <div className="text-center text-xs font-extrabold tracking-wide uppercase text-white pb-1.5 border-b border-white/20">
              Stat Points & EVs
            </div>
            <div className="champions-active-lime rounded-2xl p-3 space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-black">
                <span>#1 Recommended Spread</span>
                <span className="font-mono">41.2%</span>
              </div>
              <div className="grid grid-cols-6 gap-1 text-center pt-1">
                {STAT_KEYS.map((k, i) => (
                  <div key={k} className="rounded-lg bg-white/75 py-1">
                    <div className="text-[9px] font-bold text-slate-500 uppercase">
                      {STAT_LABELS[k]}
                    </div>
                    <div className="text-xs font-black font-mono text-slate-900">
                      {statPoints[i]}
                    </div>
                    <div className="text-[9px] font-mono text-indigo-700">
                      {activePreset.set.evs[k]}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="champions-card-white text-slate-800 rounded-2xl p-3 space-y-1.5">
              <div className="text-[10px] font-bold uppercase text-indigo-500">
                Roles & Synergy
              </div>
              <div className="flex flex-wrap gap-1">
                {activePreset.roles.map((r) => (
                  <span
                    key={r}
                    className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-900 text-[10px] font-bold"
                  >
                    {r}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
