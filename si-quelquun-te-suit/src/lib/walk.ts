import {clamp, ik2, mix, Pt} from './math';

/**
 * Système de marche « pieds plantés ».
 * La distance parcourue d (unités locales) pilote tout : position de la hanche,
 * pied d'appui fixe au sol, pied de balancement. Un pied d'appui ne bouge jamais
 * en coordonnées locales tant qu'il est en appui : aucun glissement.
 *
 * Phase p = d / S. Sur l'intervalle [k, k+1], le pied (k mod 2) est en appui,
 * planté à x = k·S + S/2. L'autre pied passe de (k−1)·S + S/2 à (k+1)·S + S/2.
 */
export type LegSpec = {thigh: number; shin: number; step: number; hipH: number};

export type LegsPose = {
	hip: Pt;
	feet: [FootPose, FootPose]; // [pied arrière-plan (gauche), pied premier plan (droit)]
	phase: number;
	bob: number;
};
export type FootPose = {foot: Pt; knee: Pt; toeLift: number; planted: boolean};

export const walkLegs = (
	d: number,
	spec: LegSpec,
	/** 0 = marche, 1 = pieds rassemblés, au repos */
	settle = 0,
	/** décalage vertical de la hanche (assise, accroupie) */
	hipDrop = 0,
	/** position des pieds imposée (assise) */
	seatedFeet?: [Pt, Pt],
): LegsPose => {
	const {step: S, thigh, shin, hipH} = spec;
	const p = d / S;
	const k = Math.floor(p);
	const f = p - k;
	const bob = Math.sin(Math.PI * f) * 5 * (1 - settle);
	const hip: Pt = {x: d, y: -(hipH - 4 + bob) + hipDrop};

	const stanceIdx = ((k % 2) + 2) % 2;
	const stanceX = k * S + S / 2;
	const swingFrom = (k - 1) * S + S / 2;
	const swingTo = (k + 1) * S + S / 2;
	const swingT = f;
	const ease = swingT * swingT * (3 - 2 * swingT);
	const swingX = mix(swingFrom, swingTo, ease);
	const lift = Math.sin(Math.PI * swingT) * 22;

	// pieds rassemblés : chacun glisse doucement sous la hanche (petit pas de réajustement)
	const restA = d - 9;
	const restB = d + 11;
	const settleLift = Math.sin(Math.PI * clamp(settle * 1.2, 0, 1)) * 8 * (settle < 1 ? 1 : 0);

	const feetX: [number, number] = [0, 0];
	const feetLift: [number, number] = [0, 0];
	feetX[stanceIdx] = mix(stanceX, stanceIdx === 0 ? restA : restB, settle);
	feetX[1 - stanceIdx] = mix(swingX, stanceIdx === 0 ? restB : restA, settle);
	feetLift[stanceIdx] = 0;
	feetLift[1 - stanceIdx] = mix(lift, settleLift, settle);

	const feet = [0, 1].map((i) => {
		const foot: Pt = seatedFeet ? seatedFeet[i] : {x: feetX[i], y: -feetLift[i]};
		const knee = ik2(hip, foot, thigh, shin, 1);
		return {
			foot,
			knee,
			toeLift: seatedFeet ? 0 : i === stanceIdx ? 0 : Math.sin(Math.PI * swingT) * 0.35 * (1 - settle),
			planted: seatedFeet ? true : i === stanceIdx || feetLift[i] < 0.5,
		};
	}) as [FootPose, FootPose];

	return {hip, feet, phase: p, bob};
};

/**
 * Distance parcourue à une image donnée pour un profil de vitesse en segments.
 * keys : [image, vitesse (unités/image)] ; la vitesse est interpolée linéairement
 * et intégrée, donc un ralenti produit des pas réellement plus lents.
 */
export const distanceAt = (frame: number, keys: [number, number][]) => {
	let d = 0;
	for (let i = 0; i < keys.length - 1; i++) {
		const [f0, v0] = keys[i];
		const [f1, v1] = keys[i + 1];
		if (frame <= f0) break;
		const fe = Math.min(frame, f1);
		const t = (fe - f0) / (f1 - f0);
		const vEnd = v0 + (v1 - v0) * t;
		d += ((v0 + vEnd) / 2) * (fe - f0);
	}
	const last = keys[keys.length - 1];
	if (frame > last[0]) d += last[1] * (frame - last[0]);
	return d;
};

export const speedAt = (frame: number, keys: [number, number][]) => {
	if (frame <= keys[0][0]) return keys[0][1];
	for (let i = 0; i < keys.length - 1; i++) {
		const [f0, v0] = keys[i];
		const [f1, v1] = keys[i + 1];
		if (frame <= f1) return v0 + ((v1 - v0) * (frame - f0)) / (f1 - f0);
	}
	return keys[keys.length - 1][1];
};

/** Images où un pied se pose (passage de la phase par un entier) → bruitages de pas. */
export const footfallFrames = (keys: [number, number][], step: number, from: number, to: number) => {
	const out: number[] = [];
	let prev = Math.floor(distanceAt(from, keys) / step);
	for (let f = from + 1; f <= to; f++) {
		const k = Math.floor(distanceAt(f, keys) / step);
		if (k !== prev) out.push(f);
		prev = k;
	}
	return out;
};

/**
 * Ajuste un profil pour que l'arrêt tombe sur une phase entière (double appui),
 * afin que les deux pieds soient au sol au moment de l'arrêt.
 */
export const snapStop = (keys: [number, number][], step: number): [number, number][] => {
	const end = keys[keys.length - 1][0];
	const d = distanceAt(end, keys);
	const target = Math.round(d / step) * step;
	const ratio = target / d;
	return keys.map(([f, v]) => [f, v * ratio]);
};
