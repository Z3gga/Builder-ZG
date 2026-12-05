"use client";

import React, { useState } from "react";
import { Check, Copy, Download, Upload, X } from "lucide-react";
import type { FormatMode, TeamMember } from "@/types/pokemon";
import { exportTeamToShowdown, importTeamFromShowdown } from "@/lib/showdown-io";

interface ShowdownModalProps {
  open: boolean;
  onClose: () => void;
  members: TeamMember[];
  format: FormatMode;
  onImportTeam: (imported: TeamMember[]) => void;
}

const SAMPLE_VGC_PASTE = `Flutter Mane @ Booster Energy
Ability: Protosynthesis
Level: 50
Tera Type: Fairy
EVs: 100 HP / 132 Def / 124 SpA / 4 SpD / 148 Spe
Timid Nature
IVs: 0 Atk
- Moonblast
- Shadow Ball
- Icy Wind
- Protect

Incineroar @ Safety Goggles
Ability: Intimidate
Level: 50
Tera Type: Ghost
EVs: 252 HP / 4 Atk / 100 Def / 148 SpD / 4 Spe
Careful Nature
- Fake Out
- Flare Blitz
- Knock Off
- Parting Shot

Rillaboom @ Assault Vest
Ability: Grassy Surge
Level: 50
Tera Type: Fire
EVs: 252 HP / 116 Atk / 4 Def / 76 SpD / 60 Spe
Adamant Nature
- Fake Out
- Grassy Glide
- Wood Hammer
- U-turn

Urshifu-Rapid-Strike @ Choice Scarf
Ability: Unseen Fist
Level: 50
Tera Type: Water
EVs: 4 HP / 252 Atk / 252 Spe
Adamant Nature
- Surging Strikes
- Close Combat
- Aqua Jet
- U-turn`;

export function ShowdownModal({
  open,
  onClose,
  members,
  format,
  onImportTeam,
}: ShowdownModalProps) {
  const [tab, setTab] = useState<"export" | "import">("export");
  const [pasteInput, setPasteInput] = useState("");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  if (!open) return null;

  const exportedText = exportTeamToShowdown(members);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(exportedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleImport = () => {
    setError("");
    const parsed = importTeamFromShowdown(pasteInput, format);
    if (parsed.length === 0) {
      setError("Could not parse any valid Pokémon sets. Check Showdown format.");
      return;
    }
    onImportTeam(parsed);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-[#0F131D] border border-slate-700/80 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab("export")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                tab === "export"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-900 text-slate-400 hover:text-slate-200"
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              Export Pokepaste
            </button>
            <button
              type="button"
              onClick={() => setTab("import")}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                tab === "import"
                  ? "bg-indigo-600 text-white"
                  : "bg-slate-900 text-slate-400 hover:text-slate-200"
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              Import Pokepaste
            </button>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {tab === "export" ? (
            <>
              <p className="text-xs text-slate-400">
                Copy this Pokémon Showdown / Pokepaste text to share or import into Pokémon Showdown.
              </p>
              <textarea
                readOnly
                value={exportedText || "Your team is currently empty."}
                rows={13}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3 font-mono text-xs text-slate-200 outline-none resize-none"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleCopy}
                  disabled={!exportedText}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-xs font-semibold text-white flex items-center gap-2 transition-colors"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  {copied ? "Copied!" : "Copy to Clipboard"}
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-slate-400">
                  Paste any Pokémon Showdown team export below (up to 6 Pokémon).
                </p>
                <button
                  type="button"
                  onClick={() => setPasteInput(SAMPLE_VGC_PASTE)}
                  className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
                >
                  Load Sample VGC Core
                </button>
              </div>
              <textarea
                value={pasteInput}
                onChange={(e) => setPasteInput(e.target.value)}
                placeholder="Paste Showdown set(s) here..."
                rows={13}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 focus:border-indigo-500 p-3 font-mono text-xs text-slate-200 outline-none resize-none"
              />
              {error && <p className="text-xs text-rose-400">{error}</p>}
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleImport}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-xs font-semibold text-white flex items-center gap-2"
                >
                  <Upload className="w-4 h-4" />
                  Import Team
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
