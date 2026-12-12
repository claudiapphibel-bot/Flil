import React, {useMemo} from 'react';
import {Customer} from '../characters/Customer';
import {Placed} from '../characters/Placed';
import {Rain} from '../effects/Rain';
import {seeded} from '../lib/math';

/** Repères du décor « café » (coordonnées monde intérieures). */
export const CAFE = {
	floor: 1300, // pied du mur du fond
	door: [60, 300] as const,
	win: {x0: 340, x1: 1040, y0: 340, y1: 1230},
	counter: {x0: 1180, x1: 2050, top: 1120, base: 1420},
	tableX: 470, // table de l'héroïne
	tableTop: 1478,
	chairX: 712,
	feetY: 1660, // profondeur de la table de l'héroïne
	lampX: 640, // lampe suspendue au-dessus de la table : source principale
	lampY: 560,
	waitressFeet: 1400,
};

/** Rue vue à travers la vitre (fond, bokeh, pluie). Les personnages extérieurs sont passés en enfants. */
export const OutsideView: React.FC<{frame: number; children?: React.ReactNode; x0: number; x1: number; y0: number; y1: number; id: string}> = ({
	frame,
	children,
	x0,
	x1,
	y0,
	y1,
	id,
}) => {
	const bokeh = useMemo(() => {
		const r = seeded(31);
		return new Array(26).fill(0).map(() => ({x: r(), y: r() * 0.6, r: 14 + r() * 40, warm: r() > 0.4, a: 0.12 + r() * 0.25}));
	}, []);
	const w = x1 - x0;
	const h = y1 - y0;
	return (
		<g>
			<clipPath id={id}>
				<rect x={x0} y={y0} width={w} height={h} />
			</clipPath>
			<g clipPath={`url(#${id})`}>
				<rect x={x0} y={y0} width={w} height={h} fill="#0b1026" />
				{/* façade d'en face */}
				<rect x={x0} y={y0} width={w} height={h * 0.62} fill="#121a34" />
				{new Array(Math.ceil(w / 120)).fill(0).map((_, i) => (
					<rect key={i} x={x0 + 30 + i * 120} y={y0 + 40} width={60} height={90} fill={i % 3 === 1 ? '#e7a85a' : '#1a2342'} opacity={0.8} />
				))}
				{bokeh.map((b, i) => (
					<circle key={i} cx={x0 + b.x * w} cy={y0 + b.y * h} r={b.r} fill={b.warm ? '#ffb45e' : '#7fa6ff'} opacity={b.a} />
				))}
				{/* trottoir mouillé dehors */}
				<rect x={x0} y={y0 + h * 0.62} width={w} height={h * 0.38} fill="#1b2036" />
				<rect x={x0} y={y0 + h * 0.62} width={w} height={8} fill="#2c3352" />
				<ellipse cx={x0 + w * 0.3} cy={y0 + h * 0.8} rx={w * 0.25} ry={30} fill="#ffcf8a" opacity={0.12} />
				{children}
				<g transform={`translate(${x0} ${y0}) scale(${w / 1080} ${h / 1920})`}>
					<Rain frame={frame} seed={8} count={90} opacity={0.6} />
				</g>
			</g>
		</g>
	);
};

/** Pièce : mur du fond, grande vitre, porte vitrée, étagères, sol carrelé. */
export const CafeRoom: React.FC<{
	frame: number;
	doorOpen?: number;
	outside?: React.ReactNode;
	/** reflet de l'intérieur dans la grande vitre (optionnel) */
	windowReflection?: React.ReactNode;
}> = ({frame, doorOpen = 0, outside, windowReflection}) => {
	const {floor, door, win, counter} = CAFE;
	return (
		<g>
			<defs>
				<linearGradient id="cafeWall" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#4a2a22" />
					<stop offset="1" stopColor="#7a4a33" />
				</linearGradient>
				<linearGradient id="cafeFloor" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#4a3226" />
					<stop offset="1" stopColor="#6e4c38" />
				</linearGradient>
				<radialGradient id="pendantGlow">
					<stop offset="0" stopColor="#ffe3a8" stopOpacity={0.85} />
					<stop offset="0.35" stopColor="#ffbb66" stopOpacity={0.25} />
					<stop offset="1" stopColor="#ffbb66" stopOpacity={0} />
				</radialGradient>
				<radialGradient id="tablePool" cx="0.5" cy="0.5" r="0.5">
					<stop offset="0" stopColor="#e9b880" stopOpacity={0.75} />
					<stop offset="1" stopColor="#e9b880" stopOpacity={0} />
				</radialGradient>
			</defs>
			<rect x={-1200} y={-600} width={4200} height={floor + 600} fill="url(#cafeWall)" />
			{/* lambris */}
			<rect x={-1200} y={floor - 300} width={4200} height={300} fill="#3b2019" />
			{new Array(40).fill(0).map((_, i) => (
				<rect key={i} x={-1200 + i * 110} y={floor - 290} width={6} height={290} fill="#2c1712" />
			))}
			{/* sol carrelé en damier, perspective légère */}
			<rect x={-1200} y={floor} width={4200} height={1400} fill="url(#cafeFloor)" />
			{new Array(9).fill(0).map((_, row) => {
				const y = floor + Math.pow(row, 1.35) * 34;
				const h = Math.pow(row + 1, 1.35) * 34 - Math.pow(row, 1.35) * 34;
				return new Array(30).fill(0).map((__, col) =>
					(row + col) % 2 === 0 ? (
						<rect key={row + '-' + col} x={-1200 + col * 150 - row * 6} y={y} width={150} height={h} fill="#3b281e" opacity={0.55} />
					) : null,
				);
			})}
			{/* grande vitre */}
			<rect x={win.x0 - 18} y={win.y0 - 18} width={win.x1 - win.x0 + 36} height={win.y1 - win.y0 + 36} fill="#2a1712" />
			<OutsideView frame={frame} x0={win.x0} x1={win.x1} y0={win.y0} y1={win.y1} id="winClip">
				{outside}
			</OutsideView>
			{windowReflection && (
				<g clipPath="url(#winClip)" opacity={0.32}>
					{windowReflection}
				</g>
			)}
			<path d={`M ${win.x0 + 60} ${win.y0} L ${win.x0 + 200} ${win.y0} L ${win.x0 + 40} ${win.y1} L ${win.x0} ${win.y1} L ${win.x0} ${win.y0 + 300} Z`} fill="#fff" opacity={0.06} />
			<rect x={(win.x0 + win.x1) / 2 - 7} y={win.y0} width={14} height={win.y1 - win.y0} fill="#2a1712" />
			<rect x={win.x0} y={win.y0 + 280} width={win.x1 - win.x0} height={10} fill="#2a1712" />
			<text x={(win.x0 + win.x1) / 2} y={win.y0 + 230} textAnchor="middle" fontFamily="Montserrat, sans-serif" fontWeight={900} fontSize={64} letterSpacing={12} fill="#f3d6a0" opacity={0.18} transform={`scale(-1 1) translate(${-(win.x0 + win.x1)} 0)`}>
				CAFÉ · OUVERT
			</text>
			{/* porte vitrée */}
			<rect x={door[0] - 14} y={floor - 760} width={door[1] - door[0] + 28} height={760} fill="#2a1712" />
			<OutsideView frame={frame} x0={door[0]} x1={door[1]} y0={floor - 740} y1={floor} id="doorClip" />
			<g transform={`translate(${door[0]} 0) scale(${1 - doorOpen * 0.82} 1)`}>
				<rect x={0} y={floor - 740} width={door[1] - door[0]} height={740} fill="none" stroke="#3a2016" strokeWidth={20} />
				<rect x={10} y={floor - 730} width={door[1] - door[0] - 20} height={720} fill="#9fb4d8" opacity={0.08} />
				<rect x={door[1] - door[0] - 34} y={floor - 400} width={12} height={70} rx={5} fill="#c9a45a" />
			</g>
			{/* clochette */}
			<g transform={`translate(${door[0] + 40} ${floor - 790}) rotate(${Math.sin(frame * 0.9) * 20 * doorOpen})`}>
				<line x1={0} y1={-20} x2={0} y2={0} stroke="#8a6a3a" strokeWidth={3} />
				<path d="M -14 22 Q -14 0 0 0 Q 14 0 14 22 Z" fill="#d9b25a" />
				<circle cx={0} cy={24} r={4} fill="#a9822a" />
			</g>
			{/* étagères et ardoise */}
			<rect x={1120} y={420} width={420} height={260} rx={10} fill="#1d1a18" />
			<text x={1330} y={500} textAnchor="middle" fontFamily="Montserrat, sans-serif" fontWeight={800} fontSize={40} fill="#efe5d0" opacity={0.85}>
				MENU
			</text>
			{['Café ........ 2€', 'Thé ........... 3€', 'Chocolat .. 4€'].map((t, i) => (
				<text key={i} x={1160} y={560 + i * 44} fontFamily="Montserrat, sans-serif" fontWeight={700} fontSize={28} fill="#efe5d0" opacity={0.7}>
					{t}
				</text>
			))}
			{[760, 900].map((y, i) => (
				<g key={i}>
					<rect x={1600} y={y} width={420} height={14} fill="#5b3420" />
					{new Array(7).fill(0).map((_, j) => (
						<rect key={j} x={1620 + j * 56} y={y - 70 + (j % 2) * 16} width={36} height={70 - (j % 2) * 16} rx={6} fill={['#7a2a2a', '#c9a45a', '#2f5d5a', '#efe5d0'][(i + j) % 4]} />
					))}
				</g>
			))}
			{/* comptoir : partie arrière (dessus) */}
			<rect x={counter.x0} y={counter.top - 18} width={counter.x1 - counter.x0} height={22} fill="#9a6a40" />
			{/* machine à café */}
			<rect x={1800} y={counter.top - 170} width={180} height={152} rx={12} fill="#b9bcc4" />
			<rect x={1820} y={counter.top - 150} width={140} height={40} rx={6} fill="#2a2a30" />
			<circle cx={1890} cy={counter.top - 70} r={14} fill="#2a2a30" />
		</g>
	);
};

/** Façade avant du comptoir, à dessiner devant la serveuse. */
export const CounterFront: React.FC = () => {
	const {counter} = CAFE;
	return (
		<g>
			<rect x={counter.x0} y={counter.top} width={counter.x1 - counter.x0} height={counter.base - counter.top} fill="#5b3420" />
			<rect x={counter.x0} y={counter.top} width={counter.x1 - counter.x0} height={16} fill="#7a4a2c" />
			{new Array(8).fill(0).map((_, i) => (
				<rect key={i} x={counter.x0 + 40 + i * 110} y={counter.top + 50} width={80} height={counter.base - counter.top - 90} rx={8} fill="#4a2a1a" />
			))}
			{/* tabourets */}
			{[1260, 1560].map((x, i) => (
				<g key={i}>
					<ellipse cx={x} cy={counter.base + 60} rx={44} ry={12} fill="#8a2a2a" />
					<rect x={x - 5} y={counter.base + 66} width={10} height={140} fill="#2a1a12" />
					<ellipse cx={x} cy={counter.base + 210} rx={34} ry={8} fill="#2a1a12" />
				</g>
			))}
		</g>
	);
};

/** Deux clients attablés (au premier plan droit). */
export const CafeCustomers: React.FC<{frame: number}> = ({frame}) => (
	<g>
		<Placed x={1380} y={1560} scale={1.05}>
			<Customer frame={frame} top="#3f6f63" hair="#2b1d14" skin="#e8c09a" action="journal" seed={2} />
		</Placed>
		<SmallTable x={1460} top={1540} feet={1720} />
		<Placed x={1860} y={1640} scale={1.05} facing={-1}>
			<Customer frame={frame} top="#9a5a3a" hair="#cfc6b8" skin="#d49b78" action="telephone" seed={5} />
		</Placed>
		<SmallTable x={1770} top={1620} feet={1800} />
	</g>
);

export const SmallTable: React.FC<{x: number; top: number; feet: number; w?: number}> = ({x, top, feet, w = 190}) => (
	<g>
		<rect x={x - 8} y={top} width={16} height={feet - top} fill="#2a1a12" />
		<ellipse cx={x} cy={feet} rx={60} ry={12} fill="#2a1a12" />
		<ellipse cx={x} cy={top + 6} rx={w / 2} ry={18} fill="#3a2414" />
		<ellipse cx={x} cy={top} rx={w / 2} ry={18} fill="#6b4126" />
	</g>
);

/** Chaise vue de côté (dossier à droite : l'héroïne regarde vers la vitre, à gauche). */
export const Chair: React.FC<{x: number; feet: number; scale: number; seatH: number}> = ({x, feet, scale, seatH}) => {
	const sy = feet - seatH * scale;
	return (
		<g>
			<rect x={x - 46 * scale} y={sy} width={96 * scale} height={14 * scale} rx={5} fill="#7a2a2a" />
			<rect x={x - 42 * scale} y={sy + 12 * scale} width={8 * scale} height={feet - sy - 12 * scale} fill="#2a1a12" />
			<rect x={x + 38 * scale} y={sy + 12 * scale} width={8 * scale} height={feet - sy - 12 * scale} fill="#2a1a12" />
			<rect x={x + 40 * scale} y={sy - 150 * scale} width={10 * scale} height={160 * scale} fill="#2a1a12" />
			<rect x={x + 36 * scale} y={sy - 150 * scale} width={18 * scale} height={70 * scale} rx={6} fill="#7a2a2a" />
		</g>
	);
};

/** Tasse (une seule) avec soucoupe et vapeur. */
export const Cup: React.FC<{x: number; y: number; scale?: number; frame: number; steam?: number}> = ({x, y, scale = 1, frame, steam = 1}) => (
	<g transform={`translate(${x} ${y}) scale(${scale})`}>
		<ellipse cx={0} cy={0} rx={34} ry={7} fill="#efe5d0" />
		<path d="M -20 -2 L -17 -32 L 17 -32 L 20 -2 Z" fill="#f6efe2" />
		<ellipse cx={0} cy={-32} rx={17} ry={4} fill="#5a3322" />
		<path d="M 18 -26 q 14 2 10 12 q -3 6 -10 4" stroke="#f6efe2" strokeWidth={5} fill="none" />
		{steam > 0 &&
			[0, 1].map((i) => (
				<path
					key={i}
					d={`M ${-6 + i * 12} -40 q ${8 * Math.sin(frame / 10 + i)} -14 0 -28 q ${-8 * Math.sin(frame / 12 + i)} -14 0 -28`}
					stroke="#fff"
					strokeWidth={3}
					fill="none"
					opacity={0.25 * steam}
				/>
			))}
	</g>
);

/** Lampe suspendue au-dessus de la table (source principale du café). */
export const PendantLamp: React.FC<{x: number; y: number; frame: number}> = ({x, y}) => (
	<g>
		<line x1={x} y1={-800} x2={x} y2={y - 40} stroke="#1a100c" strokeWidth={4} />
		<path d={`M ${x - 60} ${y} L ${x + 60} ${y} L ${x + 30} ${y - 46} L ${x - 30} ${y - 46} Z`} fill="#2d1c12" />
		<ellipse cx={x} cy={y + 2} rx={40} ry={10} fill="#fff1c9" />
	</g>
);

export const PendantGlow: React.FC<{x: number; y: number; floorY: number; frame: number}> = ({x, y, floorY, frame}) => (
	<g pointerEvents="none">
		<path d={`M ${x - 46} ${y + 4} L ${x + 46} ${y + 4} L ${x + 380} ${floorY + 40} L ${x - 380} ${floorY + 40} Z`} fill="#ffd38a" opacity={0.08 + Math.sin(frame / 15) * 0.005} />
		<circle cx={x} cy={y + 10} r={220} fill="url(#pendantGlow)" />
	</g>
);
