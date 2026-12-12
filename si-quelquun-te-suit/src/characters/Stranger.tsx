import React from 'react';
import {ik2, Pt, rad, wobble} from '../lib/math';
import {LegSpec, walkLegs} from '../lib/walk';
import {armPoints, armToTarget, Limb} from './parts';

/** Inconnu : grand et mince, long manteau gris, pantalon noir, visage peu visible. */
export const STRANGER_LEGS: LegSpec = {thigh: 116, shin: 116, step: 138, hipH: 220};

export const STRANGER_COLORS = {
	skin: '#8b847e',
	face: '#3a3a40',
	hair: '#111116',
	coat: '#7b7e86',
	coatShade: '#5a5d65',
	coatHi: '#9a9da5',
	pants: '#141519',
	shoe: '#0b0b0e',
};

export type StrangerPose = {
	frame: number;
	d: number;
	settle: number;
	walkAmp: number;
	headTilt: number; // + regarde vers le bas
	headTurn: number; // 0 face, 1 profil avant
	eyeGlow: number; // 0–1 reflets des yeux
	/** cible de la main avant (coordonnées locales) : la main s'y pose exactement */
	handTarget?: Pt;
	lean: number;
	/** longueur des doigts (créature) */
	claws: number;
};

export const strangerPose = (p: Partial<StrangerPose> & {frame: number}): StrangerPose => ({
	d: 0,
	settle: 1,
	walkAmp: 0,
	headTilt: 0,
	headTurn: 0.4,
	eyeGlow: 0.6,
	lean: 0,
	claws: 0,
	...p,
});

export const strangerRig = (pose: StrangerPose) => {
	const L = STRANGER_LEGS;
	const walk = walkLegs(pose.d, L, pose.settle, -pose.settle * 4);
	const hip = walk.hip;
	const feet = walk.feet.map((f, i) => ({
		...f,
		hipX: hip.x + (i === 0 ? -4 : 4),
		knee: ik2({x: hip.x + (i === 0 ? -4 : 4), y: hip.y}, f.foot, L.thigh, L.shin, 1),
	}));
	const breath = Math.sin((pose.frame / 30) * Math.PI * 2 * 0.2);
	const lean = rad(pose.lean + 2);
	const torso = 168;
	const shoulder: Pt = {x: hip.x + Math.sin(lean) * torso, y: hip.y - Math.cos(lean) * torso + breath};
	const head: Pt = {x: shoulder.x + 4 + Math.sin(rad(pose.headTilt)) * 16, y: shoulder.y - 50 + Math.abs(pose.headTilt) * 0.15};
	const swing = Math.cos(Math.PI * walk.phase) * 0.3 * pose.walkAmp;
	const shF: Pt = {x: shoulder.x + 6, y: shoulder.y + 10};
	const shB: Pt = {x: shoulder.x - 14, y: shoulder.y + 8};
	const armF = pose.handTarget
		? armToTarget(shF, pose.handTarget, 84, 84)
		: armPoints(shF, 84, 80, swing + rad(pose.lean), rad(10));
	const armB = armPoints(shB, 84, 80, -swing + rad(pose.lean), rad(8));
	return {hip, feet, shoulder, head, shF, shB, armF, armB, phase: walk.phase};
};

type Props = {pose: StrangerPose; ink?: string; eyes?: string; part?: 'all' | 'body' | 'arm'};

export const StrangerBody: React.FC<Props> = ({pose, ink, eyes, part = 'all'}) => {
	const r = strangerRig(pose);
	const c = (k: keyof typeof STRANGER_COLORS) => ink ?? STRANGER_COLORS[k];
	const t = pose.frame / 30;
	const sway = Math.sin(Math.PI * r.phase) * 6 * pose.walkAmp + wobble(t, 5) * 3;
	const hemY = r.hip.y + 128;
	const H = r.head;
	const [back, front] = r.feet;
	const eyeColor = eyes ?? '#d9e2ea';
	const fx = H.x + pose.headTurn * 10;
	const handDir = Math.atan2(r.armF.hand.y - r.armF.elbow.y, r.armF.hand.x - r.armF.elbow.x);

	const arm = (
		<g>
			<Limb a={r.shF} b={r.armF.elbow} c={r.armF.hand} width={21} width2={19} color={c('coat')} />
			<g transform={`translate(${r.armF.hand.x} ${r.armF.hand.y}) rotate(${(handDir * 180) / Math.PI})`}>
				<ellipse cx={4} cy={0} rx={12} ry={8} fill={ink ?? '#77706a'} />
				{pose.claws > 0 &&
					[-6, -2, 2, 6].map((o, i) => (
						<path
							key={i}
							d={`M 10 ${o} q ${14 * pose.claws} ${o * 0.6} ${22 * pose.claws} ${o * 0.4 + 10 * pose.claws}`}
							stroke={ink ?? '#77706a'}
							strokeWidth={4.5 - i * 0.4}
							strokeLinecap="round"
							fill="none"
						/>
					))}
			</g>
		</g>
	);
	if (part === 'arm') return arm;
	return (
		<g>
			<Limb a={r.shB} b={r.armB.elbow} c={r.armB.hand} width={20} width2={18} color={c('coatShade')} />
			<ellipse cx={r.armB.hand.x} cy={r.armB.hand.y + 6} rx={8} ry={11} fill={ink ?? '#6f6964'} />
			<Limb a={{x: back.hipX, y: r.hip.y}} b={back.knee} c={{x: back.foot.x, y: back.foot.y - 8}} width={21} width2={19} color={c('pants')} />
			<path
				d={`M ${back.foot.x - 16} ${back.foot.y} q 0 -16 16 -16 q 22 2 28 12 q 2 4 -4 4 z`}
				fill={c('shoe')}
				transform={`rotate(${-back.toeLift * 40} ${back.foot.x} ${back.foot.y})`}
			/>
			<Limb a={{x: front.hipX, y: r.hip.y}} b={front.knee} c={{x: front.foot.x, y: front.foot.y - 8}} width={21} width2={19} color={c('pants')} />
			<path
				d={`M ${front.foot.x - 16} ${front.foot.y} q 0 -16 16 -16 q 22 2 28 12 q 2 4 -4 4 z`}
				fill={c('shoe')}
				transform={`rotate(${-front.toeLift * 40} ${front.foot.x} ${front.foot.y})`}
			/>
			{/* long manteau gris */}
			<path
				d={`M ${r.shoulder.x - 30} ${r.shoulder.y}
					Q ${r.shoulder.x - 36} ${r.hip.y} ${r.hip.x - 46 + sway} ${hemY}
					L ${r.hip.x + 44 + sway * 1.2} ${hemY - 6}
					Q ${r.shoulder.x + 36} ${r.hip.y} ${r.shoulder.x + 28} ${r.shoulder.y}
					Q ${r.shoulder.x} ${r.shoulder.y - 10} ${r.shoulder.x - 30} ${r.shoulder.y} Z`}
				fill={c('coat')}
			/>
			{!ink && (
				<>
					<path
						d={`M ${r.shoulder.x + 2} ${r.shoulder.y + 14} Q ${r.hip.x + 8} ${r.hip.y} ${r.hip.x + 6 + sway} ${hemY - 3}`}
						stroke={STRANGER_COLORS.coatShade}
						strokeWidth={4}
						fill="none"
					/>
					<path
						d={`M ${r.shoulder.x - 26} ${r.shoulder.y + 10} Q ${r.shoulder.x - 32} ${r.hip.y} ${r.hip.x - 42 + sway} ${hemY - 2} L ${r.hip.x - 24 + sway} ${hemY - 2} Q ${r.shoulder.x - 14} ${r.hip.y} ${r.shoulder.x - 10} ${r.shoulder.y + 12} Z`}
						fill={STRANGER_COLORS.coatShade}
						opacity={0.8}
					/>
					<path
						d={`M ${r.hip.x - 34} ${r.hip.y - 18} L ${r.hip.x + 34} ${r.hip.y - 22}`}
						stroke={STRANGER_COLORS.coatShade}
						strokeWidth={7}
					/>
				</>
			)}
			{/* col relevé */}
			<path
				d={`M ${r.shoulder.x - 26} ${r.shoulder.y + 4} L ${r.shoulder.x - 18} ${r.shoulder.y - 34} L ${r.shoulder.x + 2} ${r.shoulder.y - 12} L ${r.shoulder.x + 24} ${r.shoulder.y - 34} L ${r.shoulder.x + 26} ${r.shoulder.y + 4} Z`}
				fill={c('coatShade')}
			/>
			{/* tête : visage dans l'ombre */}
			<g transform={`rotate(${pose.headTilt * 0.5} ${r.shoulder.x} ${r.shoulder.y - 20})`}>
				<ellipse cx={H.x} cy={H.y} rx={31} ry={38} fill={c('skin')} />
				<ellipse cx={H.x + pose.headTurn * 4} cy={H.y + 2} rx={29} ry={34} fill={ink ?? STRANGER_COLORS.face} opacity={ink ? 1 : 0.85} />
				<path
					d={`M ${H.x - 33} ${H.y - 6} Q ${H.x - 34} ${H.y - 44} ${H.x} ${H.y - 42} Q ${H.x + 32} ${H.y - 42} ${H.x + 33} ${H.y - 10} Q ${H.x + 8} ${H.y - 24} ${H.x - 33} ${H.y - 6} Z`}
					fill={c('hair')}
				/>
				{pose.eyeGlow > 0 && (
					<g opacity={pose.eyeGlow}>
						<ellipse cx={fx - 9} cy={H.y + 4 + pose.headTilt * 0.12} rx={4} ry={2.2} fill={eyeColor} />
						<ellipse cx={fx + 11} cy={H.y + 4 + pose.headTilt * 0.12} rx={4} ry={2.2} fill={eyeColor} />
					</g>
				)}
			</g>
			{part === 'all' && arm}
		</g>
	);
};
