import {HEROINE_LEGS} from '../characters/Heroine';
import {STRANGER_LEGS} from '../characters/Stranger';
import {distanceAt, footfallFrames, snapStop, speedAt} from '../lib/walk';

/** Profils de marche en images globales : [image, vitesse en unités locales / image]. */
export type Keys = [number, number][];

export const WALK = {
	s01: {x0: 2420, scale: 1.25, keys: [[0, 6.2], [120, 6.2]] as Keys},
	s02: {x0: -700, scale: 1.25, keys: snapStop([[120, 6.2], [300, 6.2], [378, 0]], HEROINE_LEGS.step)},
	s04: {x0: 2095, scale: 1.25, keys: snapStop([[720, 5], [760, 5], [802, 0]], HEROINE_LEGS.step)},
	s05: {x0: 2470, scale: 1.25, keys: snapStop([[1150, 0], [1170, 6.2], [1330, 6.2], [1370, 0]], HEROINE_LEGS.step)},
	s06: {x0: 150, scale: 1.05, keys: snapStop([[1450, 0], [1462, 5.2], [1500, 5.2], [1530, 0]], HEROINE_LEGS.step)},
	// l'inconnu (rue, règle 2) : il suit à distance puis s'arrête
	s05Stranger: {x0: 1750, scale: 1.25, keys: snapStop([[1140, 5.2], [1330, 5.2], [1372, 0]], STRANGER_LEGS.step)},
};

export const walker = (g: number, w: {x0: number; scale: number; keys: Keys}) => {
	const d = distanceAt(g, w.keys);
	const v = speedAt(g, w.keys);
	return {d, v, x: w.x0 + d * w.scale};
};

export const steps = (w: {keys: Keys}, from: number, to: number, legStep = HEROINE_LEGS.step) => footfallFrames(w.keys, legStep, from, to);
