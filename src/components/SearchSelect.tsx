"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";

export interface SearchOption {
  value: string;
  label: string;
  sublabel?: string;
}

interface SearchSelectProps {
  value: string;
  onChange: (val: string) => void;
  options: SearchOption[];
  placeholder?: string;
  allowClear?: boolean;
  className?: string;
}

export function SearchSelect({
  value,
  onChange,
  options,
  placeholder = "Search...",
  allowClear = false,
  className = "",
}: SearchSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options.slice(0, 60);
    const startsWith: SearchOption[] = [];
    const contains: SearchOption[] = [];
    for (const opt of options) {
      const l = opt.label.toLowerCase();
      if (l.startsWith(q)) startsWith.push(opt);
      else if (l.includes(q) || opt.sublabel?.toLowerCase().includes(q)) contains.push(opt);
      if (startsWith.length + contains.length >= 60) break;
    }
    return [...startsWith, ...contains];
  }, [options, query]);

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <div
        onClick={() => setOpen(true)}
        className="flex items-center justify-between gap-2 w-full rounded-lg bg-slate-900/90 border border-slate-700/70 hover:border-indigo-500/60 px-3 py-2 text-sm text-slate-100 cursor-pointer transition-colors"
      >
        {open ? (
          <div className="flex items-center gap-2 w-full">
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <input
              autoFocus
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={placeholder}
              className="w-full bg-transparent outline-none text-sm text-slate-100 placeholder:text-slate-500"
              onKeyDown={(e) => {
                if (e.key === "Escape") setOpen(false);
                if (e.key === "Enter" && filtered.length > 0) {
                  onChange(filtered[0].value);
                  setOpen(false);
                  setQuery("");
                }
              }}
            />
          </div>
        ) : (
          <span className={`truncate ${value ? "text-slate-100" : "text-slate-500"}`}>
            {value || placeholder}
          </span>
        )}
        {allowClear && value && !open && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onChange("");
            }}
            className="text-slate-500 hover:text-slate-200 p-0.5"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {open && (
        <div className="absolute z-50 mt-1.5 w-full max-h-64 overflow-y-auto rounded-lg bg-[#111622] border border-slate-700/90 shadow-2xl shadow-black/70 py-1">
          {filtered.length === 0 ? (
            <div className="px-3 py-2 text-xs text-slate-500">No matches found</div>
          ) : (
            filtered.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => {
                  onChange(opt.value);
                  setOpen(false);
                  setQuery("");
                }}
                className={`w-full text-left px-3 py-1.5 text-sm flex items-center justify-between gap-2 hover:bg-indigo-600/20 transition-colors ${
                  opt.value === value ? "bg-indigo-600/25 text-indigo-300" : "text-slate-200"
                }`}
              >
                <span className="truncate font-medium">{opt.label}</span>
                {opt.sublabel && (
                  <span className="text-[11px] text-slate-400 shrink-0">{opt.sublabel}</span>
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
