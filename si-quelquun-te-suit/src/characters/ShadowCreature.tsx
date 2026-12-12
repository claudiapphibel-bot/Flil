import React from 'react';
import {StrangerBody, StrangerPose} from './Stranger';

export const SHADOW_INK = '#040407';

/**
 * Ombre étrangère dressée : la silhouette du manteau de l'inconnu, noire, indépendante.
 * Même rig que l'inconnu, donc même forme que son ombre au sol.
 * rise 0 → couchée au sol (aplatie), 1 → dressée.
 */
export const ShadowCreature: React.FC<{
	pose: StrangerPose;
	rise: number;
	eyes?: number;
	haloId?: string;
}> = ({pose, rise, eyes = 0, haloId}) => {
	const sy = Math.max(0.02, rise);
	return (
		<g transform={`scale(1 ${sy})`} filter={haloId ? `url(#${haloId})` : undefined}>
			<StrangerBody pose={{...pose, eyeGlow: eyes}} ink={SHADOW_INK} eyes="#c9d3dc" />
		</g>
	);
};

/** Filtre de bord fumeux, à placer une fois dans <defs>. */
export const CreatureHaloDefs: React.FC<{id: string; frame: number}> = ({id, frame}) => (
	<filter id={id} x="-30%" y="-30%" width="160%" height="160%">
		<feTurbulence type="fractalNoise" baseFrequency={0.035 + Math.sin(frame / 20) * 0.004} numOctaves={2} seed={7} result="n" />
		<feDisplacementMap in="SourceGraphic" in2="n" scale={7} xChannelSelector="R" yChannelSelector="G" result="d" />
		<feGaussianBlur in="d" stdDeviation={6} result="glow" />
		<feColorMatrix in="glow" type="matrix" values="0 0 0 0 0.25  0 0 0 0 0.05  0 0 0 0 0.12  0 0 0 0.55 0" result="tint" />
		<feMerge>
			<feMergeNode in="tint" />
			<feMergeNode in="d" />
		</feMerge>
	</filter>
);
