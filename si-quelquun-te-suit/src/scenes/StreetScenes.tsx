import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useStoryFrame} from '../lib/warp';
import {heroinePose} from '../characters/Heroine';
import {Placed} from '../characters/Placed';
import {StrangerBody, strangerPose} from '../characters/Stranger';
import {shadowFromLamp} from '../effects/CastShadow';
import {SCENES} from '../data/timing';
import {walker, WALK} from '../data/walks';
import {lerpK, mix} from '../lib/math';
import {STREET} from '../sets/Street';
import {StreetShot} from './StreetShot';

const pick = <T,>(g: number, cuts: [number, T][]): T => {
	let v = cuts[0][1];
	for (const [f, val] of cuts) if (g >= f) v = val;
	return v;
};

/** S01 — 0–4 s : chaussures et deux ombres, puis visage inquiet. */
export const S01Ouverture: React.FC = () => {
	const g = useStoryFrame(SCENES.s01Ouverture.from);
	const w = walker(g, WALK.s01);
	const kx = shadowFromLamp(w.x, STREET.lampX, 260, 1.4);
	const pose = heroinePose({
		frame: g,
		d: w.d,
		settle: 0,
		walkAmp: 1,
		brows: 0.85,
		look: {x: lerpK(g, [70, 85, 100, 112], [0.4, -0.9, -0.9, 0.3]), y: 0.1},
		eyeOpen: 1.1,
		smile: -0.6,
	});
	const shoes = g < 60;
	const headY = STREET.feetY - 1.25 * 380;
	const cam = shoes
		? {x: w.x + 60, y: STREET.feetY + 60, zoom: lerpK(g, [0, 60], [3.4, 3.0])}
		: {x: w.x + 40, y: headY + 20, zoom: lerpK(g, [60, 120], [2.5, 2.8])};
	return (
		<AbsoluteFill>
			<StreetShot
				frame={g}
				cam={cam}
				shopLight={0.2}
				cafeLight={0.2}
				heroine={{x: WALK.s01.x0, scale: 1.25, facing: 1, pose, shadow: {kx, sy: 0.3}}}
				foreign={{x: WALK.s01.x0 - 40, d: w.d, settle: 0, walkAmp: 1, frame: g, scale: 1.25, facing: 1, kx: kx * 0.3 + 0.15, sy: 0.6, dy: 6, visible: 1}}
			/>
		</AbsoluteFill>
	);
};

/** S02 — 4–16 s : elle marche, ralentit, s'arrête ; deux pas résonnent encore. */
export const S02Rue: React.FC = () => {
	const g = useStoryFrame(SCENES.s02Rue.from);
	const w = walker(g, WALK.s02);
	const settle = lerpK(g, [378, 394], [0, 1]);
	const flinch = Math.max(lerpK(g, [415, 419, 430], [0, 1, 0]), lerpK(g, [433, 437, 448], [0, 1, 0]));
	const pose = heroinePose({
		frame: g,
		d: w.d,
		settle,
		walkAmp: w.v / 6.2,
		brows: lerpK(g, [250, 380, 415], [0.35, 0.75, 1]),
		look: {
			x: lerpK(g, [262, 272, 296, 306, 384, 396], [0.4, -0.9, -0.9, 0.4, 0.4, -0.95]),
			y: lerpK(g, [384, 396], [0, 0.1]),
		},
		eyeOpen: 1 + lerpK(g, [380, 400], [0, 0.2]) + flinch * 0.15,
		mouthOpen: flinch * 0.3,
		lean: -flinch * 3,
		smile: -0.5,
	});
	const cam = {
		x: mix(w.x + 180, w.x + 60, lerpK(g, [372, 440], [0, 1])),
		y: lerpK(g, [372, 440], [1340, 1180]),
		zoom: lerpK(g, [120, 200, 372, 450], [0.9, 1.0, 1.0, 1.55]),
	};
	return (
		<AbsoluteFill>
			<StreetShot
				frame={g}
				cam={cam}
				heroine={{x: WALK.s02.x0, scale: 1.25, facing: 1, pose, shadow: {kx: 0.35, sy: 0.32}}}
				foreign={{x: WALK.s02.x0 - 40, d: w.d, settle, walkAmp: w.v / 6.2, frame: g, scale: 1.25, facing: 1, kx: 0.95, sy: 0.5, dy: 6, visible: 1}}
			/>
		</AbsoluteFill>
	);
};

/** S03 — 16–24 s : dans une vitrine, le reflet de l'homme en manteau gris la fixe. */
export const S03Vitrine: React.FC = () => {
	const g = useStoryFrame(SCENES.s03Vitrine.from);
	const pose = heroinePose({
		frame: g,
		d: 0,
		settle: 1,
		headTurn: lerpK(g, [490, 530], [0.55, 0.25]),
		look: {x: lerpK(g, [500, 540, 640, 660], [0.3, -1, -1, -1]), y: lerpK(g, [500, 540], [0, -0.4])},
		brows: lerpK(g, [560, 650], [0.6, 1]),
		eyeOpen: lerpK(g, [600, 650], [1, 1.3]),
		mouthOpen: lerpK(g, [650, 660, 700], [0, 0.4, 0.25]),
		smile: -0.6,
		armFront: {a: lerpK(g, [640, 670], [4, 26]), b: lerpK(g, [640, 670], [14, 95])},
	});
	const ref = strangerPose({frame: g, headTurn: 0.1, headTilt: lerpK(g, [560, 640], [0, -4]), eyeGlow: lerpK(g, [590, 650], [0.2, 1])});
	const B = STREET.facadeBase;
	const push = lerpK(g, [646, 716], [0, 1]);
	const cam = {
		x: mix(1080, 960, push),
		y: mix(1215, 1060, push),
		zoom: mix(lerpK(g, [480, 640], [1.35, 1.5]), 2.3, push),
	};
	return (
		<AbsoluteFill>
			<StreetShot
				frame={g}
				cam={cam}
				shopLight={0.75}
				heroine={{x: 1250, scale: 1.25, facing: 1, pose, shadow: {kx: 0.3, sy: 0.3}}}
			>
				{/* reflet de l'homme dans la vitrine (il est de l'autre côté de la rue, derrière elle) */}
				<clipPath id="vitrineClip">
					<rect x={740} y={B - 600} width={620} height={560} />
				</clipPath>
				<filter id="reflCold">
					<feColorMatrix type="matrix" values="0.25 0.25 0.25 0 0  0.28 0.28 0.28 0 0.02  0.35 0.35 0.35 0 0.08  0 0 0 1 0" />
					<feGaussianBlur stdDeviation={1.2} />
				</filter>
				<g clipPath="url(#vitrineClip)">
					{/* la rue d'en face, reflétée : bande sombre et froide sur le verre */}
					<rect x={740} y={B - 600} width={620} height={560} fill="#0b1230" opacity={0.35} />
					<g opacity={0.82} filter="url(#reflCold)">
						<Placed x={900} y={B + 60} scale={1.0} facing={1}>
							<StrangerBody pose={{...ref, eyeGlow: 0}} />
						</Placed>
					</g>
					{/* ses yeux restent nets : il la fixe */}
					<Placed x={900} y={B + 60} scale={1.0} facing={1}>
						<g opacity={ref.eyeGlow}>
							<StrangerBody pose={ref} ink="rgba(0,0,0,0)" eyes="#f2f6ff" />
						</g>
					</Placed>
				</g>
			</StreetShot>
		</AbsoluteFill>
	);
};

/** S04 — 24–38 s : RÈGLE N°1. Deux ombres sous le lampadaire ; l'homme n'en a aucune. */
export const S04Regle1: React.FC = () => {
	const g = useStoryFrame(SCENES.s04Regle1.from);
	const w = walker(g, WALK.s04);
	const settle = lerpK(g, [802, 818], [0, 1]);
	const kx = shadowFromLamp(w.x, STREET.lampX, 220, 1.4);
	const grow = lerpK(g, [930, 995], [0, 1]);
	const pose = heroinePose({
		frame: g,
		d: w.d,
		settle,
		walkAmp: w.v / 5,
		headTilt: lerpK(g, [800, 830, 1000, 1020], [0, 16, 16, 8]),
		look: {
			x: lerpK(g, [800, 830, 1000, 1020], [0.4, 0.25, 0.25, -0.95]),
			y: lerpK(g, [800, 830, 1000, 1020], [0, 0.9, 0.9, 0.5]),
		},
		brows: lerpK(g, [800, 940, 1000], [0.6, 1, 1]),
		eyeOpen: lerpK(g, [930, 960, 1070, 1090], [1, 1.25, 1.25, 1.35]),
		mouthOpen: lerpK(g, [960, 975, 1080, 1090], [0, 0.3, 0.3, 0.45]),
		smile: -0.6,
	});
	const man = strangerPose({
		frame: g,
		headTurn: 0.35,
		headTilt: lerpK(g, [1000, 1060], [0, 10]),
		eyeGlow: 0.9,
	});
	const shot = pick<'a' | 'b' | 'c' | 'd'>(g, [
		[720, 'a'],
		[860, 'b'],
		[1000, 'c'],
		[1070, 'd'],
	]);
	const cam =
		shot === 'a'
			? {x: lerpK(g, [720, 800], [w.x + 140, 2420]), y: lerpK(g, [810, 860], [1330, 1450]), zoom: lerpK(g, [720, 860], [1.05, 1.3])}
			: shot === 'b'
				? {x: lerpK(g, [860, 1000], [2560, 2600]), y: 1770, zoom: lerpK(g, [860, 1000], [1.85, 2.05])}
				: shot === 'c'
					? {x: 2250, y: 1300, zoom: lerpK(g, [1000, 1070], [0.9, 0.95])}
					: {x: lerpK(g, [1070, 1140], [1985, 2000]), y: 1640, zoom: lerpK(g, [1070, 1140], [2.0, 2.2])};
	const manVisible = shot === 'c' || shot === 'd';
	return (
		<AbsoluteFill>
			<StreetShot
				frame={g}
				cam={cam}
				shopLight={0.12}
				cafeLight={0.15}
				heroine={{x: WALK.s04.x0, scale: 1.25, facing: 1, pose, shadow: {kx, sy: 0.3}}}
				foreign={{
					x: WALK.s04.x0 - 40,
					d: w.d,
					settle,
					walkAmp: w.v / 5,
					frame: g,
					scale: 1.25,
					facing: 1,
					kx: mix(kx * 0.3 + 0.1, kx * 0.25 + 0.05, grow),
					sy: mix(0.42, 0.7, grow),
					dy: 6,
					visible: 1,
				}}
				stranger={manVisible ? {x: 1975, scale: 1.25, facing: 1, pose: man} : undefined}
			/>
		</AbsoluteFill>
	);
};

/** S05 — 38–48 s : RÈGLE N°2. Elle repère le café (serveuse, deux clients) et rejoint l'entrée. */
export const S05Regle2: React.FC = () => {
	const g = useStoryFrame(SCENES.s05Regle2.from);
	const w = walker(g, WALK.s05);
	const settle = Math.max(lerpK(g, [1140, 1150], [1, 0]), lerpK(g, [1370, 1386], [0, 1]));
	const sw = walker(g, WALK.s05Stranger);
	const ssettle = lerpK(g, [1372, 1388], [0, 1]);
	const kx = (w.x - 3650) / 420;
	const reach = lerpK(g, [1376, 1400], [0, 1]);
	const pose = heroinePose({
		frame: g,
		d: w.d,
		settle,
		walkAmp: w.v / 6.2,
		look: {x: lerpK(g, [1180, 1200, 1280, 1300], [0.2, 0.9, 0.9, 0.5]), y: -0.1},
		headTurn: 0.6,
		brows: lerpK(g, [1150, 1300], [1, 0.7]),
		smile: -0.4,
		armFront: reach > 0 ? {a: mix(4, 78, reach), b: mix(14, 8, reach)} : undefined,
		lean: reach * 6,
	});
	const wide = g >= 1290 && g < 1372;
	const cam = wide
		? {x: lerpK(g, [1290, 1372], [3500, 3620]), y: 1060, zoom: 0.92}
		: g < 1290
			? {x: w.x + 220, y: 1320, zoom: 1.05}
			: {x: lerpK(g, [1372, 1440], [3820, 3900]), y: 1250, zoom: lerpK(g, [1372, 1440], [1.2, 1.4])};
	return (
		<AbsoluteFill>
			<StreetShot
				frame={g}
				cam={cam}
				shopLight={0.5}
				doorOpen={lerpK(g, [1400, 1440], [0, 0.55])}
				heroine={{x: WALK.s05.x0, scale: 1.25, facing: 1, pose, shadow: {kx: Math.max(-1.4, Math.min(1.4, kx)), sy: 0.32}}}
				foreign={{
					x: WALK.s05.x0 - 40,
					d: w.d,
					settle,
					walkAmp: w.v / 6.2,
					frame: g,
					scale: 1.25,
					facing: 1,
					kx: Math.max(-1.4, Math.min(1.4, kx)) * 0.3 - 0.35,
					sy: 0.58,
					dy: 6,
					visible: 1,
				}}
				stranger={{
					x: WALK.s05Stranger.x0,
					scale: 1.25,
					facing: 1,
					pose: strangerPose({frame: g, d: sw.d, settle: ssettle, walkAmp: sw.v / 5.2, headTilt: 4, eyeGlow: 0.8}),
				}}
			/>
		</AbsoluteFill>
	);
};
