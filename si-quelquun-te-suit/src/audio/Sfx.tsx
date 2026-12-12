import { Audio } from "@remotion/media";
import React from "react";
import { staticFile } from "remotion";

export type SfxName =
  | "pluie"
  | "pas-1"
  | "pas-2"
  | "pas-lourd"
  | "clochette"
  | "tasse"
  | "froissement"
  | "pulsation"
  | "nappe";

/** Fichiers WAV locaux générés par scripts/generate-sfx.mjs (public/sfx). */
export const sfx = (name: SfxName) => staticFile(`sfx/${name}.wav`);

/** Série de pas synchronisés sur les appuis calculés par le système de marche. */
export const Footsteps: React.FC<{
  frames: number[];
  heavy?: boolean;
  volume?: number;
  offset?: number;
}> = ({ frames, heavy, volume = 0.8, offset = 0 }) => (
  <>
    {frames
      // un pas dure 0,35 s : on écarte ceux qui se chevaucheraient (pistes Studio sans chevauchement)
      .filter((f, i, arr) => i === 0 || f - arr[i - 1] >= 11)
      .map((f, i) => (
        <Audio
          key={i}
          name={heavy ? "Pas lourd" : "Pas"}
          src={sfx(heavy ? "pas-lourd" : i % 2 ? "pas-2" : "pas-1")}
          from={f + offset}
          durationInFrames={10}
          volume={volume}
        />
      ))}
  </>
);
