"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Calculator,
  ChevronDown,
  ClipboardCheck,
  FileCode2,
  Gauge,
  Plus,
  Shield,
  Sliders,
  Sparkles,
  Swords,
  Trophy,
} from "lucide-react";
import type { FormatMode, MetaPreset, TeamMember } from "@/types/pokemon";
import { createDefaultMember, getSpeciesInfo } from "@/lib/pokemon-data";
import { META_PRESETS } from "@/lib/meta-assistant";
import { PokemonSprite } from "@/components/PokemonSprite";
import { TypeBadge } from "@/components/TypeBadge";
import { SetEditor } from "@/components/SetEditor";
import { ShowdownModal } from "@/components/ShowdownModal";
import { TeamAnalysisPanel } from "@/components/TeamAnalysisPanel";
import { SpeedTiersPanel } from "@/components/SpeedTiersPanel";
import { DamageCalcPanel } from "@/components/DamageCalcPanel";
import { SmartAssistantPanel } from "@/components/SmartAssistantPanel";
import { AddPokemonModal } from "@/components/AddPokemonModal";
import { ChampionsMetaPanel } from "@/components/ChampionsMetaPanel";
import { ThreatChecklistPanel } from "@/components/ThreatChecklistPanel";

type ActiveTab = "editor" | "meta" | "threats" | "analysis" | "speed" | "calc" | "assistant";

const STORAGE_KEY = "poke-builder-pro-team-v2";

function createStarterTeam(): TeamMember[] {
  const starterNames = ["Latios-Mega", "Heatran", "Incineroar"];
  return starterNames.map((name, idx) => {
    const preset = META_PRESETS.find((p) => p.species === name);
    if (preset) {
      return {
        ...preset.set,
        id: `starter-${idx}-${name}`,
      };
    }
    return createDefaultMember(name, "reg-md");
  });
}

export default function HomePage() {
  const [teamName, setTeamName] = useState("Regulation M-D Team");
  const [format, setFormat] = useState<FormatMode>("reg-md");
  const [members, setMembers] = useState<TeamMember[]>(() => createStarterTeam());
  const [threats, setThreats] = useState<TeamMember[]>([]);
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<ActiveTab>("editor");
  const [showdownOpen, setShowdownOpen] = useState(false);
  const [addModalMode, setAddModalMode] = useState<"team" | "threat" | null>(null);
  const [calcThreatKey, setCalcThreatKey] = useState<string | undefined>(undefined);
  const hasRestoredRef = useRef(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed.members) && parsed.members.length > 0) {
            setMembers(parsed.members);
          }
          if (Array.isArray(parsed.threats)) {
            setThreats(parsed.threats.slice(0, 2));
          }
          if (parsed.teamName) setTeamName(parsed.teamName);
          if (
            parsed.format === "reg-md" ||
            parsed.format === "vgc" ||
            parsed.format === "singles"
          ) {
            setFormat(parsed.format);
          }
        }
      } catch {
        // ignore storage read errors
      } finally {
        hasRestoredRef.current = true;
      }
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hasRestoredRef.current) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ teamName, format, members, threats })
      );
    } catch {
      // ignore storage write errors
    }
  }, [teamName, format, members, threats]);

  const handleFormatChange = (newFormat: FormatMode) => {
    setFormat(newFormat);
    const targetLevel = newFormat === "singles" ? 100 : 50;
    setMembers((prev) => prev.map((m) => ({ ...m, level: targetLevel })));
    setThreats((prev) => prev.map((t) => ({ ...t, level: targetLevel })));
  };

  const handleOpenAddModal = () => {
    if (members.length >= 6) return;
    setAddModalMode("team");
  };

  const handleOpenAddThreatModal = () => {
    if (threats.length >= 2) return;
    setAddModalMode("threat");
  };

  const handleAddMember = (newMember: TeamMember) => {
    if (addModalMode === "threat") {
      if (threats.length >= 2) return;
      setThreats((prev) => [...prev, newMember]);
      return;
    }
    if (members.length >= 6) return;
    const next = [...members, newMember];
    setMembers(next);
    setSelectedIndex(next.length - 1);
    setActiveTab("editor");
  };

  const handleRemoveThreat = (id: string) => {
    setThreats((prev) => prev.filter((t) => t.id !== id));
  };

  const handleCalcThreat = (speciesOrThreat: string | TeamMember) => {
    if (typeof speciesOrThreat === "string") {
      setCalcThreatKey(`meta:${speciesOrThreat}`);
    } else {
      setCalcThreatKey(`threat:${speciesOrThreat.id}`);
    }
    setActiveTab("calc");
  };

  const handleAddPreset = (preset: MetaPreset) => {
    if (members.length >= 6) return;
    const newMember: TeamMember = {
      ...preset.set,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      level: format === "singles" ? 100 : 50,
    };
    const next = [...members, newMember];
    setMembers(next);
    setSelectedIndex(next.length - 1);
  };

  const handleUpdateMember = (idx: number, updated: TeamMember) => {
    setMembers((prev) => prev.map((m, i) => (i === idx ? updated : m)));
  };

  const handleRemoveMember = (idx: number) => {
    setMembers((prev) => {
      const next = prev.filter((_, i) => i !== idx);
      if (selectedIndex >= next.length) {
        setSelectedIndex(Math.max(0, next.length - 1));
      }
      return next;
    });
  };

  const selectedMember = members[selectedIndex];

  const tabs: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: "editor", label: "Team & Set Editor", icon: <Sliders className="w-3.5 h-3.5" /> },
    { id: "meta", label: "Meta Rankings", icon: <Trophy className="w-3.5 h-3.5" /> },
    { id: "threats", label: "Threat Prep", icon: <ClipboardCheck className="w-3.5 h-3.5" /> },
    { id: "analysis", label: "Type & Synergy", icon: <Shield className="w-3.5 h-3.5" /> },
    { id: "speed", label: "Speed Tiers", icon: <Gauge className="w-3.5 h-3.5" /> },
    { id: "calc", label: "Damage Calc", icon: <Calculator className="w-3.5 h-3.5" /> },
    { id: "assistant", label: "Smart Assistant", icon: <Sparkles className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="min-h-screen flex flex-col text-slate-900">
      {/* Champions Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-indigo-200/80 bg-white/80 backdrop-blur-md shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center shadow-md shadow-indigo-500/25 shrink-0">
              <Swords className="w-5 h-5 text-[#d9f92b]" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-black tracking-wider uppercase text-indigo-950">
                  POKE BUILDER <span className="text-indigo-600">PRO</span>
                </span>
                <span className="hidden sm:inline-block text-[10px] px-2 py-0.5 rounded-full bg-[#d9f92b] text-[#1a2e05] border border-lime-400 font-black">
                  REG M-D · CHAMPIONS
                </span>
              </div>
              <input
                type="text"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                aria-label="Team Name"
                className="bg-transparent text-xs font-semibold text-indigo-700/80 hover:text-indigo-950 focus:text-indigo-950 outline-none w-44 sm:w-64 truncate"
              />
            </div>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <div className="hidden sm:flex rounded-full bg-indigo-950/90 border border-indigo-300/40 p-1 shadow-inner">
              <button
                type="button"
                onClick={() => handleFormatChange("reg-md")}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                  format === "reg-md"
                    ? "bg-[#d9f92b] text-[#1a2e05] shadow"
                    : "text-indigo-200 hover:text-white"
                }`}
              >
                Reg M-D (Lv.50)
              </button>
              <button
                type="button"
                onClick={() => handleFormatChange("vgc")}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                  format === "vgc"
                    ? "bg-[#d9f92b] text-[#1a2e05] shadow"
                    : "text-indigo-200 hover:text-white"
                }`}
              >
                VGC (Lv.50)
              </button>
              <button
                type="button"
                onClick={() => handleFormatChange("singles")}
                className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
                  format === "singles"
                    ? "bg-[#d9f92b] text-[#1a2e05] shadow"
                    : "text-indigo-200 hover:text-white"
                }`}
              >
                Singles (Lv.100)
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowdownOpen(true)}
              className="px-3.5 py-1.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white flex items-center gap-1.5 shadow-md shadow-indigo-500/20 transition-colors cursor-pointer"
            >
              <FileCode2 className="w-3.5 h-3.5" />
              <span>Import / Export</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-5 space-y-5">
        {/* 6-Slot Champions Team Roster (Image 3 style) */}
        <section aria-label="Team Roster" className="champions-panel rounded-2xl p-3.5">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {Array.from({ length: 6 }).map((_, idx) => {
              const member = members[idx];
              if (!member) {
                return (
                  <button
                    key={`empty-${idx}`}
                    type="button"
                    onClick={handleOpenAddModal}
                    disabled={idx > members.length}
                    className={`h-24 rounded-2xl border-2 border-dashed flex flex-col items-center justify-center gap-1 transition-all ${
                      idx === members.length
                        ? "border-[#d9f92b]/80 bg-white/15 hover:bg-white/25 text-white cursor-pointer"
                        : "border-white/20 bg-white/5 text-white/40 cursor-not-allowed"
                    }`}
                  >
                    <Plus className="w-5 h-5" />
                    <span className="text-[11px] font-bold">
                      {idx === members.length ? "Add Pokémon" : `Slot ${idx + 1}`}
                    </span>
                  </button>
                );
              }

              const info = getSpeciesInfo(member.species);
              const isSelected = idx === selectedIndex;
              const isMega = member.species.includes("-Mega");

              return (
                <button
                  key={member.id}
                  type="button"
                  onClick={() => {
                    setSelectedIndex(idx);
                    if (activeTab !== "editor") setActiveTab("editor");
                  }}
                  className={`h-24 rounded-2xl p-2.5 text-left flex items-center gap-2.5 transition-all relative cursor-pointer ${
                    isSelected
                      ? "champions-active-lime scale-[1.02]"
                      : "champions-card-white text-slate-800 hover:brightness-105"
                  }`}
                >
                  {isSelected && (
                    <ChevronDown className="w-4 h-4 text-amber-500 fill-amber-400 absolute -top-2.5 left-1/2 -translate-x-1/2 drop-shadow" />
                  )}
                  {isMega && (
                    <span
                      title="Mega Evolution"
                      className="absolute top-1.5 left-1.5 w-4 h-4 rounded-full bg-emerald-500 text-white text-[9px] font-black flex items-center justify-center shadow"
                    >
                      M
                    </span>
                  )}
                  <div className="w-12 h-12 shrink-0 flex items-center justify-center">
                    <PokemonSprite
                      species={member.species}
                      shiny={member.shiny}
                      size={48}
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="text-xs font-extrabold truncate">
                      {member.species}
                    </div>
                    <div
                      className={`text-[10px] truncate font-medium ${
                        isSelected ? "text-lime-950/80" : "text-slate-500"
                      }`}
                    >
                      {member.item || "No Item"}
                    </div>
                    <div className="flex items-center gap-1 flex-wrap">
                      {info?.types.map((t) => (
                        <TypeBadge key={t} type={t} size="xs" />
                      ))}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Champions L/R Style Navigation Pill Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-950/90 p-1.5 shadow-lg border border-white/20">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shrink-0 transition-all cursor-pointer ${
                    active
                      ? "bg-[#d9f92b] text-[#1a2e05] shadow"
                      : "text-indigo-200 hover:text-white hover:bg-white/10"
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Panel */}
        <section>
          {activeTab === "editor" && (
            selectedMember ? (
              <SetEditor
                member={selectedMember}
                format={format}
                onChange={(updated) => handleUpdateMember(selectedIndex, updated)}
                onRemove={() => handleRemoveMember(selectedIndex)}
              />
            ) : (
              <div className="champions-panel rounded-2xl p-10 text-center space-y-3 text-white">
                <p className="text-sm text-indigo-100">
                  Your team is empty. Add a Pokémon or import a Showdown Pokepaste to get started.
                </p>
                <button
                  type="button"
                  onClick={handleOpenAddModal}
                  className="px-4 py-2 rounded-full champions-active-lime text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add First Pokémon
                </button>
              </div>
            )
          )}

          {activeTab === "meta" && (
            <ChampionsMetaPanel
              format={format}
              teamCount={members.length}
              onAddPreset={handleAddPreset}
            />
          )}
          {activeTab === "threats" && (
            <ThreatChecklistPanel
              members={members}
              format={format}
              customThreats={threats}
              onAddCustomThreat={handleOpenAddThreatModal}
              onRemoveCustomThreat={handleRemoveThreat}
              onCalcThreat={handleCalcThreat}
            />
          )}
          {activeTab === "analysis" && <TeamAnalysisPanel members={members} />}
          {activeTab === "speed" && (
            <SpeedTiersPanel members={members} format={format} threats={threats} />
          )}
          {activeTab === "calc" && (
            <DamageCalcPanel
              members={members}
              format={format}
              threats={threats}
              initialDefenderKey={calcThreatKey}
            />
          )}
          {activeTab === "assistant" && (
            <SmartAssistantPanel
              members={members}
              format={format}
              threats={threats}
              onAddPreset={handleAddPreset}
            />
          )}
        </section>
      </main>

      <ShowdownModal
        open={showdownOpen}
        onClose={() => setShowdownOpen(false)}
        members={members}
        format={format}
        onImportTeam={(imported) => {
          setMembers(imported);
          setSelectedIndex(0);
          setActiveTab("editor");
        }}
      />

      <AddPokemonModal
        key={addModalMode ?? "closed"}
        open={addModalMode !== null}
        onClose={() => setAddModalMode(null)}
        format={format}
        onAddMember={handleAddMember}
        title={
          addModalMode === "threat"
            ? "Add Priority Meta Threat (Max 2)"
            : "Add Pokémon to Team"
        }
        preferPresets={addModalMode === "threat"}
      />
    </div>
  );
}
