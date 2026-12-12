import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {HeroineBody, heroinePose, HeroinePose} from '../characters/Heroine';
import {Placed} from '../characters/Placed';
import {SHADOW_INK} from '../characters/ShadowCreature';
import {StrangerBody, strangerPose} from '../characters/Stranger';
import {waitressPose} from '../characters/Waitress';
import {creatureState, groundShadowCafe, SCENES} from '../data/timing';
import {walker, WALK} from '../data/walks';
import {lerpK, mix, Pt} from '../lib/math';
import {CAFE} from '../sets/Cafe';
import {STREET} from '../sets/Street';
import {CafeShot, CREATURE_SIDE, Placement, SEATED, toLocal, WAITRESS_FRONT} from './CafeShot';
import {ReflectionShot} from './ReflectionShot';
import {StreetShot} from './StreetShot';

/** Ombre de l'héroïne assise : lampe suspendue juste au-dessus (une seule source). */
const SEAT_SHADOW = {kx: (CAFE.chairX - CAFE.lampX) / 380, sy: 0.3};

/** L'homme dehors, vu à travers la vitre (il ne franchit jamais la porte). */
const ManInWindow: React.FC<{g: number; x: number; d?: number; settle?: number; walkAmp?: number; headTilt?: number; scale?: number}> = ({
	g,
	x,
	d = 0,
	settle = 1,
	walkAmp = 0,
	headTilt = 0,
	scale = 0.95,
}) => (
	<Placed x={x} y={1205} scale={scale} facing={1}>
		<StrangerBody pose={strangerPose({frame: g, d, settle, walkAmp, headTilt, headTurn: 0.25, eyeGlow: 0.95})} />
	</Placed>
);

/** Pose assise commune (face à la vitre, à gauche). */
const seatedPose = (g: number, p: Partial<HeroinePose> = {}) =>
	heroinePose({frame: g, sit: 1, settle: 1, headTurn: 0.55, look: {x: 0.8, y: -0.4}, brows: 0.8, smile: -0.4, armFront: {a: 40, b: 70}, armBack: {a: 35, b: 75}, ...p});

/** S06 — 48–54 s : elle entre, prévient la serveuse ; au seuil l'ombre étrangère se superpose. */
export const S06Entree: React.FC = () => {
	const g = useCurrentFrame() + SCENES.s06Entree.from;
	const w = walker(g, WALK.s06);
	const pl: Placement = {x: WALK.s06.x0, feet: CAFE.floor + 12, scale: 1.05, facing: 1};
	const settle = Math.max(lerpK(g, [1440, 1450], [1, 0]), lerpK(g, [1530, 1546], [0, 1]));
	const gesture = lerpK(g, [1536, 1550, 1585, 1600], [0, 1, 1, 0]);
	const push = lerpK(g, [1440, 1456], [1, 0]);
	const pose = heroinePose({
		frame: g,
		d: w.d,
		settle,
		walkAmp: w.v / 5.2,
		look: {x: lerpK(g, [1500, 1520], [0.3, 1]), y: -0.15},
		brows: 0.9,
		eyeOpen: 1.1,
		mouthOpen: gesture > 0.5 ? 0.15 + 0.3 * Math.abs(Math.sin(g * 0.55)) : 0,
		smile: -0.5,
		armFront: push > 0 ? {a: mix(4, 75, push), b: 8} : gesture > 0 ? {a: mix(4, 130, gesture), b: mix(14, -20, gesture)} : undefined,
	});
	// lumière de la rue entrant par la porte : source unique derrière elle
	const hx = pl.x + w.d * pl.scale;
	const kx = (hx - 180) / 360;
	const merge = lerpK(g, [1476, 1532], [0, 1]);
	const fade = lerpK(g, [1530, 1552], [1, 0]);
	const sw = Math.max(0, g - 1515) * 3.8;
	const pointing = lerpK(g, [1556, 1570, 1600, 1612], [0, 1, 1, 0]);
	const wPose = waitressPose({
		frame: g,
		headTurn: 0.35,
		look: {x: 0.8, y: 0.15},
		brows: lerpK(g, [1540, 1560], [0.1, 0.5]),
		mouthOpen: pointing > 0.5 ? 0.12 + 0.2 * Math.abs(Math.sin(g * 0.5)) : 0,
		smile: 0.1,
		handTarget: pointing > 0 ? {x: mix(30, 120, pointing), y: mix(-170, -250, pointing)} : undefined,
	});
	return (
		<AbsoluteFill>
			<CafeShot
				frame={g}
				cam={{x: lerpK(g, [1440, 1560], [430, 900]), y: 1090, zoom: 1.0}}
				doorOpen={lerpK(g, [1440, 1452, 1566, 1596], [0.55, 1, 1, 0])}
				outside={<ManInWindow g={g} x={520 + sw} d={sw / 0.8} scale={0.8} settle={lerpK(g, [1585, 1600], [0, 1])} walkAmp={g > 1515 && g < 1590 ? 1 : 0} />}
				heroine={{pl, pose, shadow: {kx, sy: 0.55}}}
				foreign={{
					pl: {...pl, x: pl.x - mix(46, 0, merge), scale: pl.scale * mix(1, 0.82, merge)},
					pose: strangerPose({frame: g, d: w.d / mix(1, 0.82, merge), settle, walkAmp: w.v / 5.2, eyeGlow: 0}),
					kx: mix(kx + 0.6, kx, merge),
					sy: mix(0.78, 0.55 / 1, merge),
					opacity: fade,
				}}
				waitress={{pl: {x: 1360, feet: CAFE.waitressFeet, scale: 1.05, facing: -1}, pose: wPose, behindCounter: true}}
				showChair
				showTable
			/>
		</AbsoluteFill>
	);
};

/** S07 — 54–61 s : elle s'assoit, regarde l'homme à travers la vitre ; il reste dehors et regarde ses pieds. */
export const S07Assise: React.FC = () => {
	const g = useCurrentFrame() + SCENES.s07Assise.from;
	const sit = lerpK(g, [1622, 1656], [0, 1]);
	const glanceFeet = lerpK(g, [1784, 1796, 1815, 1828], [0, 1, 1, 0.4]);
	const pose = seatedPose(g, {
		sit,
		armFront: {a: mix(4, 40, sit), b: mix(14, 70, sit)},
		armBack: {a: mix(-2, 35, sit), b: mix(12, 75, sit)},
		look: {x: mix(0.8, 0.4, glanceFeet), y: mix(-0.45, 0.95, glanceFeet)},
		headTilt: glanceFeet * 12,
		brows: lerpK(g, [1660, 1790], [0.7, 1]),
		eyeOpen: 1 + glanceFeet * 0.2,
	});
	return (
		<AbsoluteFill>
			<CafeShot
				frame={g}
				cam={{x: lerpK(g, [1620, 1830], [600, 580]), y: 1240, zoom: lerpK(g, [1620, 1830], [1.05, 1.15])}}
				outside={<ManInWindow g={g} x={560} headTilt={lerpK(g, [1760, 1790], [0, 30])} />}
				heroine={{pl: SEATED, pose, shadow: SEAT_SHADOW}}
				customers={false}
			/>
		</AbsoluteFill>
	);
};

/** S08 — 61–68 s : RÈGLE N°3. Une seule ombre sous la chaise (bref double contour), puis soulagement. */
export const S08Regle3: React.FC = () => {
	const g = useCurrentFrame() + SCENES.s08Regle3.from;
	const insert = g < 1935;
	const relief = lerpK(g, [1985, 2010], [0, 1]);
	const pose = seatedPose(g, {
		look: insert ? {x: 0.3, y: 0.95} : {x: mix(0.5, 0.2, relief), y: mix(0.6, 0, relief)},
		headTilt: insert ? 12 : mix(10, 0, relief),
		brows: insert ? 0.9 : mix(0.85, 0.1, relief),
		eyeOpen: insert ? 1 : lerpK(g, [1990, 1998, 2018, 2026], [1, 0.08, 0.08, 0.9]),
		mouthOpen: lerpK(g, [1992, 2000, 2018, 2026], [0, 0.32, 0.32, 0]),
		smile: mix(-0.4, 0.25, relief),
		lean: mix(0, -3, relief),
		breathAmp: insert ? 1 : 1 + relief * 2.5,
	});
	const contour = g >= 1880 && g < 1886 ? 0.6 : 0;
	const cam = insert
		? {x: 700, y: lerpK(g, [1830, 1935], [1660, 1690]), zoom: lerpK(g, [1830, 1935], [2.4, 2.65])}
		: {x: 690, y: 1325, zoom: lerpK(g, [1935, 2040], [2.5, 2.7])};
	return (
		<AbsoluteFill>
			<CafeShot frame={g} cam={cam} outside={<ManInWindow g={g} x={560} headTilt={30} />} heroine={{pl: SEATED, pose, shadow: SEAT_SHADOW}} doubleContour={contour} customers={false} />
		</AbsoluteFill>
	);
};

const CUP_FINAL: Pt = {x: 436, y: CAFE.tableTop - 1};
const cupPos = (g: number): Pt => ({
	x: lerpK(g, [2056, 2094], [400, CUP_FINAL.x]),
	y: lerpK(g, [2040, 2056, 2094], [1340, 1352, CUP_FINAL.y]),
});

/** S09 — 68–75 s : la serveuse pose UNE tasse et regarde derrière l'épaule de l'héroïne (hors champ). */
export const S09Tasse: React.FC = () => {
	const g = useCurrentFrame() + SCENES.s09Tasse.from;
	const cup = cupPos(g);
	const holding = g < 2100;
	const release = lerpK(g, [2096, 2116], [0, 1]);
	const handWorld = holding ? {x: cup.x - 14, y: cup.y - 24} : {x: mix(cup.x - 14, 360, release), y: mix(cup.y - 24, 1420, release)};
	const handLocal = toLocal(handWorld, WAITRESS_FRONT);
	const stare = lerpK(g, [2118, 2134], [0, 1]);
	const wPose = waitressPose({
		frame: g,
		headTurn: 0.4,
		lean: mix(lerpK(g, [2050, 2090, 2110, 2120], [8, 24, 24, 4]), 0, stare * 0.5),
		look: {x: mix(0.4, 1, stare), y: mix(0.5, -0.75, stare)},
		headTilt: mix(6, -10, stare),
		brows: mix(0.1, 0.75, stare),
		eyeOpen: mix(1, 1.2, stare),
		smile: mix(0.5, -0.1, stare),
		mouthOpen: g > 2142 && g < 2205 ? 0.1 + 0.28 * Math.abs(Math.sin(g * 0.45)) : 0,
		handTarget: release < 1 ? handLocal : undefined,
	});
	const ask = lerpK(g, [2150, 2175], [0, 1]);
	const pose = seatedPose(g, {
		look: {x: lerpK(g, [2056, 2070, 2100, 2112], [0.8, 0.6, 0.6, 0.95]), y: lerpK(g, [2056, 2070, 2100, 2112], [-0.3, 0.7, 0.7, -0.35])},
		brows: mix(0.5, 1, ask),
		eyeOpen: mix(1, 1.3, ask),
		mouthOpen: ask * 0.18,
		smile: lerpK(g, [2060, 2100, 2150], [-0.2, 0.15, -0.6]),
		armFront: {a: 40, b: 70},
	});
	return (
		<AbsoluteFill>
			<CafeShot
				frame={g}
				cam={{x: 470, y: 1300, zoom: lerpK(g, [2040, 2250], [1.5, 1.62])}}
				outside={<ManInWindow g={g} x={560} headTilt={20} />}
				heroine={{pl: SEATED, pose, shadow: SEAT_SHADOW}}
				waitress={{pl: WAITRESS_FRONT, pose: wPose, behindCounter: false}}
				cup={{pos: cup, steam: lerpK(g, [2100, 2130], [0, 1])}}
				customers={false}
			/>
		</AbsoluteFill>
	);
};

/** Pose de l'héroïne face à son reflet (elle ne se retourne pas). */
const reflectedHeroine = (g: number) => {
	const st = creatureState(g);
	const see = lerpK(g, [2300, 2340], [0, 1]);
	return heroinePose({
		frame: g,
		sit: 1,
		headTurn: 0.04,
		look: {x: mix(0, -0.55, see) - st.lean * 0.3, y: mix(0.1, -0.35, see) + st.lean * 0.35},
		brows: mix(0.6, 1, see),
		eyeOpen: mix(1, 1.32, see),
		mouthOpen: mix(0, 0.22, see) + st.lean * 0.08,
		smile: -0.7,
		armFront: {a: 40, b: 70},
		armBack: {a: 35, b: 75},
		breathAmp: 0.4 + see * 1.6,
		blinkSeed: 900, // pas de clignement pendant la révélation (regard figé)
	});
};

const creaturePoseAt = (g: number) => {
	const st = creatureState(g);
	return {
		st,
		pose: strangerPose({frame: g, headTurn: 0.15, headTilt: 6 + st.lean * 18, lean: 18 + st.lean * 20 + st.sway, eyeGlow: st.eyes, claws: st.claws}),
	};
};

const sidePose = (g: number) =>
	seatedPose(g, {
		look: {x: 0.75, y: -0.35},
		brows: 1,
		eyeOpen: 1.3,
		mouthOpen: 0.2,
		smile: -0.7,
		breathAmp: 2,
		blinkSeed: 900,
	});

const SideReveal: React.FC<{g: number; zoom: number}> = ({g, zoom}) => {
	const {st, pose} = creaturePoseAt(g);
	const wPose = waitressPose({
		frame: g,
		headTurn: 0.5,
		lean: -8,
		look: {x: 1, y: -0.85},
		headTilt: -14,
		brows: 1,
		eyeOpen: 1.35,
		mouthOpen: 0.4,
		smile: -0.6,
		armBack: {a: 30, b: 100},
		handTarget: {x: 50, y: -300},
	});
	return (
		<CafeShot
			frame={g}
			cam={{x: 640, y: 1220, zoom}}
			outside={<ManInWindow g={g} x={560} headTilt={22} />}
			heroine={{pl: SEATED, pose: sidePose(g), shadow: {...SEAT_SHADOW, opacity: groundShadowCafe(g)}}}
			creature={{pose, rise: st.rise, reach: st.reach, pl: CREATURE_SIDE}}
			waitress={{pl: {...WAITRESS_FRONT, x: 300}, pose: wPose, behindCounter: false}}
			cup={{pos: CUP_FINAL, steam: 1}}
			customers={false}
		/>
	);
};

/** S10 — 75–86 s : dans la vitre, la silhouette se dresse ; main sur l'épaule ; plus aucune ombre au sol. */
export const S10Revelation: React.FC = () => {
	const g = useCurrentFrame() + SCENES.s10Revelation.from;
	const {st, pose} = creaturePoseAt(g);
	if (g < 2430) {
		return (
			<AbsoluteFill>
				<ReflectionShot
					frame={g}
					cam={{x: 540, y: lerpK(g, [2250, 2430], [1000, 940]), zoom: lerpK(g, [2250, 2430], [1.0, 1.12])}}
					heroinePose={reflectedHeroine(g)}
					creature={{pose, rise: st.rise, reach: st.reach}}
					manOutside={strangerPose({frame: g, headTilt: 15, eyeGlow: 0.8})}
				/>
			</AbsoluteFill>
		);
	}
	if (g < 2500) {
		return (
			<AbsoluteFill>
				<SideReveal g={g} zoom={lerpK(g, [2430, 2500], [1.05, 1.15])} />
			</AbsoluteFill>
		);
	}
	// insert sous la table : aucune ombre humaine ne reste au sol
	return (
		<AbsoluteFill>
			<CafeShot
				frame={g}
				cam={{x: 700, y: 1690, zoom: lerpK(g, [2500, 2580], [2.5, 2.7])}}
				outside={<ManInWindow g={g} x={560} headTilt={22} />}
				heroine={{pl: SEATED, pose: sidePose(g), shadow: {...SEAT_SHADOW, opacity: 0}}}
				creature={{pose, rise: st.rise, reach: st.reach, pl: CREATURE_SIDE}}
				wisp={lerpK(g, [2500, 2528], [1, 0])}
				cup={{pos: CUP_FINAL, steam: 1}}
				customers={false}
			/>
		</AbsoluteFill>
	);
};

/** S11 — 86–98 s : « Merci de m'avoir fait entrer. » ; l'homme toujours dehors ; « Son ombre, si. » */
export const S11Merci: React.FC = () => {
	const g = useCurrentFrame() + SCENES.s11Merci.from;
	const {st, pose} = creaturePoseAt(g);
	if (g < 2740 || g >= 2870) {
		const close = g >= 2870;
		return (
			<AbsoluteFill>
				<ReflectionShot
					frame={g}
					cam={
						close
							? {x: 520, y: 840, zoom: lerpK(g, [2870, 2940], [1.7, 1.85])}
							: {x: 530, y: lerpK(g, [2580, 2740], [930, 880]), zoom: lerpK(g, [2580, 2740], [1.15, 1.4])}
					}
					heroinePose={reflectedHeroine(g)}
					creature={{pose, rise: st.rise, reach: st.reach}}
					manOutside={strangerPose({frame: g, headTilt: 15, eyeGlow: 0.8})}
				/>
			</AbsoluteFill>
		);
	}
	if (g < 2800) {
		// dehors : l'homme est resté devant le café, sans ombre ; à l'intérieur, la silhouette derrière elle
		const B = STREET.facadeBase;
		return (
			<AbsoluteFill>
				<StreetShot
					frame={g}
					cam={{x: lerpK(g, [2740, 2800], [3640, 3600]), y: 1010, zoom: lerpK(g, [2740, 2800], [1.0, 1.08])}}
					shopLight={0.3}
					stranger={{x: 3770, scale: 1.25, facing: -1, pose: strangerPose({frame: g, headTurn: 0.1, headTilt: 10, eyeGlow: 0.9})}}
				>
					<clipPath id="cafeWinClip">
						<rect x={STREET.cafeWindow[0]} y={B - 600} width={600} height={560} />
					</clipPath>
					<g clipPath="url(#cafeWinClip)">
						{/* à l'intérieur : l'héroïne assise, la silhouette noire dressée derrière elle */}
						<Placed x={3478} y={B - 40} scale={0.6} facing={-1}>
							<StrangerBody pose={{...pose, handTarget: {x: 70, y: -250}}} ink={SHADOW_INK} />
						</Placed>
						<Placed x={3420} y={B - 40} scale={0.58} facing={-1}>
							<HeroineBody pose={sidePose(g)} />
						</Placed>
					</g>
				</StreetShot>
			</AbsoluteFill>
		);
	}
	return (
		<AbsoluteFill>
			<SideReveal g={g} zoom={lerpK(g, [2800, 2870], [1.12, 1.22])} />
		</AbsoluteFill>
	);
};

/** S12 — 98–105 s : face à la vitre, la silhouette bouge à peine. TU FAIS QUOI ? */
export const S12Vote: React.FC = () => {
	const g = useCurrentFrame() + SCENES.s12Vote.from;
	const {st, pose} = creaturePoseAt(g);
	return (
		<AbsoluteFill>
			<ReflectionShot
				frame={g}
				cam={{x: 520, y: lerpK(g, [2940, 3150], [1060, 1040]), zoom: lerpK(g, [2940, 3150], [1.25, 1.32])}}
				heroinePose={reflectedHeroine(g)}
				creature={{pose, rise: st.rise, reach: st.reach}}
				manOutside={strangerPose({frame: g, headTilt: 15, eyeGlow: 0.8})}
			/>
		</AbsoluteFill>
	);
};
