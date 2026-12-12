import React from 'react';
import {wobble} from '../lib/math';
import {blinkAt} from './Heroine';

/** Client assis, vu au-dessus de la table : lit un journal ou consulte son téléphone. */
export const Customer: React.FC<{
	frame: number;
	top: string;
	hair: string;
	skin: string;
	action: 'journal' | 'telephone';
	seed: number;
	facing?: 1 | -1;
}> = ({frame, top, hair, skin, action, seed, facing = 1}) => {
	const t = frame / 30;
	const breath = Math.sin(t * 1.6 + seed) * 1.5;
	const nod = wobble(t * 0.6, seed) * 3;
	const open = blinkAt(frame, seed);
	const page = action === 'journal' ? Math.max(0, Math.sin(t * 0.5 + seed)) ** 8 : 0;
	return (
		<g transform={`scale(${facing} 1)`}>
			<path d={`M -46 0 Q -48 -70 -30 -96 Q 0 -${110 + breath} 30 -96 Q 48 -70 46 0 Z`} fill={top} />
			<rect x={-7} y={-112} width={14} height={18} rx={5} fill={skin} />
			<g transform={`rotate(${nod} 0 -110)`}>
				<ellipse cx={4} cy={-150} rx={34} ry={38} fill={skin} />
				<path d="M -32 -148 Q -36 -192 4 -190 Q 40 -190 38 -152 Q 20 -176 -32 -148 Z" fill={hair} />
				<g transform={`translate(14 -146) scale(1 ${Math.max(0.1, open)})`}>
					<ellipse cx={-8} cy={0} rx={4} ry={5} fill="#1b130f" />
					<ellipse cx={10} cy={0} rx={4} ry={5} fill="#1b130f" />
				</g>
				<path d="M 8 -126 q 6 2 12 0" stroke="#5a2a22" strokeWidth={3} fill="none" strokeLinecap="round" />
			</g>
			{action === 'journal' ? (
				<g transform={`translate(30 -40) rotate(-8)`}>
					<rect x={-10} y={-44} width={64} height={52} fill="#e8e1d0" />
					<rect x={-10 + page * 30} y={-44} width={34 - page * 30} height={52} fill="#d7cfbb" />
					{[0, 1, 2, 3, 4].map((i) => (
						<rect key={i} x={-2} y={-36 + i * 9} width={40} height={3} fill="#9a927f" />
					))}
					<circle cx={-12} cy={4} r={9} fill={skin} />
				</g>
			) : (
				<g transform="translate(32 -30)">
					<rect x={-10} y={-28} width={22} height={38} rx={4} fill="#121218" />
					<rect x={-7} y={-24} width={16} height={30} rx={2} fill="#8fd0ff" opacity={0.85} />
					<circle cx={0} cy={10} r={9} fill={skin} />
					<ellipse cx={-30} cy={-40} rx={46} ry={46} fill="#8fd0ff" opacity={0.08} />
				</g>
			)}
		</g>
	);
};
