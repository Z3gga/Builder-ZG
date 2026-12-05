"use client";

import React, { useMemo, useState } from "react";
import { Gauge, RotateCcw, Search, Wind, Zap } from "lucide-react";
import type { FormatMode, TeamMember } from "@/types/pokemon";
import { getSpeedTiers, type MetaSpeedSpread } from "@/lib/meta-assistant";
import { PokemonSprite } from "@/components/PokemonSprite";

interface SpeedTiersPanelProps {
  members: TeamMember[];
  format: FormatMode;
  threats?: TeamMember[];
}

export function SpeedTiersPanel({
  members,
  format,
  threats = [],
}: SpeedTiersPanelProps) {
  const [teamScarf, setTeamScarf] = useState(false);
  const [teamTailwind, setTeamTailwind] = useState(false);
  const [metaScarf, setMetaScarf] = useState(false);
  const [metaTailwind, setMetaTailwind] = useState(false);
  const [metaSpread, setMetaSpread] = useState<MetaSpeedSpread>("max");
  const [query, setQuery] = useState("");

  const baseTiers = useMemo(
    () => getSpeedTiers(members, format, metaSpread, threats),
    [members, format, metaSpread, threats]
  );

  const computedTiers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return baseTiers
      .map((entry) => {
        const useScarf = entry.isUserTeam ? teamScarf : metaScarf;
        const useTailwind = entry.isUserTeam ? teamTailwind : metaTailwind;
        let effective = entry.speed;
        if (useScarf) effective = Math.floor(effective * 1.5);
        if (useTailwind) effective = effective * 2;
        const badges: string[] = [];
        if (useScarf) badges.push("Scarf 1.5×");
        if (useTailwind) badges.push("Tailwind 2×");
        return {
          ...entry,
          effectiveSpeed: effective,
          badges,
        };
      })
      .filter((entry) => {
        if (!q) return true;
        return (
          entry.isUserTeam ||
          entry.name.toLowerCase().includes(q) ||
          entry.species.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.effectiveSpeed - a.effectiveSpeed || b.baseSpe - a.baseSpe);
  }, [baseTiers, teamScarf, teamTailwind, metaScarf, metaTailwind, query]);

  const maxSpeed = useMemo(() => {
    let max = 1;
    for (const t of computedTiers) {
      if (t.effectiveSpeed > max) max = t.effectiveSpeed;
    }
    return max;
  }, [computedTiers]);

  const hasAnyModifier =
    teamScarf || teamTailwind || metaScarf || metaTailwind || metaSpread !== "max";

  return (
    <div className="champions-panel rounded-2xl overflow-hidden text-white">
      {/* Header & Controls */}
      <div className="p-4 sm:p-5 border-b border-white/20 flex flex-col gap-3.5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center">
              <Gauge className="w-4 h-4 text-[#d9f92b]" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white">
                Full Speed Tiers ({computedTiers.length} Pokémon ·{" "}
                {format === "reg-md"
                  ? "Reg M-D Lv. 50"
                  : format === "vgc"
                    ? "VGC Lv. 50"
                    : "Singles Lv. 100"}
                )
              </h3>
              <p className="text-[11px] text-indigo-100">
                All format Pokémon ranked by Speed on equal footing — toggle Scarf, Tailwind, or spread below
              </p>
            </div>
          </div>

          {hasAnyModifier && (
            <button
              type="button"
              onClick={() => {
                setTeamScarf(false);
                setTeamTailwind(false);
                setMetaScarf(false);
                setMetaTailwind(false);
                setMetaSpread("max");
              }}
              className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 border border-white/30 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset All
            </button>
          )}
        </div>

        {/* Search + Spread Selector */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex-1 min-w-[200px] flex items-center gap-2 rounded-full bg-indigo-950/60 border border-white/25 px-3.5 py-1.5">
            <Search className="w-3.5 h-3.5 text-indigo-200 shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter Pokémon (your team always stays visible)..."
              className="w-full bg-transparent text-xs text-white placeholder:text-indigo-200/70 outline-none"
            />
          </div>

          <div className="flex items-center gap-1 rounded-full bg-indigo-950/60 border border-white/25 p-1">
            {(
              [
                { id: "max", label: "252+ Spe" },
                { id: "neutral", label: "252 Spe" },
                { id: "uninvested", label: "0 Spe" },
                { id: "min", label: "0- (TR)" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMetaSpread(opt.id)}
                className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                  metaSpread === opt.id
                    ? "bg-[#d9f92b] text-[#1a2e05]"
                    : "text-indigo-100 hover:text-white"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scarf & Tailwind Toggle Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="rounded-xl bg-indigo-950/45 border border-white/20 p-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#d9f92b] px-1">
              Your Team
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setTeamScarf((v) => !v)}
                className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  teamScarf
                    ? "champions-active-lime"
                    : "bg-white/15 hover:bg-white/25 text-white border border-white/25"
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                Scarf (1.5×)
              </button>
              <button
                type="button"
                onClick={() => setTeamTailwind((v) => !v)}
                className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  teamTailwind
                    ? "champions-active-lime"
                    : "bg-white/15 hover:bg-white/25 text-white border border-white/25"
                }`}
              >
                <Wind className="w-3.5 h-3.5" />
                Tailwind (2×)
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-indigo-950/45 border border-white/20 p-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-200 px-1">
              All Opponents
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMetaScarf((v) => !v)}
                className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  metaScarf
                    ? "champions-active-lime"
                    : "bg-white/15 hover:bg-white/25 text-white border border-white/25"
                }`}
              >
                <Zap className="w-3.5 h-3.5" />
                Scarf (1.5×)
              </button>
              <button
                type="button"
                onClick={() => setMetaTailwind((v) => !v)}
                className={`px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  metaTailwind
                    ? "champions-active-lime"
                    : "bg-white/15 hover:bg-white/25 text-white border border-white/25"
                }`}
              >
                <Wind className="w-3.5 h-3.5" />
                Tailwind (2×)
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full Speed Ladder */}
      <div className="p-4 space-y-2 max-h-[600px] overflow-y-auto">
        {computedTiers.map((entry, idx) => {
          const pct = Math.max(6, Math.round((entry.effectiveSpeed / maxSpeed) * 100));

          return (
            <div
              key={entry.id}
              className={`rounded-full px-3.5 py-1.5 flex items-center gap-3 transition-all ${
                entry.isUserTeam
                  ? "champions-active-lime"
                  : entry.isThreat
                    ? "bg-rose-50 border-2 border-rose-400 text-rose-950 shadow-sm"
                    : "champions-card-white text-slate-800"
              }`}
            >
              <span
                className={`w-7 text-center font-mono text-xs font-black ${
                  entry.isUserTeam
                    ? "text-[#1a2e05]"
                    : entry.isThreat
                      ? "text-rose-600"
                      : "text-indigo-900/60"
                }`}
              >
                {idx + 1}
              </span>

              <div className="w-8 h-8 shrink-0 flex items-center justify-center">
                <PokemonSprite species={entry.species} size={32} />
              </div>

              <div className="w-40 sm:w-52 shrink-0">
                <div className="text-xs font-extrabold truncate flex items-center gap-1.5">
                  <span>{entry.name}</span>
                  {entry.isUserTeam && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-lime-950/15 font-black uppercase">
                      Team
                    </span>
                  )}
                  {entry.isThreat && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-rose-600 text-white font-black uppercase">
                      Threat
                    </span>
                  )}
                </div>
                <div
                  className={`text-[10px] truncate ${
                    entry.isUserTeam ? "text-lime-950/75 font-semibold" : "text-slate-500"
                  }`}
                >
                  {entry.tag}
                  {entry.badges.length > 0 && ` · ${entry.badges.join(" + ")}`}
                </div>
              </div>

              <div className="flex-1 hidden sm:block">
                <div
                  className={`h-2.5 rounded-full overflow-hidden ${
                    entry.isUserTeam ? "bg-lime-950/15" : "bg-indigo-100"
                  }`}
                >
                  <div
                    className={`h-full rounded-full transition-all ${
                      entry.isUserTeam
                        ? "bg-gradient-to-r from-lime-700 to-emerald-600"
                        : "bg-gradient-to-r from-indigo-500 to-violet-500"
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>

              <div className="text-right shrink-0 w-24">
                <span className="font-mono text-sm font-black">
                  {entry.effectiveSpeed}
                </span>
                <span className="text-[10px] opacity-70 ml-1 font-bold">Spe</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
