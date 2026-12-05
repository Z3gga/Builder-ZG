"use client";

import React from "react";
import { TYPE_COLORS } from "@/lib/pokemon-data";

interface TypeBadgeProps {
  type: string;
  size?: "xs" | "sm" | "md";
  isTera?: boolean;
}

export function TypeBadge({ type, size = "sm", isTera = false }: TypeBadgeProps) {
  const palette = TYPE_COLORS[type] ?? {
    bg: "#64748B",
    text: "#FFFFFF",
    border: "#475569",
  };

  const sizeClass =
    size === "xs"
      ? "px-1.5 py-0.5 text-[10px]"
      : size === "md"
        ? "px-2.5 py-1 text-xs"
        : "px-2 py-0.5 text-[11px]";

  return (
    <span
      className={`inline-flex items-center gap-1 rounded font-semibold uppercase tracking-wider shadow-sm border ${sizeClass}`}
      style={{
        backgroundColor: palette.bg,
        color: palette.text,
        borderColor: palette.border,
      }}
    >
      {isTera && <span className="text-[10px]">◆</span>}
      {type}
    </span>
  );
}
