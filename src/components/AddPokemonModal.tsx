"use client";

import React, { useMemo, useState } from "react";
import { Search, Sparkles, X } from "lucide-react";
import type { FormatMode, TeamMember } from "@/types/pokemon";
import {
  ALL_TYPES,
  createDefaultMember,
  getAllSpecies,
  isRegMdLegal,
} from "@/lib/pokemon-data";
import { META_PRESETS } from "@/lib/meta-assistant";
import { PokemonSprite } from "@/components/PokemonSprite";
import { TypeBadge } from "@/components/TypeBadge";

interface AddPokemonModalProps {
  open: boolean;
  onClose: () => void;
  format: FormatMode;
  onAddMember: (member: TeamMember) => void;
  title?: string;
  preferPresets?: boolean;
}

type ModalFilter = "all" | "reg-md" | "megas";

export function AddPokemonModal({
  open,
  onClose,
  format,
  onAddMember,
  title = "Add Pokémon to Team",
  preferPresets = false,
}: AddPokemonModalProps) {
  const [query, setQuery] = useState("");
  const [filterTab, setFilterTab] = useState<ModalFilter>(
    preferPresets ? "reg-md" : "all"
  );
  const [selectedType, setSelectedType] = useState<string>("");

  const allSpecies = useMemo(() => getAllSpecies(format), [format]);

  const regMdSpeciesSet = useMemo(() => {
    const set = new Set<string>();
    for (const p of META_PRESETS) {
      if (isRegMdLegal(p.species)) {
        set.add(p.species.toLowerCase());
      }
    }
    return set;
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allSpecies
      .filter((s) => {
        if (filterTab === "megas" && !s.name.includes("-Mega")) return false;
        if (filterTab === "reg-md" && !regMdSpeciesSet.has(s.name.toLowerCase())) {
          return false;
        }
        if (selectedType && !s.types.includes(selectedType)) return false;
        if (q) {
          return (
            s.name.toLowerCase().includes(q) ||
            s.types.some((t) => t.toLowerCase().includes(q))
          );
        }
        return true;
      })
      .slice(0, 80);
  }, [allSpecies, query, filterTab, selectedType, regMdSpeciesSet]);

  if (!open) return null;

  const handleSelectSpecies = (speciesName: string) => {
    const preset = META_PRESETS.find(
      (p) => p.species.toLowerCase() === speciesName.toLowerCase()
    );
    if (filterTab === "reg-md" && preset) {
      const base = createDefaultMember(speciesName, format);
      onAddMember({
        ...preset.set,
        id: base.id,
        level: format === "singles" ? 100 : 50,
      });
    } else {
      onAddMember(createDefaultMember(speciesName, format));
    }
    setQuery("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-3xl max-h-[85vh] flex flex-col rounded-2xl bg-[#0F131D] border border-slate-700/80 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-white">{title}</h2>
            <p className="text-xs text-slate-400">
              Search any Pokémon or Mega Evolution, or pick a ready-to-play Regulation M-D set
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1.5 rounded-lg hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Filters */}
        <div className="p-4 border-b border-slate-800/80 space-y-3 bg-slate-900/40">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex-1 min-w-[220px] flex items-center gap-2 rounded-xl bg-slate-950 border border-slate-700/80 focus-within:border-indigo-500 px-3 py-2">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                autoFocus
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search Pokémon (e.g. Latios-Mega, Heatran, Regieleki, Incineroar)..."
                className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 outline-none"
              />
            </div>

            <div className="flex rounded-xl bg-slate-950 border border-slate-800 p-1">
              <button
                type="button"
                onClick={() => setFilterTab("all")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  filterTab === "all"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                All Pokémon
              </button>
              <button
                type="button"
                onClick={() => setFilterTab("reg-md")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors ${
                  filterTab === "reg-md"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                <Sparkles className="w-3 h-3" />
                Reg M-D Sets
              </button>
              <button
                type="button"
                onClick={() => setFilterTab("megas")}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors ${
                  filterTab === "megas"
                    ? "bg-indigo-600 text-white"
                    : "text-slate-400 hover:text-slate-200"
                }`}
              >
                Megas
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setSelectedType("")}
              className={`px-2 py-0.5 rounded text-[11px] font-semibold border shrink-0 transition-colors ${
                selectedType === ""
                  ? "bg-indigo-600 border-indigo-500 text-white"
                  : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
              }`}
            >
              All Types
            </button>
            {ALL_TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setSelectedType(selectedType === t ? "" : t)}
                className={`px-2 py-0.5 rounded text-[11px] font-semibold border shrink-0 transition-colors ${
                  selectedType === t
                    ? "bg-indigo-600 border-indigo-500 text-white"
                    : "bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {/* Results Grid */}
        <div className="flex-1 overflow-y-auto p-4">
          {filtered.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-500">
              No Pokémon matched your search.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
              {filtered.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleSelectSpecies(s.name)}
                  className="rounded-xl bg-slate-900/70 hover:bg-indigo-600/15 border border-slate-800 hover:border-indigo-500/60 p-2.5 flex items-center gap-3 text-left transition-all"
                >
                  <div className="w-12 h-12 rounded-lg bg-slate-950 border border-slate-800/80 flex items-center justify-center shrink-0">
                    <PokemonSprite species={s.name} size={44} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-white truncate">
                      {s.name}
                    </div>
                    <div className="flex items-center gap-1 mt-1">
                      {s.types.map((t) => (
                        <TypeBadge key={t} type={t} size="xs" />
                      ))}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-1 font-mono">
                      BST {s.bst} · Spe {s.baseStats.spe}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
