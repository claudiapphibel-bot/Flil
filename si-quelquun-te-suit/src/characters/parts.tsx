import React from 'react';
import {clamp, Pt} from '../lib/math';

/** Segment de membre arrondi (bras, jambe) : deux tronçons épais. */
export const Limb: React.FC<{
	a: Pt;
	b: Pt;
	c: Pt;
	width: number;
	width2?: number;
	color: string;
}> = ({a, b, c, width, width2, color}) => (
	<g>
		<line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={color} strokeWidth={width} strokeLinecap="round" />
		<line x1={b.x} y1={b.y} x2={c.x} y2={c.y} stroke={color} strokeWidth={width2 ?? width} strokeLinecap="round" />
	</g>
);

/** Bras : angle a depuis la verticale (positif = vers l'avant), coude b. */
export const armPoints = (shoulder: Pt, upper: number, fore: number, a: number, b: number) => {
	const elbow = {x: shoulder.x + upper * Math.sin(a), y: shoulder.y + upper * Math.cos(a)};
	const hand = {x: elbow.x + fore * Math.sin(a + b), y: elbow.y + fore * Math.cos(a + b)};
	return {elbow, hand};
};

/** Bras par cinématique inverse vers une cible (coude vers le bas). */
export const armToTarget = (shoulder: Pt, target: Pt, upper: number, fore: number) => {
	const dx = target.x - shoulder.x;
	const dy = target.y - shoulder.y;
	const d = clamp(Math.hypot(dx, dy), 1, upper + fore - 0.01);
	const base = Math.atan2(dy, dx);
	const alpha = Math.acos(clamp((upper * upper + d * d - fore * fore) / (2 * upper * d), -1, 1));
	const ang = base + alpha;
	const elbow = {x: shoulder.x + upper * Math.cos(ang), y: shoulder.y + upper * Math.sin(ang)};
	const reach = Math.min(Math.hypot(dx, dy), upper + fore);
	const hand = {x: shoulder.x + (dx / (Math.hypot(dx, dy) || 1)) * reach, y: shoulder.y + (dy / (Math.hypot(dx, dy) || 1)) * reach};
	return {elbow, hand};
};

/** Œil cartoon : blanc, pupille, reflet ; paupière pour le clignement. */
export const Eye: React.FC<{
	x: number;
	y: number;
	rx: number;
	ry: number;
	look: Pt;
	open: number; // 0 fermé – 1 ouvert – >1 écarquillé
	pupil?: number;
	lid?: string;
	ink?: string;
}> = ({x, y, rx, ry, look, open, pupil = 0.5, lid = '#3a2418', ink}) => {
	if (ink) return null;
	const o = clamp(open, 0.06, 1.35);
	const pr = rx * pupil * (o > 1 ? 0.85 : 1);
	return (
		<g transform={`translate(${x} ${y})`}>
			<g transform={`scale(1 ${o})`}>
				<ellipse rx={rx} ry={ry} fill="#fbf7ef" />
				<circle cx={look.x * rx * 0.45} cy={look.y * ry * 0.4} r={pr} fill="#1b130f" />
				<circle cx={look.x * rx * 0.45 + pr * 0.35} cy={look.y * ry * 0.4 - pr * 0.4} r={pr * 0.32} fill="#fff" />
			</g>
			{/* ligne de paupière supérieure */}
			<path
				d={`M ${-rx - 1} ${-ry * o * 0.35} Q 0 ${-ry * o * 1.25} ${rx + 1} ${-ry * o * 0.35}`}
				stroke={lid}
				strokeWidth={3.2}
				fill="none"
				strokeLinecap="round"
			/>
		</g>
	);
};

/** Sourcil : worry 0 calme → 1 inquiet (extrémité intérieure relevée). */
export const Brow: React.FC<{x: number; y: number; w: number; worry: number; inner: 1 | -1; color: string; ink?: string}> = ({
	x,
	y,
	w,
	worry,
	inner,
	color,
	ink,
}) => {
	if (ink) return null;
	const ox = x - inner * w * 0.5;
	const ix = x + inner * w * 0.5;
	const oy = y + worry * 3;
	const iy = y - worry * 10;
	return (
		<path
			d={`M ${ox} ${oy} Q ${x} ${y - 5 - worry * 2} ${ix} ${iy}`}
			stroke={color}
			strokeWidth={5.5}
			strokeLinecap="round"
			fill="none"
		/>
	);
};

/** Bouche : open 0–1, smile −1 (inquiète) à 1. */
export const Mouth: React.FC<{x: number; y: number; w: number; open: number; smile: number; ink?: string}> = ({
	x,
	y,
	w,
	open,
	smile,
	ink,
}) => {
	if (ink) return null;
	if (open > 0.08) {
		return <ellipse cx={x} cy={y + open * 3} rx={w * (0.38 + open * 0.1)} ry={3 + open * 9} fill="#4a1c1c" />;
	}
	return (
		<path
			d={`M ${x - w / 2} ${y} Q ${x} ${y + smile * 7} ${x + w / 2} ${y}`}
			stroke="#5a2a22"
			strokeWidth={3.5}
			strokeLinecap="round"
			fill="none"
		/>
	);
};
