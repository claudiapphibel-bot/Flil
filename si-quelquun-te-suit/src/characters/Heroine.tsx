import React from 'react';
import {ik2, mix, Pt, rad, wobble} from '../lib/math';
import {LegSpec, walkLegs} from '../lib/walk';
import {armPoints, Brow, Eye, Limb, Mouth} from './parts';

/** Héroïne : imperméable violet, pantalon anthracite, baskets crème, sac ocre, cheveux noirs bouclés. */
export const HEROINE_LEGS: LegSpec = {thigh: 92, shin: 92, step: 118, hipH: 174};

export const HEROINE_COLORS = {
	skin: '#c58a62',
	skinShade: '#a86f4c',
	hair: '#16121a',
	hairHi: '#2e2636',
	coat: '#6a3d9e',
	coatShade: '#4b2777',
	coatHi: '#8b62c4',
	pants: '#383b44',
	pantsShade: '#272930',
	shoe: '#efe5cc',
	sole: '#c9b993',
	bag: '#c88a2c',
	bagShade: '#9a6519',
	strap: '#7d5216',
};

export type HeroinePose = {
	frame: number;
	d: number; // distance de marche (unités locales)
	settle: number; // 0 marche → 1 debout pieds rassemblés
	walkAmp: number; // amplitude du balancement des bras (0 à l'arrêt)
	sit: number; // 0 debout → 1 assise
	lean: number; // inclinaison du buste (degrés, + vers l'avant)
	headTurn: number; // 0 face caméra … 1 profil vers l'avant
	headTilt: number; // degrés (+ vers le bas/avant)
	look: Pt; // direction des pupilles (−1..1)
	brows: number; // 0 calme → 1 inquiète
	eyeOpen: number; // 1 normal, >1 écarquillé
	mouthOpen: number;
	smile: number;
	/** bras imposés : angle depuis la verticale (+ vers l'avant) et pli du coude, en degrés */
	armFront?: {a: number; b: number};
	armBack?: {a: number; b: number};
	breathAmp: number;
	blinkSeed: number;
};

export const heroinePose = (p: Partial<HeroinePose> & {frame: number}): HeroinePose => ({
	d: 0,
	settle: 1,
	walkAmp: 0,
	sit: 0,
	lean: 0,
	headTurn: 0.55,
	headTilt: 0,
	look: {x: 0.4, y: 0},
	brows: 0.4,
	eyeOpen: 1,
	mouthOpen: 0,
	smile: -0.2,
	breathAmp: 1,
	blinkSeed: 3,
	...p,
});

/** Clignement déterministe : courts clignements à intervalles irréguliers. */
export const blinkAt = (frame: number, seed = 0) => {
	const period = 89 + ((seed * 37) % 31);
	const t = (((frame + seed * 13) % period) + period) % period;
	return t < 5 ? Math.abs(t - 2.5) / 2.5 : 1;
};

export const SEAT_H = 104;

/** Squelette en coordonnées locales (sol à y = 0, regard vers +x). */
export const heroineRig = (pose: HeroinePose) => {
	const {frame, d, settle, sit} = pose;
	const L = HEROINE_LEGS;
	const breath = Math.sin((frame / 30) * Math.PI * 2 * 0.27) * pose.breathAmp;
	const walk = walkLegs(d, L, settle, -settle * 4);
	const seatHip: Pt = {x: d - 22, y: -SEAT_H - 6};
	const seatedFeet: Pt[] = [
		{x: d + 52, y: 0},
		{x: d + 70, y: 0},
	];
	const hip: Pt = {x: mix(walk.hip.x, seatHip.x, sit), y: mix(walk.hip.y, seatHip.y, sit)};
	const feet = walk.feet.map((f, i) => {
		const foot = {x: mix(f.foot.x, seatedFeet[i].x, sit), y: mix(f.foot.y, 0, sit)};
		return {
			foot,
			knee: ik2({x: hip.x + (i === 0 ? -5 : 5), y: hip.y}, foot, L.thigh, L.shin, 1),
			toeLift: f.toeLift * (1 - sit),
			hipX: hip.x + (i === 0 ? -5 : 5),
		};
	});
	const lean = rad(pose.lean + walk.bob * 0.2 + (1 - settle) * 3);
	const torsoLen = 128 + breath * 1.2;
	const shoulder: Pt = {x: hip.x + Math.sin(lean) * torsoLen, y: hip.y - Math.cos(lean) * torsoLen};
	const neck: Pt = {x: shoulder.x + 2, y: shoulder.y - 8};
	const head: Pt = {x: neck.x + 6 + Math.sin(rad(pose.headTilt)) * 30, y: neck.y - 58};
	// balancement des bras, opposé aux jambes
	const swing = Math.cos(Math.PI * walk.phase) * 0.42 * pose.walkAmp;
	const shF: Pt = {x: shoulder.x + 8, y: shoulder.y + 10 - breath * 1.5};
	const shB: Pt = {x: shoulder.x - 16, y: shoulder.y + 8 - breath * 1.5};
	const aF = pose.armFront ?? {a: (swing * 180) / Math.PI + 4, b: 14 + Math.max(0, swing) * 30};
	const aB = pose.armBack ?? {a: (-swing * 180) / Math.PI - 2, b: 12 + Math.max(0, -swing) * 30};
	const armF = armPoints(shF, 62, 56, rad(aF.a + pose.lean), rad(aF.b));
	const armB = armPoints(shB, 62, 56, rad(aB.a + pose.lean), rad(aB.b));
	return {hip, feet, shoulder, neck, head, shF, shB, armF, armB, breath, phase: walk.phase, bob: walk.bob};
};

/** Épaule avant (où se pose la main de la créature), en coordonnées locales. */
export const heroineShoulderTop = (pose: HeroinePose, dx = 0): Pt => {
	const r = heroineRig(pose);
	return {x: r.shoulder.x + dx, y: r.shoulder.y + 2};
};

const Sneaker: React.FC<{p: Pt; tilt: number; c: (k: keyof typeof HEROINE_COLORS) => string; ink?: string}> = ({
	p,
	tilt,
	c,
	ink,
}) => (
	<g transform={`translate(${p.x} ${p.y}) rotate(${-tilt * 40})`}>
		<path d="M -18 -2 Q -20 -20 -4 -22 Q 10 -22 18 -14 Q 34 -10 36 -3 Q 36 2 30 2 L -16 2 Q -19 2 -18 -2 Z" fill={c('shoe')} />
		{!ink && <path d="M -18 -2 L 36 -3 Q 36 3 30 3 L -16 3 Q -19 3 -18 -2 Z" fill={c('sole')} />}
		{!ink && <path d="M 2 -18 L 12 -10" stroke="#b9ab8c" strokeWidth={2.5} strokeLinecap="round" />}
	</g>
);

type HeroineProps = {
	pose: HeroinePose;
	/** 'head' : redessine seulement la tête (pour passer devant un bras situé derrière elle) */
	part?: 'all' | 'head';
	/** couleur unie : rend la silhouette (ombre portée) */
	ink?: string;
};

/** Dessin en coordonnées locales. Placer dans un <g> transformé (voir <Placed>). */
export const HeroineBody: React.FC<HeroineProps> = ({pose, ink, part = 'all'}) => {
	const r = heroineRig(pose);
	const c = (k: keyof typeof HEROINE_COLORS) => ink ?? HEROINE_COLORS[k];
	const {frame} = pose;
	const t = frame / 30;
	const turn = pose.headTurn;
	const sway = Math.sin(Math.PI * 2 * (r.phase / 2)) * 5 * pose.walkAmp + wobble(t * 1.4, 2) * 2.5;
	const hemY = r.hip.y + 58 - pose.sit * 18;
	const hemX = r.hip.x - 4 + sway * 0.6;
	const blink = blinkAt(frame, pose.blinkSeed);
	const eyeOpen = blink * pose.eyeOpen;
	const H = r.head;
	const eyeSpacing = 20 * (1 - 0.3 * Math.abs(turn));
	const fx = H.x + turn * 17; // centre du visage
	const curl = (i: number) => wobble(t * 2 + i, i) * 2 + r.bob * 0.4;

	const backLeg = r.feet[0];
	const frontLeg = r.feet[1];
	const bagX = r.hip.x - 28 + sway * 0.4;
	const bagY = r.hip.y + 4 + Math.abs(Math.sin(Math.PI * r.phase)) * 3 * pose.walkAmp;

	const headGroup = (
		<>
			{/* tête */}
			<g transform={`rotate(${pose.headTilt * 0.6} ${r.neck.x} ${r.neck.y})`}>
				<ellipse cx={H.x} cy={H.y} rx={50} ry={56} fill={c('skin')} />
				{!ink && (
					<ellipse cx={H.x - 36 - turn * 8} cy={H.y + 6} rx={11} ry={15} fill={HEROINE_COLORS.skinShade} opacity={turn > 0.2 ? 1 : 0} />
				)}
				{/* yeux */}
				<Eye x={fx - eyeSpacing} y={H.y + 2} rx={11 * (1 - 0.25 * Math.max(0, turn))} ry={14} look={pose.look} open={eyeOpen} ink={ink} />
				<Eye x={fx + eyeSpacing} y={H.y + 2} rx={11} ry={14} look={pose.look} open={eyeOpen} ink={ink} />
				<Brow x={fx - eyeSpacing} y={H.y - 20} w={20} worry={pose.brows} inner={1} color={HEROINE_COLORS.hair} ink={ink} />
				<Brow x={fx + eyeSpacing} y={H.y - 20} w={20} worry={pose.brows} inner={-1} color={HEROINE_COLORS.hair} ink={ink} />
				{!ink && (
					<path
						d={`M ${fx + turn * 10 - 2} ${H.y + 8} q ${4 + turn * 6} 9 -2 12`}
						stroke={HEROINE_COLORS.skinShade}
						strokeWidth={3.5}
						fill="none"
						strokeLinecap="round"
					/>
				)}
				<Mouth x={fx + turn * 6} y={H.y + 32} w={18} open={pose.mouthOpen} smile={pose.smile} ink={ink} />
				{/* cheveux avant : boucles sur le front */}
				{[
					[-38, -36, 20],
					[-16, -50, 21],
					[10, -52, 20],
					[32, -42, 18],
					[-48, -12, 17],
					[44, -24, 13],
				].map(([x, y, rr], i) => (
					<circle key={i} cx={H.x + x + turn * 6 + curl(i + 7) * 0.7} cy={H.y + y + curl(i + 2) * 0.4} r={rr} fill={c('hair')} />
				))}
				{!ink && <circle cx={H.x - 6 + turn * 6} cy={H.y - 58} r={6} fill={HEROINE_COLORS.hairHi} />}
			</g>

		</>
	);
	if (part === 'head') return <g>{headGroup}</g>;

	return (
		<g>
			{/* cheveux arrière */}
			<g transform={`translate(${H.x - turn * 10} ${H.y})`}>
				{[
					[-46, 2, 26],
					[-40, 34, 24],
					[-22, 52, 22],
					[-50, -26, 24],
					[-30, -44, 26],
					[30, 38, 20],
					[38, 6, 22],
				].map(([x, y, rr], i) => (
					<circle key={i} cx={x + curl(i)} cy={y + curl(i + 3) * 0.6} r={rr} fill={c('hair')} />
				))}
			</g>

			{/* bras arrière */}
			<Limb a={r.shB} b={r.armB.elbow} c={r.armB.hand} width={22} width2={20} color={c('coatShade')} />
			<circle cx={r.armB.hand.x} cy={r.armB.hand.y + 4} r={9.5} fill={c('skinShade')} />

			{/* jambe arrière */}
			<Limb
				a={{x: backLeg.hipX, y: r.hip.y}}
				b={backLeg.knee}
				c={{x: backLeg.foot.x, y: backLeg.foot.y - 10}}
				width={27}
				width2={23}
				color={c('pantsShade')}
			/>
			<Sneaker p={backLeg.foot} tilt={backLeg.toeLift} c={c} ink={ink} />

			{/* sac ocre (côté arrière) */}
			<g transform={`translate(${bagX} ${bagY}) rotate(${sway * 0.8})`}>
				<rect x={-20} y={-14} width={40} height={32} rx={8} fill={c('bag')} />
				{!ink && <rect x={-20} y={-14} width={40} height={11} rx={6} fill={c('bagShade')} />}
				{!ink && <circle cx={0} cy={-2} r={3} fill="#e8c46a" />}
			</g>

			{/* jambe avant */}
			<Limb
				a={{x: frontLeg.hipX, y: r.hip.y}}
				b={frontLeg.knee}
				c={{x: frontLeg.foot.x, y: frontLeg.foot.y - 10}}
				width={27}
				width2={23}
				color={c('pants')}
			/>
			<Sneaker p={frontLeg.foot} tilt={frontLeg.toeLift} c={c} ink={ink} />

			{/* imperméable fermé */}
			<path
				d={`M ${r.shoulder.x - 34} ${r.shoulder.y + 6}
					Q ${r.shoulder.x - 40} ${r.hip.y - 50} ${hemX - 52} ${hemY}
					Q ${hemX} ${hemY + 10 + sway * 0.3} ${hemX + 50 + pose.sit * 30} ${hemY - 4}
					Q ${r.shoulder.x + 40} ${r.hip.y - 50} ${r.shoulder.x + 30} ${r.shoulder.y + 6}
					Q ${r.shoulder.x} ${r.shoulder.y - 8} ${r.shoulder.x - 34} ${r.shoulder.y + 6} Z`}
				fill={c('coat')}
			/>
			{!ink && (
				<>
					<path
						d={`M ${r.shoulder.x - 30} ${r.shoulder.y + 14} Q ${r.shoulder.x - 34} ${r.hip.y - 40} ${hemX - 46} ${hemY - 4} L ${hemX - 30} ${hemY} Q ${r.shoulder.x - 18} ${r.hip.y - 40} ${r.shoulder.x - 16} ${r.shoulder.y + 14} Z`}
						fill={HEROINE_COLORS.coatShade}
						opacity={0.7}
					/>
					{/* ceinture et boutons */}
					<path
						d={`M ${r.hip.x - 38} ${r.hip.y - 22} Q ${r.hip.x} ${r.hip.y - 16} ${r.hip.x + 38} ${r.hip.y - 22}`}
						stroke={HEROINE_COLORS.coatShade}
						strokeWidth={8}
						fill="none"
					/>
					{[0, 1, 2].map((i) => (
						<circle
							key={i}
							cx={mix(r.shoulder.x + 10, r.hip.x + 12, (i + 0.5) / 3.2)}
							cy={mix(r.shoulder.y + 22, r.hip.y + 30, (i + 0.5) / 3.2)}
							r={4}
							fill="#3a1f5c"
						/>
					))}
					{/* reflet de pluie sur l'imperméable */}
					<path
						d={`M ${r.shoulder.x + 22} ${r.shoulder.y + 20} Q ${r.shoulder.x + 30} ${r.hip.y - 40} ${hemX + 38} ${hemY - 12}`}
						stroke={HEROINE_COLORS.coatHi}
						strokeWidth={5}
						fill="none"
						opacity={0.55}
						strokeLinecap="round"
					/>
				</>
			)}
			{/* bandoulière */}
			<path
				d={`M ${r.shoulder.x + 18} ${r.shoulder.y + 4} L ${bagX + 4} ${bagY - 12}`}
				stroke={c('strap')}
				strokeWidth={6}
				strokeLinecap="round"
			/>
			{/* col */}
			<path
				d={`M ${r.neck.x - 22} ${r.neck.y + 10} L ${r.neck.x} ${r.neck.y + 24} L ${r.neck.x + 22} ${r.neck.y + 8} L ${r.neck.x + 8} ${r.neck.y - 2} L ${r.neck.x - 10} ${r.neck.y - 2} Z`}
				fill={c('coatShade')}
			/>
			<rect x={r.neck.x - 8} y={r.neck.y - 18} width={16} height={22} rx={6} fill={c('skinShade')} />

			{headGroup}
			{/* bras avant (par-dessus le manteau) */}
			<Limb a={r.shF} b={r.armF.elbow} c={r.armF.hand} width={23} width2={21} color={c('coat')} />
			{!ink && <circle cx={r.armF.hand.x} cy={r.armF.hand.y - 2} r={11} fill={HEROINE_COLORS.coatShade} />}
			<circle cx={r.armF.hand.x} cy={r.armF.hand.y + 4} r={10} fill={c('skin')} />
		</g>
	);
};
