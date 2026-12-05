"use client";

import React, { useMemo } from "react";
import { Sparkles, Trash2, Zap } from "lucide-react";
import type { FormatMode, StatKey, TeamMember } from "@/types/pokemon";
import {
  ALL_TYPES,
  NATURES,
  STAT_KEYS,
  STAT_LABELS,
  calculateAllStats,
  getAllItems,
  getAllMoves,
  getAllSpecies,
  getEffectiveMoveType,
  getMoveInfo,
  getSpeciesInfo,
  getTotalEvs,
} from "@/lib/pokemon-data";
import { PokemonSprite } from "@/components/PokemonSprite";
import { TypeBadge } from "@/components/TypeBadge";
import { SearchSelect, type SearchOption } from "@/components/SearchSelect";

interface SetEditorProps {
  member: TeamMember;
  format: FormatMode;
  onChange: (updated: TeamMember) => void;
  onRemove: () => void;
}

export function SetEditor({ member, format, onChange, onRemove }: SetEditorProps) {
  const speciesInfo = useMemo(() => getSpeciesInfo(member.species), [member.species]);
  const calculatedStats = useMemo(() => calculateAllStats(member), [member]);
  const totalEvs = getTotalEvs(member.evs);
  const remainingEvs = Math.max(0, 510 - totalEvs);

  const speciesOptions: SearchOption[] = useMemo(
    () =>
      getAllSpecies(format).map((s) => ({
        value: s.name,
        label: s.name,
        sublabel: `${s.types.join("/")} · ${s.bst} BST`,
      })),
    [format]
  );

  const itemOptions: SearchOption[] = useMemo(
    () => getAllItems().map((item) => ({ value: item, label: item })),
    []
  );

  const moveOptions: SearchOption[] = useMemo(
    () =>
      getAllMoves().map((m) => ({
        value: m.name,
        label: m.name,
        sublabel: `${m.type} · ${m.category === "Status" ? "Status" : `${m.basePower} BP`}`,
      })),
    []
  );

  const handleSpeciesChange = (newSpecies: string) => {
    const info = getSpeciesInfo(newSpecies);
    onChange({
      ...member,
      species: info?.name || newSpecies,
      ability: info?.abilities[0] || "",
      teraType: info?.types[0] || "Normal",
      level: format === "singles" ? 100 : 50,
    });
  };

  const handleEvChange = (stat: StatKey, rawValue: number) => {
    const clamped = Math.max(0, Math.min(252, Math.floor(rawValue / 4) * 4));
    const otherEvs = totalEvs - member.evs[stat];
    const maxAllowed = Math.min(252, 510 - otherEvs);
    const finalEv = Math.min(clamped, maxAllowed);
    onChange({
      ...member,
      evs: { ...member.evs, [stat]: finalEv },
    });
  };

  const handleIvChange = (stat: StatKey, rawValue: number) => {
    const clamped = Math.max(0, Math.min(31, Number.isNaN(rawValue) ? 31 : rawValue));
    onChange({
      ...member,
      ivs: { ...member.ivs, [stat]: clamped },
    });
  };

  const applyPreset = (preset: "phys" | "spec" | "bulky" | "reset") => {
    if (preset === "phys") {
      onChange({
        ...member,
        nature: "Jolly",
        evs: { hp: 4, atk: 252, def: 0, spa: 0, spd: 0, spe: 252 },
      });
    } else if (preset === "spec") {
      onChange({
        ...member,
        nature: "Timid",
        evs: { hp: 4, atk: 0, def: 0, spa: 252, spd: 0, spe: 252 },
        ivs: { ...member.ivs, atk: 0 },
      });
    } else if (preset === "bulky") {
      onChange({
        ...member,
        nature: "Bold",
        evs: { hp: 252, atk: 0, def: 252, spa: 0, spd: 4, spe: 0 },
      });
    } else {
      onChange({
        ...member,
        evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
      });
    }
  };

  const currentNature = NATURES.find((n) => n.name === member.nature);

  return (
    <div className="champions-panel rounded-2xl shadow-xl overflow-hidden text-white">
      {/* Header Banner */}
      <div className="p-4 sm:p-5 bg-indigo-950/40 border-b border-white/20 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative w-20 h-20 rounded-2xl bg-white/90 border-2 border-indigo-200 flex items-center justify-center shrink-0 shadow">
            <PokemonSprite species={member.species} shiny={member.shiny} size={72} />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-xl font-bold text-white tracking-tight">
                {member.species}
              </h2>
              {speciesInfo?.types.map((t) => (
                <TypeBadge key={t} type={t} size="sm" />
              ))}
              <TypeBadge type={member.teraType} size="sm" isTera />
            </div>
            <div className="flex items-center gap-3 text-xs text-slate-400">
              <span>Lv. {member.level}</span>
              <span>·</span>
              <span>BST {speciesInfo?.bst ?? "—"}</span>
              {currentNature && (currentNature.plus || currentNature.minus) && (
                <>
                  <span>·</span>
                  <span className="text-indigo-300 font-medium">
                    {currentNature.name} (+{STAT_LABELS[currentNature.plus!]} / -
                    {STAT_LABELS[currentNature.minus!]})
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onChange({ ...member, shiny: !member.shiny })}
            title="Toggle Shiny"
            className={`px-2.5 py-1.5 rounded-lg text-xs font-medium border flex items-center gap-1.5 transition-colors ${
              member.shiny
                ? "bg-amber-500/20 border-amber-500/50 text-amber-300"
                : "bg-slate-900 border-slate-700/70 text-slate-400 hover:text-slate-200"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Shiny
          </button>
          <button
            type="button"
            onClick={onRemove}
            className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-rose-500/10 border border-rose-500/30 text-rose-300 hover:bg-rose-500/20 flex items-center gap-1.5 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Remove
          </button>
        </div>
      </div>

      {/* Main Editor Grid */}
      <div className="p-4 sm:p-5 grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left: Core Details & Moves (7 cols) */}
        <div className="xl:col-span-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Species
              </label>
              <SearchSelect
                value={member.species}
                onChange={handleSpeciesChange}
                options={speciesOptions}
                placeholder="Search Pokémon..."
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Held Item
              </label>
              <SearchSelect
                value={member.item}
                onChange={(item) => onChange({ ...member, item })}
                options={itemOptions}
                placeholder="Select item..."
                allowClear
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                Ability
              </label>
              <select
                value={member.ability}
                onChange={(e) => onChange({ ...member, ability: e.target.value })}
                className="w-full rounded-lg bg-slate-900/90 border border-slate-700/70 hover:border-indigo-500/60 px-3 py-2 text-sm text-slate-100 outline-none"
              >
                {speciesInfo?.abilities.map((ab) => (
                  <option key={ab} value={ab}>
                    {ab}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Tera Type
                </label>
                <select
                  value={member.teraType}
                  onChange={(e) => onChange({ ...member, teraType: e.target.value })}
                  className="w-full rounded-lg bg-slate-900/90 border border-slate-700/70 px-2.5 py-2 text-sm text-slate-100 outline-none"
                >
                  {ALL_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1">
                  Level
                </label>
                <select
                  value={member.level}
                  onChange={(e) =>
                    onChange({ ...member, level: Number(e.target.value) })
                  }
                  className="w-full rounded-lg bg-slate-900/90 border border-slate-700/70 px-2.5 py-2 text-sm text-slate-100 outline-none"
                >
                  <option value={50}>Lv. 50 (VGC)</option>
                  <option value={100}>Lv. 100 (OU)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Moveset */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Moveset (4 Moves)
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {member.moves.map((moveName, idx) => {
                const moveInfo = getMoveInfo(moveName);
                return (
                  <div
                    key={idx}
                    className="rounded-xl bg-slate-900/60 border border-slate-800/80 p-2.5 space-y-2"
                  >
                    <SearchSelect
                      value={moveName}
                      onChange={(newMove) => {
                        const nextMoves: [string, string, string, string] = [
                          ...member.moves,
                        ] as [string, string, string, string];
                        nextMoves[idx] = newMove;
                        onChange({ ...member, moves: nextMoves });
                      }}
                      options={moveOptions}
                      placeholder={`Move ${idx + 1}...`}
                      allowClear
                    />
                    {moveInfo ? (() => {
                      const effective = getEffectiveMoveType(moveInfo, member.ability);
                      return (
                        <div className="flex items-center justify-between text-[11px] px-1">
                          <div className="flex items-center gap-1.5">
                            <TypeBadge type={effective.type} size="xs" />
                            <span className="text-slate-400">{moveInfo.category}</span>
                            {effective.changedByAbility && (
                              <span className="text-[10px] text-indigo-300 font-semibold">
                                ({effective.changedByAbility})
                              </span>
                            )}
                          </div>
                          <span className="font-mono text-slate-300">
                            {moveInfo.category === "Status"
                              ? "—"
                              : `${moveInfo.basePower} BP`}
                            {" · "}
                            {moveInfo.accuracy === true ? "∞" : `${moveInfo.accuracy}%`}
                          </span>
                        </div>
                      );
                    })() : (
                      <div className="text-[11px] text-slate-600 px-1">
                        Empty move slot
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Nature, EVs, IVs & Live Stats (5 cols) */}
        <div className="xl:col-span-5 space-y-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Nature
              </label>
              <select
                value={member.nature}
                onChange={(e) => onChange({ ...member, nature: e.target.value })}
                className="rounded-lg bg-slate-900 border border-slate-700/70 px-2.5 py-1.5 text-xs text-slate-100 outline-none"
              >
                {NATURES.map((n) => (
                  <option key={n.name} value={n.name}>
                    {n.name}
                    {n.plus && n.minus
                      ? ` (+${STAT_LABELS[n.plus]}, -${STAT_LABELS[n.minus]})`
                      : ""}
                  </option>
                ))}
              </select>
            </div>

            <div className="text-xs font-mono">
              <span
                className={
                  remainingEvs === 0 ? "text-emerald-400" : "text-indigo-300"
                }
              >
                {totalEvs}
              </span>
              <span className="text-slate-500"> / 510 EVs</span>
            </div>
          </div>

          {/* Quick Spread Presets */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => applyPreset("phys")}
              className="px-2 py-1 rounded bg-slate-800/80 hover:bg-indigo-600/30 border border-slate-700/60 text-[11px] text-slate-300 flex items-center gap-1 transition-colors"
            >
              <Zap className="w-3 h-3 text-amber-400" />
              252 Atk / Spe
            </button>
            <button
              type="button"
              onClick={() => applyPreset("spec")}
              className="px-2 py-1 rounded bg-slate-800/80 hover:bg-indigo-600/30 border border-slate-700/60 text-[11px] text-slate-300 flex items-center gap-1 transition-colors"
            >
              <Zap className="w-3 h-3 text-cyan-400" />
              252 SpA / Spe
            </button>
            <button
              type="button"
              onClick={() => applyPreset("bulky")}
              className="px-2 py-1 rounded bg-slate-800/80 hover:bg-indigo-600/30 border border-slate-700/60 text-[11px] text-slate-300 transition-colors"
            >
              252 HP / Def
            </button>
            <button
              type="button"
              onClick={() => applyPreset("reset")}
              className="px-2 py-1 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-400 transition-colors"
            >
              Reset EVs
            </button>
          </div>

          {/* Stat Sliders Table (Champions Inspector Style) */}
          <div className="rounded-2xl bg-indigo-950/55 border border-white/20 p-3.5 space-y-2.5">
            <div className="grid grid-cols-12 text-[10px] font-semibold uppercase tracking-wider text-indigo-200 pb-1 border-b border-white/15">
              <div className="col-span-2">Stat</div>
              <div className="col-span-1 text-right">Base</div>
              <div className="col-span-5 px-2">EVs / Pts</div>
              <div className="col-span-2 text-center">IV</div>
              <div className="col-span-2 text-right">Final</div>
            </div>

            {STAT_KEYS.map((stat) => {
              const base = speciesInfo?.baseStats[stat] ?? 80;
              const ev = member.evs[stat];
              const iv = member.ivs[stat];
              const finalVal = calculatedStats[stat];
              const isPlus = currentNature?.plus === stat;
              const isMinus = currentNature?.minus === stat;

              return (
                <div key={stat} className="grid grid-cols-12 items-center gap-1 text-xs">
                  <div className="col-span-2 font-bold flex items-center gap-1">
                    <span
                      className={
                        isPlus
                          ? "text-pink-300"
                          : isMinus
                            ? "text-cyan-300"
                            : "text-white"
                      }
                    >
                      {STAT_LABELS[stat]}
                    </span>
                    {isPlus && <span className="text-[10px] text-pink-300 font-black">▲</span>}
                    {isMinus && <span className="text-[10px] text-cyan-300 font-black">▼</span>}
                  </div>

                  <div className="col-span-1 text-right font-mono text-indigo-200">
                    {base}
                  </div>

                  <div className="col-span-5 flex items-center gap-1.5 px-1">
                    <input
                      type="range"
                      min={0}
                      max={252}
                      step={4}
                      value={ev}
                      onChange={(e) => handleEvChange(stat, Number(e.target.value))}
                      className="w-full accent-[#d9f92b] cursor-pointer h-1.5 bg-indigo-950 rounded-lg"
                    />
                    <input
                      type="number"
                      min={0}
                      max={252}
                      step={4}
                      value={ev}
                      onChange={(e) => handleEvChange(stat, Number(e.target.value))}
                      className="w-11 rounded bg-indigo-950/90 border border-white/20 px-1 py-0.5 text-right font-mono text-[11px] text-white outline-none"
                    />
                  </div>

                  <div className="col-span-2 flex justify-center">
                    <input
                      type="number"
                      min={0}
                      max={31}
                      value={iv}
                      onChange={(e) => handleIvChange(stat, Number(e.target.value))}
                      className="w-11 rounded bg-indigo-950/90 border border-white/20 px-1 py-0.5 text-center font-mono text-[11px] text-indigo-100 outline-none"
                    />
                  </div>

                  <div className="col-span-2 text-right font-mono font-black text-[#d9f92b]">
                    {finalVal}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
