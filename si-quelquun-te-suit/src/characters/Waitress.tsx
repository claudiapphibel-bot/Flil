import React from 'react';
import {Pt, rad, wobble} from '../lib/math';
import {walkLegs} from '../lib/walk';
import {ik2} from '../lib/math';
import {armPoints, armToTarget, Brow, Eye, Limb, Mouth} from './parts';
import {blinkAt} from './Heroine';

/** Serveuse : chemise crème, tablier bordeaux, chignon. */
const C = {
	skin: '#e2b48d',
	skinShade: '#c39270',
	hair: '#5b2c1d',
	shirt: '#efe5d0',
	shirtShade: '#d6c8ad',
	apron: '#6f1d2f',
	apronShade: '#541523',
	pants: '#25232a',
	shoe: '#1b1a1e',
};

const LEGS = {thigh: 90, shin: 90, step: 110, hipH: 170};

export type WaitressPose = {
	frame: number;
	d: number;
	settle: number;
	walkAmp: number;
	headTurn: number;
	headTilt: number;
	look: Pt;
	brows: number;
	eyeOpen: number;
	mouthOpen: number;
	smile: number;
	/** cible de la main avant (tasse, geste) ; sinon bras le long du corps */
	handTarget?: Pt;
	armBack?: {a: number; b: number};
	holdCup?: boolean;
	lean: number;
};

export const waitressPose = (p: Partial<WaitressPose> & {frame: number}): WaitressPose => ({
	d: 0,
	settle: 1,
	walkAmp: 0,
	headTurn: 0.4,
	headTilt: 0,
	look: {x: 0.5, y: 0},
	brows: 0.1,
	eyeOpen: 1,
	mouthOpen: 0,
	smile: 0.4,
	lean: 0,
	...p,
});

export const WaitressBody: React.FC<{pose: WaitressPose}> = ({pose}) => {
	const walk = walkLegs(pose.d, LEGS, pose.settle, -pose.settle * 4);
	const hip = walk.hip;
	const t = pose.frame / 30;
	const breath = Math.sin(t * Math.PI * 2 * 0.25);
	const ln = rad(pose.lean);
	const shoulder = {x: hip.x + 4 + Math.sin(ln) * 124, y: hip.y - Math.cos(ln) * 124 + breath};
	const H = {x: shoulder.x + 6 + pose.headTilt * 0.4, y: shoulder.y - 62};
	const shF = {x: shoulder.x + 8, y: shoulder.y + 10};
	const shB = {x: shoulder.x - 16, y: shoulder.y + 8};
	const swing = Math.cos(Math.PI * walk.phase) * 0.35 * pose.walkAmp;
	const armF = pose.handTarget ? armToTarget(shF, pose.handTarget, 72, 68) : armPoints(shF, 72, 66, swing + ln, rad(14));
	const aB = pose.armBack ?? {a: -swing * 57, b: 18};
	const armB = armPoints(shB, 72, 66, rad(aB.a) + ln, rad(aB.b));
	const turn = pose.headTurn;
	const fx = H.x + turn * 16;
	const sp = 19 * (1 - 0.3 * Math.abs(turn));
	const open = blinkAt(pose.frame, 11) * pose.eyeOpen;
	const sway = wobble(t * 1.5, 9) * 2;

	return (
		<g>
			<circle cx={H.x - 30 - turn * 6} cy={H.y - 34} r={22} fill={C.hair} />
			<Limb a={shB} b={armB.elbow} c={armB.hand} width={19} color={C.shirtShade} />
			<circle cx={armB.hand.x} cy={armB.hand.y + 4} r={9} fill={C.skinShade} />
			{walk.feet.map((f, i) => {
				const hx = hip.x + (i ? 5 : -5);
				const knee = ik2({x: hx, y: hip.y}, f.foot, LEGS.thigh, LEGS.shin, 1);
				return (
					<g key={i}>
						<Limb a={{x: hx, y: hip.y}} b={knee} c={{x: f.foot.x, y: f.foot.y - 8}} width={24} width2={21} color={C.pants} />
						<path
							d={`M ${f.foot.x - 14} ${f.foot.y} q 0 -14 14 -14 q 20 2 24 10 q 2 4 -4 4 z`}
							fill={C.shoe}
							transform={`rotate(${-f.toeLift * 40} ${f.foot.x} ${f.foot.y})`}
						/>
					</g>
				);
			})}
			{/* chemise */}
			<path
				d={`M ${shoulder.x - 32} ${shoulder.y + 4} Q ${shoulder.x - 36} ${hip.y - 30} ${hip.x - 34} ${hip.y + 6} L ${hip.x + 36} ${hip.y + 6} Q ${shoulder.x + 38} ${hip.y - 30} ${shoulder.x + 30} ${shoulder.y + 4} Q ${shoulder.x} ${shoulder.y - 10} ${shoulder.x - 32} ${shoulder.y + 4} Z`}
				fill={C.shirt}
			/>
			{/* tablier bordeaux */}
			<path
				d={`M ${hip.x - 30} ${hip.y - 44} L ${hip.x + 32} ${hip.y - 46} L ${hip.x + 40 + sway} ${hip.y + 62} Q ${hip.x + 4} ${hip.y + 68} ${hip.x - 36 + sway} ${hip.y + 62} Z`}
				fill={C.apron}
			/>
			<path d={`M ${hip.x - 32} ${hip.y - 44} L ${hip.x + 34} ${hip.y - 46}`} stroke={C.apronShade} strokeWidth={8} />
			<path d={`M ${shoulder.x - 12} ${shoulder.y + 10} L ${hip.x - 22} ${hip.y - 44} M ${shoulder.x + 16} ${shoulder.y + 10} L ${hip.x + 24} ${hip.y - 46}`} stroke={C.apron} strokeWidth={6} />
			<rect x={shoulder.x - 6} y={shoulder.y - 16} width={14} height={20} rx={5} fill={C.skinShade} />
			{/* tête */}
			<ellipse cx={H.x} cy={H.y} rx={44} ry={50} fill={C.skin} />
			<path d={`M ${H.x - 46} ${H.y - 2} Q ${H.x - 44} ${H.y - 56} ${H.x + 2} ${H.y - 54} Q ${H.x + 44} ${H.y - 52} ${H.x + 46} ${H.y - 8} Q ${H.x + 20} ${H.y - 38} ${H.x - 46} ${H.y - 2} Z`} fill={C.hair} />
			<Eye x={fx - sp} y={H.y + 4} rx={9.5} ry={12} look={pose.look} open={open} lid="#4a2a1a" />
			<Eye x={fx + sp} y={H.y + 4} rx={9.5} ry={12} look={pose.look} open={open} lid="#4a2a1a" />
			<Brow x={fx - sp} y={H.y - 15} w={16} worry={pose.brows} inner={1} color={C.hair} />
			<Brow x={fx + sp} y={H.y - 15} w={16} worry={pose.brows} inner={-1} color={C.hair} />
			<path d={`M ${fx + turn * 8} ${H.y + 10} q 5 8 -2 11`} stroke={C.skinShade} strokeWidth={3} fill="none" strokeLinecap="round" />
			<Mouth x={fx + turn * 5} y={H.y + 30} w={16} open={pose.mouthOpen} smile={pose.smile} />
			{/* bras avant */}
			<Limb a={shF} b={armF.elbow} c={armF.hand} width={20} width2={18} color={C.shirt} />
			<circle cx={armF.hand.x} cy={armF.hand.y} r={9.5} fill={C.skin} />
		</g>
	);
};

export const waitressHand = (pose: WaitressPose): Pt | null => pose.handTarget ?? null;
