import { Audio } from "@remotion/media";
import React from "react";
import { getStaticFiles, interpolate, Sequence, staticFile } from "remotion";
import { STRANGER_LEGS } from "../characters/Stranger";
import { steps, WALK } from "../data/walks";
import { Footsteps, sfx } from "./Sfx";

const C = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Bruitages originaux (WAV locaux) placés sur la timeline : présents dans l'export. */
export const SoundTrack: React.FC<{ narrationFile: string }> = ({
  narrationFile,
}) => {
  const herSteps = [
    ...steps(WALK.s01, 0, 120),
    ...steps(WALK.s02, 120, 380),
    ...steps(WALK.s04, 720, 805),
    ...steps(WALK.s05, 1150, 1372),
  ];
  const cafeSteps = steps(WALK.s06, 1450, 1532);
  const followerEcho = steps(WALK.s02, 120, 372).map((f) => f + 7);
  const strangerSteps = steps(WALK.s05Stranger, 1140, 1374, STRANGER_LEGS.step);
  // la voix off n'est intégrée que si le fichier existe réellement dans public/
  const hasNarration =
    narrationFile !== "" &&
    getStaticFiles().some((f) => f.name === narrationFile);
  return (
    <>
      <Sequence name="Ambiance" layout="none">
        <Audio
          name="Pluie"
          src={sfx("pluie")}
          loop
          volume={(f) =>
            interpolate(
              f,
              [0, 1430, 1450, 2240, 2260],
              [0.5, 0.5, 0.16, 0.16, 0.1],
              C,
            )
          }
        />
      </Sequence>
      <Sequence name="Tension" layout="none">
        <Audio
          name="Nappe sombre"
          src={sfx("nappe")}
          loop
          volume={(f) =>
            interpolate(
              f,
              [0, 480, 720, 1440, 1830, 2040, 2250, 2600, 3150],
              [0.08, 0.18, 0.25, 0.2, 0.12, 0.08, 0.32, 0.45, 0.4],
              C,
            )
          }
        />
      </Sequence>
      <Sequence name="Pas héroïne" layout="none">
        <Footsteps frames={herSteps} volume={0.7} />
        <Footsteps frames={cafeSteps} volume={0.45} />
      </Sequence>
      <Sequence name="Pas inconnu" layout="none">
        <Footsteps frames={followerEcho} heavy volume={0.32} />
        <Footsteps frames={[415, 433]} heavy volume={0.8} />
        <Footsteps frames={strangerSteps} heavy volume={0.25} />
      </Sequence>
      <Sequence name="Bruitages" layout="none">
        <Audio
          name="Clochette (porte)"
          src={sfx("clochette")}
          from={1442}
          volume={0.6}
        />
        <Audio
          name="Froissement (assise)"
          src={sfx("froissement")}
          from={1624}
          volume={0.55}
        />
        <Audio
          name="Tasse posée"
          src={sfx("tasse")}
          from={2094}
          volume={0.85}
        />
        <Audio
          name="Froissement (silhouette)"
          src={sfx("froissement")}
          from={2300}
          volume={0.5}
        />
        <Audio
          name="Froissement (main)"
          src={sfx("froissement")}
          from={2410}
          volume={0.7}
        />
      </Sequence>
      <Sequence name="Pulsations" layout="none">
        {[
          1068, 1118, 2290, 2340, 2390, 2440, 2490, 2645, 2695, 2745, 2805,
          2855, 2945, 2995, 3045, 3095,
        ].map((f, i) => (
          <Audio
            key={i}
            name="Pulsation"
            src={sfx("pulsation")}
            from={f}
            volume={0.9}
          />
        ))}
      </Sequence>
      {hasNarration && (
        <Sequence name="Voix off" layout="none">
          <Audio
            name="Voix off FR"
            src={staticFile(narrationFile)}
            volume={1}
          />
        </Sequence>
      )}
    </>
  );
};
