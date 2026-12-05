"use client";

import React, { useState } from "react";
import {
  getBaseFallbackSpriteUrl,
  getFallbackSpriteUrl,
  getSpriteUrl,
} from "@/lib/pokemon-data";

interface PokemonSpriteProps {
  species: string;
  shiny?: boolean;
  size?: number;
  className?: string;
}

export function PokemonSprite({
  species,
  shiny = false,
  size = 64,
  className = "",
}: PokemonSpriteProps) {
  const [fallbackStep, setFallbackStep] = useState<0 | 1 | 2>(0);
  const [prevKey, setPrevKey] = useState(`${species}-${shiny}`);

  const currentKey = `${species}-${shiny}`;
  if (currentKey !== prevKey) {
    setPrevKey(currentKey);
    setFallbackStep(0);
  }

  const src =
    fallbackStep === 0
      ? getSpriteUrl(species, shiny)
      : fallbackStep === 1
        ? getFallbackSpriteUrl(species, shiny)
        : getBaseFallbackSpriteUrl(species, shiny);

  return (
    <img
      src={src}
      alt={species}
      width={size}
      height={size}
      referrerPolicy="no-referrer"
      onError={() => {
        if (fallbackStep < 2) setFallbackStep((s) => (s + 1) as 0 | 1 | 2);
      }}
      className={`object-contain select-none pointer-events-none ${className}`}
      style={{ width: size, height: size }}
    />
  );
}
