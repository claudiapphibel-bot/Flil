import React from 'react';
import {HeroineBody, HeroinePose, heroineShoulderTop, SEAT_H} from '../characters/Heroine';
import {Placed} from '../characters/Placed';
import {CreatureHaloDefs, SHADOW_INK} from '../characters/ShadowCreature';
import {StrangerBody, StrangerPose} from '../characters/Stranger';
import {WaitressBody, WaitressPose} from '../characters/Waitress';
import {CastShadow, SHADOW_COLOR, ShadowBlurDefs} from '../effects/CastShadow';
import {Pt} from '../lib/math';
import {Cam, Layer} from '../sets/camera';
import {CAFE, CafeCustomers, CafeRoom, Chair, CounterFront, Cup, PendantGlow, PendantLamp, SmallTable} from '../sets/Cafe';

export type Placement = {x: number; feet: number; scale: number; facing: 1 | -1};

/** Convertit un point local d'un personnage placé vers le repère monde, puis vers le repère local d'un autre. */
export const toWorld = (p: Pt, pl: Placement): Pt => ({x: pl.x + pl.facing * pl.scale * p.x, y: pl.feet + pl.scale * p.y});
export const toLocal = (p: Pt, pl: Placement): Pt => ({x: (p.x - pl.x) / (pl.facing * pl.scale), y: (p.y - pl.feet) / pl.scale});

/** Placements fixes du café (continuité d'un plan à l'autre). */
export const SEATED: Placement = {x: CAFE.chairX - 4 - 22 * 1.15, feet: CAFE.feetY, scale: 1.15, facing: -1};
export const CREATURE_SIDE: Placement = {x: 830, feet: 1625, scale: 1.15, facing: -1};
export const WAITRESS_FRONT: Placement = {x: 330, feet: 1640, scale: 1.12, facing: 1};

/** Point de contact de la main : épaule gauche de l'héroïne (vue de côté). */
export const SIDE_SHOULDER_DX = -14;

export const CafeShot: React.FC<{
	frame: number;
	cam: Cam;
	doorOpen?: number;
	outside?: React.ReactNode;
	heroine?: {pl: Placement; pose: HeroinePose; shadow?: {kx: number; sy: number; opacity?: number}};
	/** ombre étrangère au sol (seuil) — calque séparé */
	foreign?: {pl: Placement; pose: StrangerPose; kx: number; sy: number; dx?: number; opacity: number};
	/** très bref double contour (superposition cachée) */
	doubleContour?: number;
	waitress?: {pl: Placement; pose: WaitressPose; behindCounter: boolean};
	creature?: {pose: StrangerPose; rise: number; reach: number; pl: Placement};
	cup?: {pos: Pt; steam: number};
	showTable?: boolean;
	showChair?: boolean;
	customers?: boolean;
	/** dernier filet d'ombre aspiré (insert sous la table) */
	wisp?: number;
	children?: React.ReactNode;
}> = ({frame, cam, doorOpen = 0, outside, heroine, foreign, doubleContour = 0, waitress, creature, cup, showTable = true, showChair = true, customers = true, wisp = 0, children}) => {
	const hShoulder = heroine && creature ? toWorld(heroineShoulderTop(heroine.pose, SIDE_SHOULDER_DX), heroine.pl) : null;
	const creaturePose: StrangerPose | null =
		creature && hShoulder
			? {
					...creature.pose,
					handTarget:
						creature.reach > 0
							? (() => {
									const target = toLocal(hShoulder, creature.pl);
									const rest = {x: 40, y: -150};
									return {x: rest.x + (target.x - rest.x) * creature.reach, y: rest.y + (target.y - rest.y) * creature.reach};
								})()
							: undefined,
				}
			: creature
				? creature.pose
				: null;
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
			<defs>
				<ShadowBlurDefs id="cafeShadowBlur" amount={2.4} />
				<CreatureHaloDefs id="creatureHalo" frame={frame} />
				<filter id="contour" x="-20%" y="-20%" width="140%" height="140%">
					<feMorphology in="SourceAlpha" operator="dilate" radius={4} result="dil" />
					<feComposite in="dil" in2="SourceAlpha" operator="out" result="ring" />
					<feFlood floodColor="#000000" />
					<feComposite in2="ring" operator="in" />
				</filter>
			</defs>
			<Layer cam={cam}>
				<CafeRoom frame={frame} doorOpen={doorOpen} outside={outside} />
				<PendantLamp x={CAFE.lampX} y={CAFE.lampY} frame={frame} />
				{waitress?.behindCounter && (
					<Placed x={waitress.pl.x} y={waitress.pl.feet} scale={waitress.pl.scale} facing={waitress.pl.facing}>
						<WaitressBody pose={waitress.pose} />
					</Placed>
				)}
				<CounterFront />
				{customers && <CafeCustomers frame={frame} />}
				{/* ombres non humaines : table et chaise (restent toujours) */}
				{showTable && <ellipse cx={CAFE.tableX + 20} cy={CAFE.feetY + 8} rx={110} ry={20} fill={SHADOW_COLOR} opacity={0.35} />}
				{showChair && <ellipse cx={CAFE.chairX + 20} cy={CAFE.feetY + 10} rx={80} ry={14} fill={SHADOW_COLOR} opacity={0.3} />}
				{/* CALQUE OMBRE HÉROÏNE (une seule silhouette au sol) */}
				{heroine?.shadow && (heroine.shadow.opacity ?? 1) > 0.001 && (
					<g id="ombre-heroine-cafe">
						<Placed x={heroine.pl.x} y={heroine.pl.feet} scale={heroine.pl.scale} facing={heroine.pl.facing}>
							<CastShadow kx={heroine.shadow.kx * heroine.pl.facing} sy={heroine.shadow.sy} opacity={0.84 * (heroine.shadow.opacity ?? 1)} blurId="cafeShadowBlur">
								<HeroineBody pose={heroine.pose} ink={SHADOW_COLOR} />
							</CastShadow>
						</Placed>
					</g>
				)}
				{/* CALQUE OMBRE ÉTRANGÈRE (seuil : glisse et se superpose) */}
				{foreign && foreign.opacity > 0.001 && (
					<g id="ombre-etrangere-seuil">
						<Placed x={foreign.pl.x} y={foreign.pl.feet} scale={foreign.pl.scale} facing={foreign.pl.facing}>
							<CastShadow kx={foreign.kx * foreign.pl.facing} sy={foreign.sy} dx={foreign.dx} opacity={0.88 * foreign.opacity} blurId="cafeShadowBlur">
								<StrangerBody pose={foreign.pose} ink={SHADOW_COLOR} />
							</CastShadow>
						</Placed>
					</g>
				)}
				{/* double contour : bord de la silhouette cachée sous l'ombre de l'héroïne */}
				{heroine?.shadow && doubleContour > 0 && (
					<g opacity={doubleContour}>
						<Placed x={heroine.pl.x + 4} y={heroine.pl.feet} scale={heroine.pl.scale * 1.04} facing={heroine.pl.facing}>
							<CastShadow kx={heroine.shadow.kx * heroine.pl.facing + 0.06} sy={heroine.shadow.sy * 1.12} opacity={1}>
								<g filter="url(#contour)">
									<StrangerBody pose={{frame, d: 0, settle: 1, walkAmp: 0, headTilt: 0, headTurn: 0.4, eyeGlow: 0, lean: -6, claws: 0}} ink="#000" />
								</g>
							</CastShadow>
						</Placed>
					</g>
				)}
				{wisp > 0 && heroine && (
					<g opacity={wisp * 0.75} filter="url(#cafeShadowBlur)">
						<path
							d={`M ${heroine.pl.x - 70} ${heroine.pl.feet + 30} Q ${heroine.pl.x + 40} ${heroine.pl.feet + 10 - (1 - wisp) * 60} ${heroine.pl.x + 120} ${heroine.pl.feet - 40 - (1 - wisp) * 160} L ${heroine.pl.x + 140} ${heroine.pl.feet - 60 - (1 - wisp) * 160} Q ${heroine.pl.x + 50} ${heroine.pl.feet - 10} ${heroine.pl.x - 60} ${heroine.pl.feet + 50} Z`}
							fill={SHADOW_COLOR}
						/>
					</g>
				)}
				{showTable && <SmallTable x={CAFE.tableX} top={CAFE.tableTop} feet={CAFE.feetY} />}
				{cup && <Cup x={cup.pos.x} y={cup.pos.y} frame={frame} steam={cup.steam} scale={1.05} />}
				{/* créature : corps derrière la chaise */}
				{creature && creaturePose && creature.rise > 0.001 && (
					<g transform={`translate(0 ${creature.pl.feet}) scale(1 ${Math.max(0.02, creature.rise)}) translate(0 ${-creature.pl.feet})`} filter="url(#creatureHalo)">
						<Placed x={creature.pl.x} y={creature.pl.feet} scale={creature.pl.scale} facing={creature.pl.facing}>
							<StrangerBody pose={creaturePose} ink={SHADOW_INK} part="body" eyes="#c9d3dc" />
						</Placed>
					</g>
				)}
				{showChair && <Chair x={CAFE.chairX} feet={CAFE.feetY} scale={1.15} seatH={SEAT_H} />}
				{heroine && (
					<Placed x={heroine.pl.x} y={heroine.pl.feet} scale={heroine.pl.scale} facing={heroine.pl.facing}>
						<HeroineBody pose={heroine.pose} />
					</Placed>
				)}
				{/* créature : bras posé sur l'épaule (au-dessus de l'héroïne) */}
				{creature && creaturePose && creature.rise > 0.999 && creature.reach > 0 && (
					<g filter="url(#creatureHalo)">
						<Placed x={creature.pl.x} y={creature.pl.feet} scale={creature.pl.scale} facing={creature.pl.facing}>
							<StrangerBody pose={creaturePose} ink={SHADOW_INK} part="arm" />
						</Placed>
					</g>
				)}
				{heroine && creature && creature.reach > 0 && (
					<Placed x={heroine.pl.x} y={heroine.pl.feet} scale={heroine.pl.scale} facing={heroine.pl.facing}>
						<HeroineBody pose={heroine.pose} part="head" />
					</Placed>
				)}
				{waitress && !waitress.behindCounter && (
					<Placed x={waitress.pl.x} y={waitress.pl.feet} scale={waitress.pl.scale} facing={waitress.pl.facing}>
						<WaitressBody pose={waitress.pose} />
					</Placed>
				)}
				{children}
				<PendantGlow x={CAFE.lampX} y={CAFE.lampY} floorY={CAFE.feetY} frame={frame} />
				<PendantGlow x={1400} y={500} floorY={1500} frame={frame + 40} />
			</Layer>
		</svg>
	);
};
