import {createContext, useContext} from 'react';
import {useCurrentFrame} from 'remotion';
import {WARP} from '../data/voice';

/**
 * Recalage du montage sur la voix off.
 * Toute l'animation est écrite en « images d'histoire » (data/timing.ts, 0–3150).
 * Le film réel est plus long : la courbe WARP ralentit seulement les moments calmes
 * (arrêt dans la rue, vitrine, assise, révélation, vote). La marche garde sa vitesse.
 */
const lerp = (x: number, xs: number[], ys: number[]) => {
	if (x <= xs[0]) return ys[0] + (x - xs[0]);
	for (let i = 1; i < xs.length; i++) {
		if (x <= xs[i]) return ys[i - 1] + ((x - xs[i - 1]) * (ys[i] - ys[i - 1])) / (xs[i] - xs[i - 1]);
	}
	return ys[ys.length - 1] + (x - xs[xs.length - 1]);
};
const STORY = WARP.map((k) => k[0]);
const REAL = WARP.map((k) => k[1]);

/** Image réelle (entière) correspondant à une image d'histoire. */
export const realAt = (story: number) => Math.round(lerp(story, STORY, REAL));
/** Image d'histoire (fractionnaire) correspondant à une image réelle. */
export const storyAt = (real: number) => lerp(real, REAL, STORY);
/** Plage réelle d'un intervalle d'histoire, pour placer une <Sequence>. */
export const realRange = (from: number, dur: number) => {
	const a = realAt(from);
	return {from: a, durationInFrames: realAt(from + dur) - a};
};

/** Image réelle absolue du film (la pluie et le grain gardent leur vitesse réelle). */
export const RealFrameContext = createContext<number | null>(null);
export const useRealFrame = () => useContext(RealFrameContext);

/** Image d'histoire d'une scène placée avec realRange(sceneFrom, …). */
export const useStoryFrame = (sceneFrom: number) => storyAt(useCurrentFrame() + realAt(sceneFrom));
