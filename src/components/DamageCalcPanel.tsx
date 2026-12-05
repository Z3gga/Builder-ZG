"use client";

import React, { useMemo, useState } from "react";
import { ArrowLeftRight, Calculator, Flame, ShieldAlert } from "lucide-react";
import type { FormatMode, TeamMember } from "@/types/pokemon";
import { META_PRESETS } from "@/lib/meta-assistant";
import { runDamageCalculation, type CalcFieldOptions } from "@/lib/damage-calc";
import { PokemonSprite } from "@/components/PokemonSprite";
import { TypeBadge } from "@/components/TypeBadge";
import { getEffectiveMoveType, getMoveInfo, isRegMdLegal } from "@/lib/pokemon-data";

interface DamageCalcPanelProps {
  members: TeamMember[];
  format: FormatMode;
  threats?: TeamMember[];
  initialDefenderKey?: string;
}

export function DamageCalcPanel({
  members,
  format,
  threats = [],
  initialDefenderKey,
}: DamageCalcPanelProps) {
  const allOptions = useMemo(() => {
    const level = format === "singles" ? 100 : 50;
    const teamOpts = members.map((m) => ({
      key: `team:${m.id}`,
      label: `${m.species} (Your Team)`,
      member: m,
    }));
    const threatOpts = threats.map((t) => ({
      key: `threat:${t.id}`,
      label: `★ ${t.species} (Priority Threat)`,
      member: t,
    }));
    const metaOpts = META_PRESETS.filter((p) =>
      format === "reg-md" ? isRegMdLegal(p.species) : true
    ).map((p) => ({
      key: `meta:${p.species}`,
      label: `${p.species} (Meta Preset)`,
      member: {
        ...p.set,
        id: `meta-${p.species}`,
        level,
      } as TeamMember,
    }));
    return [...teamOpts, ...threatOpts, ...metaOpts];
  }, [members, threats, format]);

  const [attackerKey, setAttackerKey] = useState<string>(
    allOptions[0]?.key || "meta:Latios-Mega"
  );
  const [defenderKey, setDefenderKey] = useState<string>(
    initialDefenderKey || allOptions[1]?.key || "meta:Incineroar"
  );
  const [prevInitialDef, setPrevInitialDef] = useState(initialDefenderKey);
  if (initialDefenderKey && initialDefenderKey !== prevInitialDef) {
    setPrevInitialDef(initialDefenderKey);
    setDefenderKey(initialDefenderKey);
  }
  const [selectedMove, setSelectedMove] = useState<string>("");

  const [weather, setWeather] = useState<CalcFieldOptions["weather"]>("");
  const [terrain, setTerrain] = useState<CalcFieldOptions["terrain"]>("");
  const [isReflect, setIsReflect] = useState(false);
  const [isLightScreen, setIsLightScreen] = useState(false);
  const [isHelpingHand, setIsHelpingHand] = useState(false);
  const [isCrit, setIsCrit] = useState(false);
  const [attackerTera, setAttackerTera] = useState(false);
  const [defenderTera, setDefenderTera] = useState(false);
  const [attackerBurned, setAttackerBurned] = useState(false);
  const [atkBoost, setAtkBoost] = useState(0);
  const [defBoost, setDefBoost] = useState(0);

  const attacker =
    allOptions.find((o) => o.key === attackerKey)?.member || allOptions[0]?.member;
  const defender =
    allOptions.find((o) => o.key === defenderKey)?.member || allOptions[1]?.member;

  const activeMove =
    selectedMove && attacker?.moves.includes(selectedMove)
      ? selectedMove
      : attacker?.moves.find(Boolean) || "Draco Meteor";

  const calcResult = useMemo(() => {
    if (!attacker || !defender) return null;
    return runDamageCalculation(attacker, defender, activeMove, {
      format,
      weather,
      terrain,
      isReflect,
      isLightScreen,
      isHelpingHand,
      isCrit,
      attackerTera,
      defenderTera,
      attackerBurned,
      attackerBoosts: { atk: atkBoost, spa: atkBoost },
      defenderBoosts: { def: defBoost, spd: defBoost },
    });
  }, [
    attacker,
    defender,
    activeMove,
    format,
    weather,
    terrain,
    isReflect,
    isLightScreen,
    isHelpingHand,
    isCrit,
    attackerTera,
    defenderTera,
    attackerBurned,
    atkBoost,
    defBoost,
  ]);

  const swapSides = () => {
    setAttackerKey(defenderKey);
    setDefenderKey(attackerKey);
  };

  if (!attacker || !defender) return null;

  const remainingMinPct = Math.max(0, 100 - (calcResult?.maxPercent ?? 0));
  const remainingMaxPct = Math.max(0, 100 - (calcResult?.minPercent ?? 0));

  return (
    <div className="space-y-5">
      {/* Matchup Header */}
      <div className="champions-panel rounded-2xl p-4 sm:p-5 text-white">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 text-[#d9f92b]" />
            <h3 className="text-sm font-black text-white">
              Integrated Damage Calculator (
              {format === "singles"
                ? "Singles Lv.100"
                : format === "reg-md"
                  ? "Reg M-D Doubles Lv.50"
                  : "VGC Doubles Lv.50"}
              )
            </h3>
          </div>
          <button
            type="button"
            onClick={swapSides}
            className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            Swap
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-11 gap-4 items-start">
          {/* Attacker Card */}
          <div className="lg:col-span-5 champions-card-white rounded-2xl p-4 space-y-3 text-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider text-rose-600">
                Attacker
              </span>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={attackerTera}
                  onChange={(e) => setAttackerTera(e.target.checked)}
                  className="accent-indigo-600"
                />
                Tera ({attacker.teraType})
              </label>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center shrink-0">
                <PokemonSprite species={attacker.species} size={52} />
              </div>
              <div className="flex-1 min-w-0">
                <select
                  value={attackerKey}
                  onChange={(e) => setAttackerKey(e.target.value)}
                  className="w-full rounded-lg bg-white border border-indigo-200 px-2.5 py-1.5 text-xs font-bold text-slate-900 outline-none"
                >
                  {allOptions.map((o) => (
                    <option key={o.key} value={o.key}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <div className="text-[11px] text-slate-500 mt-1 truncate font-medium">
                  {attacker.item || "No Item"} · {attacker.ability} · {attacker.nature}
                </div>
              </div>
            </div>

            {/* Move Buttons */}
            <div className="grid grid-cols-2 gap-1.5">
              {attacker.moves.filter(Boolean).map((mv) => {
                const info = getMoveInfo(mv);
                const active = mv === activeMove;
                return (
                  <button
                    key={mv}
                    type="button"
                    onClick={() => setSelectedMove(mv)}
                    className={`px-2.5 py-1.5 rounded-xl border text-left text-xs transition-all cursor-pointer ${
                      active
                        ? "champions-active-lime"
                        : "bg-indigo-50/70 border-indigo-100 text-slate-800 hover:bg-indigo-100/70"
                    }`}
                  >
                    <div className="font-extrabold truncate">{mv}</div>
                    {info && (() => {
                      const effective = getEffectiveMoveType(info, attacker.ability);
                      return (
                        <div className="flex items-center gap-1 mt-0.5">
                          <TypeBadge type={effective.type} size="xs" />
                          <span className="text-[10px] opacity-75 font-semibold">
                            {info.basePower > 0 ? `${info.basePower} BP` : "Status"}
                          </span>
                        </div>
                      );
                    })()}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <label className="text-[11px] font-semibold text-slate-600 flex items-center gap-2">
                Offense Boost:
                <select
                  value={atkBoost}
                  onChange={(e) => setAtkBoost(Number(e.target.value))}
                  className="rounded bg-indigo-50 border border-indigo-200 px-1.5 py-0.5 text-xs font-bold text-slate-900"
                >
                  {[-6, -4, -2, -1, 0, 1, 2, 3, 4, 6].map((b) => (
                    <option key={b} value={b}>
                      {b > 0 ? `+${b}` : b}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex items-center gap-1 text-[11px] font-bold text-orange-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={attackerBurned}
                  onChange={(e) => setAttackerBurned(e.target.checked)}
                  className="accent-orange-500"
                />
                <Flame className="w-3 h-3" />
                Burned
              </label>
            </div>
          </div>

          {/* Center VS */}
          <div className="lg:col-span-1 flex items-center justify-center py-2">
            <span className="px-2.5 py-1 rounded-full bg-[#d9f92b] text-[#1a2e05] text-xs font-black tracking-widest uppercase shadow">
              VS
            </span>
          </div>

          {/* Defender Card */}
          <div className="lg:col-span-5 champions-card-white rounded-2xl p-4 space-y-3 text-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider text-indigo-600">
                Defender
              </span>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={defenderTera}
                  onChange={(e) => setDefenderTera(e.target.checked)}
                  className="accent-indigo-600"
                />
                Tera ({defender.teraType})
              </label>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-14 h-14 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center shrink-0">
                <PokemonSprite species={defender.species} size={52} />
              </div>
              <div className="flex-1 min-w-0">
                <select
                  value={defenderKey}
                  onChange={(e) => setDefenderKey(e.target.value)}
                  className="w-full rounded-lg bg-white border border-indigo-200 px-2.5 py-1.5 text-xs font-bold text-slate-900 outline-none"
                >
                  {allOptions.map((o) => (
                    <option key={o.key} value={o.key}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <div className="text-[11px] text-slate-500 mt-1 truncate font-medium">
                  {defender.item || "No Item"} · {defender.ability} · {defender.nature}
                </div>
              </div>
            </div>

            {/* Defender HP Bar */}
            <div className="space-y-1.5 pt-1">
              <div className="flex justify-between text-[11px] text-slate-600 font-semibold">
                <span>Remaining HP after hit</span>
                <span className="font-mono text-slate-900 font-bold">
                  {remainingMinPct.toFixed(1)}% – {remainingMaxPct.toFixed(1)}%
                </span>
              </div>
              <div className="h-3 rounded-full bg-indigo-100 border border-indigo-200 overflow-hidden relative">
                <div
                  className={`h-full transition-all ${
                    remainingMinPct > 50
                      ? "bg-emerald-500"
                      : remainingMinPct > 20
                        ? "bg-amber-500"
                        : "bg-rose-500"
                  }`}
                  style={{ width: `${remainingMaxPct}%` }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <label className="text-[11px] font-semibold text-slate-600 flex items-center gap-2">
                Defense Boost:
                <select
                  value={defBoost}
                  onChange={(e) => setDefBoost(Number(e.target.value))}
                  className="rounded bg-indigo-50 border border-indigo-200 px-1.5 py-0.5 text-xs font-bold text-slate-900"
                >
                  {[-6, -4, -2, -1, 0, 1, 2, 3, 4, 6].map((b) => (
                    <option key={b} value={b}>
                      {b > 0 ? `+${b}` : b}
                    </option>
                  ))}
                </select>
              </label>

              <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-700">
                <label className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isReflect}
                    onChange={(e) => setIsReflect(e.target.checked)}
                    className="accent-indigo-600"
                  />
                  Reflect
                </label>
                <label className="flex items-center gap-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isLightScreen}
                    onChange={(e) => setIsLightScreen(e.target.checked)}
                    className="accent-indigo-600"
                  />
                  Light Screen
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Field Modifiers */}
        <div className="mt-4 pt-4 border-t border-white/20 flex flex-wrap items-center gap-3 text-xs">
          <select
            value={weather}
            onChange={(e) => setWeather(e.target.value as CalcFieldOptions["weather"])}
            className="rounded-full bg-indigo-950/70 border border-white/25 px-3 py-1.5 text-white font-semibold outline-none"
          >
            <option value="">No Weather</option>
            <option value="Sun">Sun</option>
            <option value="Rain">Rain</option>
            <option value="Sand">Sand</option>
            <option value="Snow">Snow</option>
          </select>

          <select
            value={terrain}
            onChange={(e) => setTerrain(e.target.value as CalcFieldOptions["terrain"])}
            className="rounded-full bg-indigo-950/70 border border-white/25 px-3 py-1.5 text-white font-semibold outline-none"
          >
            <option value="">No Terrain</option>
            <option value="Electric">Electric Terrain</option>
            <option value="Grassy">Grassy Terrain</option>
            <option value="Psychic">Psychic Terrain</option>
            <option value="Misty">Misty Terrain</option>
          </select>

          <label className="flex items-center gap-1.5 text-white font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={isHelpingHand}
              onChange={(e) => setIsHelpingHand(e.target.checked)}
              className="accent-[#d9f92b]"
            />
            Helping Hand
          </label>

          <label className="flex items-center gap-1.5 text-white font-semibold cursor-pointer">
            <input
              type="checkbox"
              checked={isCrit}
              onChange={(e) => setIsCrit(e.target.checked)}
              className="accent-[#d9f92b]"
            />
            Critical Hit
          </label>
        </div>
      </div>

      {/* Output Banner */}
      {calcResult && (
        <div className="champions-card-white rounded-2xl p-5 space-y-3 border-2 border-indigo-300">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs uppercase tracking-wider text-indigo-600 font-extrabold">
                Damage Roll Result
              </div>
              <div className="text-2xl font-black text-slate-900 mt-0.5 font-mono">
                {calcResult.minPercent}% – {calcResult.maxPercent}%
              </div>
            </div>
            <div className="px-4 py-1.5 rounded-full champions-active-lime text-sm font-black flex items-center gap-2">
              <ShieldAlert className="w-4 h-4" />
              {calcResult.koText}
            </div>
          </div>

          {calcResult.description && (
            <p className="text-xs font-mono text-indigo-950 bg-indigo-50 rounded-xl px-3 py-2 border border-indigo-200">
              {calcResult.description}
            </p>
          )}

          {calcResult.rolls.length > 0 && (
            <div className="text-[11px] text-slate-600 font-mono">
              Possible damage rolls ({calcResult.minDamage}–{calcResult.maxDamage} /{" "}
              {calcResult.defenderMaxHp} HP):{" "}
              <span className="text-slate-900 font-bold">
                ({calcResult.rolls.join(", ")})
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
