import {Easing, interpolate} from 'remotion';

export type Pt = {x: number; y: number};

const CLAMP = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** interpolate() bornée, avec easing doux par défaut. */
export const lerpK = (
	frame: number,
	input: number[],
	output: number[],
	easing: (t: number) => number = Easing.inOut(Easing.cubic),
) => interpolate(frame, input, output, {...CLAMP, easing});

export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const deg = (r: number) => (r * 180) / Math.PI;
export const rad = (d: number) => (d * Math.PI) / 180;

/** Générateur pseudo-aléatoire à graine fixe (mulberry32). */
export const seeded = (seed: number) => {
	let s = seed | 0;
	return () => {
		s = (s + 0x6d2b79f5) | 0;
		let t = Math.imul(s ^ (s >>> 15), 1 | s);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
};

/**
 * Cinématique inverse à deux segments (hanche → genou → pied).
 * Le genou plie vers l'avant (+x en coordonnées locales).
 */
export const ik2 = (hip: Pt, foot: Pt, a: number, b: number, bendSign = 1): Pt => {
	const dx = foot.x - hip.x;
	const dy = foot.y - hip.y;
	const d = clamp(Math.hypot(dx, dy), Math.abs(a - b) + 0.01, a + b - 0.01);
	const base = Math.atan2(dy, dx);
	const alpha = Math.acos(clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1));
	const ang = base - bendSign * alpha;
	return {x: hip.x + a * Math.cos(ang), y: hip.y + a * Math.sin(ang)};
};

/** Petit bruit lisse déterministe (somme de sinus) pour respiration, vêtements, flammes. */
export const wobble = (t: number, seed = 0) =>
	Math.sin(t * 1.3 + seed) * 0.5 + Math.sin(t * 2.7 + seed * 1.7) * 0.3 + Math.sin(t * 0.7 + seed * 3.1) * 0.2;
