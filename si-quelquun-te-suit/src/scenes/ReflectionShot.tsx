import React, {useMemo} from 'react';
import {HeroineBody, HeroinePose, heroineShoulderTop} from '../characters/Heroine';
import {Placed} from '../characters/Placed';
import {CreatureHaloDefs, SHADOW_INK} from '../characters/ShadowCreature';
import {StrangerBody, StrangerPose} from '../characters/Stranger';
import {seeded} from '../lib/math';
import {Cam, Layer} from '../sets/camera';
import {OutsideView} from '../sets/Cafe';
import {Placement, toLocal, toWorld} from './CafeShot';

/** Placements dans le reflet (vu depuis le regard de l'héroïne, face à la vitre). */
export const REFL_HEROINE: Placement = {x: 540, feet: 1630, scale: 2.4, facing: 1};
export const REFL_CREATURE: Placement = {x: 390, feet: 1560, scale: 2.0, facing: 1};
export const REFL_SHOULDER_DX = -30;

/**
 * Plan sur la vitre : la rue dehors (l'homme y reste), et par-dessus le reflet
 * de l'héroïne et de la créature. Les poses viennent des mêmes fonctions que
 * le plan de côté : reflet et silhouette bougent ensemble.
 */
export const ReflectionShot: React.FC<{
	frame: number;
	cam: Cam;
	heroinePose: HeroinePose;
	creature?: {pose: StrangerPose; rise: number; reach: number};
	manOutside?: StrangerPose;
}> = ({frame, cam, heroinePose, creature, manOutside}) => {
	const drops = useMemo(() => {
		const r = seeded(404);
		return new Array(70).fill(0).map(() => ({x: r() * 1080, y: r() * 1920, r: 3 + r() * 9, speed: r() < 0.25 ? 2 + r() * 6 : 0, len: r() * 60}));
	}, []);
	const shoulder = toWorld(heroineShoulderTop(heroinePose, REFL_SHOULDER_DX), REFL_HEROINE);
	const cPose: StrangerPose | null = creature
		? {
				...creature.pose,
				handTarget:
					creature.reach > 0
						? (() => {
								const t = toLocal(shoulder, REFL_CREATURE);
								const rest = {x: 40, y: -150};
								return {x: rest.x + (t.x - rest.x) * creature.reach, y: rest.y + (t.y - rest.y) * creature.reach};
							})()
						: undefined,
			}
		: null;
	const rise = creature?.rise ?? 0;
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
			<defs>
				<CreatureHaloDefs id="reflHalo" frame={frame} />
				<filter id="reflSoft">
					<feGaussianBlur stdDeviation={1.2} />
				</filter>
				<filter id="manBlur">
					<feGaussianBlur stdDeviation={5} />
				</filter>
				<linearGradient id="glassSheen" x1="0" y1="0" x2="1" y2="1">
					<stop offset="0" stopColor="#ffffff" stopOpacity={0.1} />
					<stop offset="0.5" stopColor="#ffffff" stopOpacity={0} />
					<stop offset="1" stopColor="#9fc0ff" stopOpacity={0.08} />
				</linearGradient>
				<radialGradient id="reflWarm">
					<stop offset="0" stopColor="#c98a55" stopOpacity={0.75} />
					<stop offset="0.6" stopColor="#8a5434" stopOpacity={0.45} />
					<stop offset="1" stopColor="#8a5434" stopOpacity={0} />
				</radialGradient>
				<radialGradient id="reflLamp">
					<stop offset="0" stopColor="#ffd9a0" stopOpacity={0.7} />
					<stop offset="1" stopColor="#ffd9a0" stopOpacity={0} />
				</radialGradient>
			</defs>
			<Layer cam={cam}>
				{/* dehors, à travers la vitre */}
				<OutsideView frame={frame} x0={-300} x1={1380} y0={-300} y1={2220} id="reflOutside">
					{manOutside && (
						<g filter="url(#manBlur)" opacity={0.55}>
							<Placed x={120} y={1500} scale={1.25} facing={1}>
								<StrangerBody pose={manOutside} />
							</Placed>
						</g>
					)}
				</OutsideView>
				{/* reflet de l'intérieur */}
				<g opacity={0.8} filter="url(#reflSoft)">
					<rect x={-300} y={-300} width={1680} height={2520} fill="#3a2016" opacity={0.35} />
					{/* lumière chaude du café reflétée derrière eux : détache la silhouette noire */}
					<ellipse cx={560} cy={760} rx={560} ry={620} fill="url(#reflWarm)" />
					<circle cx={760} cy={260} r={260} fill="url(#reflLamp)" />
					<path d="M 700 -300 L 700 200 M 660 200 L 860 200 L 820 150 L 740 150 Z" stroke="#1a0e0a" strokeWidth={6} fill="#2d1c12" opacity={0.6} />
					{/* créature derrière la chaise (se redresse) */}
					{creature && cPose && rise > 0.001 && (
						<g transform={`translate(0 ${REFL_CREATURE.feet}) scale(1 ${Math.max(0.02, rise)}) translate(0 ${-REFL_CREATURE.feet})`} filter="url(#reflHalo)">
							<Placed x={REFL_CREATURE.x} y={REFL_CREATURE.feet} scale={REFL_CREATURE.scale} facing={REFL_CREATURE.facing}>
								<StrangerBody pose={cPose} ink={SHADOW_INK} part="body" eyes="#c9d3dc" />
							</Placed>
						</g>
					)}
					{/* dossier de chaise */}
					<rect x={330} y={1180} width={420} height={70} rx={20} fill="#5a1e1e" opacity={0.9} />
					<Placed x={REFL_HEROINE.x} y={REFL_HEROINE.feet} scale={REFL_HEROINE.scale} facing={REFL_HEROINE.facing}>
						<HeroineBody pose={heroinePose} />
					</Placed>
					{creature && cPose && rise > 0.999 && creature.reach > 0 && (
						<g filter="url(#reflHalo)">
							<Placed x={REFL_CREATURE.x} y={REFL_CREATURE.feet} scale={REFL_CREATURE.scale} facing={REFL_CREATURE.facing}>
								<StrangerBody pose={cPose} ink={SHADOW_INK} part="arm" />
							</Placed>
						</g>
					)}
					{/* la créature est derrière elle : sa tête repasse devant le bras */}
					<Placed x={REFL_HEROINE.x} y={REFL_HEROINE.feet} scale={REFL_HEROINE.scale} facing={REFL_HEROINE.facing}>
						<HeroineBody pose={heroinePose} part="head" />
					</Placed>
					{/* bord de table au premier plan du reflet */}
					<rect x={-300} y={1390} width={1680} height={900} fill="#3a2414" />
					<rect x={-300} y={1390} width={1680} height={22} fill="#6b4126" />
				</g>
				{/* teinte froide de la vitre + reflets */}
				<rect x={-300} y={-300} width={1680} height={2520} fill="#0c1640" opacity={0.18} />
				<rect x={-300} y={-300} width={1680} height={2520} fill="url(#glassSheen)" />
				<path d="M 80 -300 L 260 -300 L -60 2220 L -240 2220 Z" fill="#fff" opacity={0.05} />
				{/* gouttes sur la vitre */}
				{drops.map((d, i) => {
					const y = d.speed ? (d.y + frame * d.speed) % 2000 : d.y;
					return (
						<g key={i} opacity={0.5}>
							{d.speed > 0 && <line x1={d.x} y1={y - d.len} x2={d.x} y2={y} stroke="#cfe0ff" strokeWidth={2} opacity={0.35} />}
							<ellipse cx={d.x} cy={y} rx={d.r * 0.8} ry={d.r} fill="#cfe0ff" opacity={0.25} />
							<circle cx={d.x - d.r * 0.25} cy={y - d.r * 0.3} r={d.r * 0.25} fill="#fff" opacity={0.6} />
						</g>
					);
				})}
				{/* montant de fenêtre */}
				<rect x={-300} y={-300} width={330} height={2520} fill="#2a1712" />
			</Layer>
		</svg>
	);
};
