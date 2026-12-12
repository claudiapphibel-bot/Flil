import React, {useMemo} from 'react';
import {Customer} from '../characters/Customer';
import {Placed} from '../characters/Placed';
import {WaitressBody, waitressPose} from '../characters/Waitress';
import {seeded, wobble} from '../lib/math';
import {Cam, Layer} from './camera';

/** Repères du décor « avenue mouillée » (coordonnées monde). */
export const STREET = {
	facadeBase: 1440,
	feetY: 1620,
	curbY: 1980,
	lampX: 2330, // tête du lampadaire
	lampY: 640,
	lampPostX: 2250,
	boutiqueX: 1050, // vitrine de la scène du reflet
	cafeWindow: [3250, 3850] as const,
	cafeDoor: [3880, 4060] as const,
};

type Shop = {x0: number; x1: number; wall: string; sign?: string; signColor?: string; kind: 'vitrine' | 'ferme' | 'porte' | 'ruelle' | 'mur'};
const SHOPS: Shop[] = [
	{x0: -1400, x1: -700, wall: '#232838', kind: 'ferme'},
	{x0: -700, x1: 0, wall: '#2b2a3a', sign: 'BOULANGERIE', signColor: '#e9c37a', kind: 'vitrine'},
	{x0: 0, x1: 700, wall: '#262c40', sign: 'LIBRAIRIE', signColor: '#f1d9a0', kind: 'vitrine'},
	{x0: 700, x1: 1400, wall: '#2c2537', sign: 'ATELIER MODE', signColor: '#f4b9c8', kind: 'vitrine'},
	{x0: 1400, x1: 1700, wall: '#20253a', kind: 'porte'},
	{x0: 1700, x1: 1960, wall: '#0b0e18', kind: 'ruelle'},
	{x0: 1960, x1: 2700, wall: '#232a3a', sign: 'PHARMACIE', signColor: '#7fbf9a', kind: 'ferme'},
	{x0: 2700, x1: 3200, wall: '#272539', kind: 'mur'},
	{x0: 4100, x1: 4900, wall: '#242a3c', kind: 'ferme'},
	{x0: 4900, x1: 5600, wall: '#2a2638', kind: 'vitrine', sign: 'FLEURS', signColor: '#f0a6a6'},
];

/** Fond : ciel, bâtiments lointains (parallaxe), façades, vitrines, café, lampadaire. */
export const StreetBack: React.FC<{cam: Cam; frame: number; shopLight?: number; cafeLight?: number; lampOn?: number; doorOpen?: number}> = ({
	cam,
	frame,
	shopLight = 1,
	cafeLight = 1,
	lampOn = 1,
	doorOpen = 0,
}) => {
	const windows = useMemo(() => {
		const r = seeded(77);
		const out: {x: number; y: number; lit: boolean; hue: number}[] = [];
		for (let x = -1400; x < 5600; x += 140) {
			for (let y = 300; y < 1150; y += 190) {
				out.push({x: x + 30, y, lit: r() < 0.22, hue: r()});
			}
		}
		return out;
	}, []);
	const far = useMemo(() => {
		const r = seeded(12);
		return new Array(40).fill(0).map((_, i) => ({x: -800 + i * 160, h: 300 + r() * 500, w: 120 + r() * 80}));
	}, []);
	const flicker = 0.92 + 0.08 * Math.sin(frame * 0.9) * Math.sin(frame * 0.37);
	const B = STREET.facadeBase;
	return (
		<>
			<defs>
				<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#060a1c" />
					<stop offset="1" stopColor="#18234a" />
				</linearGradient>
				<linearGradient id="vitrineGlow" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#ffcf85" />
					<stop offset="1" stopColor="#b8642a" />
				</linearGradient>
				<linearGradient id="cafeGlow" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#ffd89a" />
					<stop offset="1" stopColor="#d07d36" />
				</linearGradient>
				<radialGradient id="lampHalo">
					<stop offset="0" stopColor="#ffe2a8" stopOpacity={0.9} />
					<stop offset="0.3" stopColor="#ffb85c" stopOpacity={0.35} />
					<stop offset="1" stopColor="#ffb85c" stopOpacity={0} />
				</radialGradient>
				<linearGradient id="lampCone" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#ffd38a" stopOpacity={0.32} />
					<stop offset="1" stopColor="#ffd38a" stopOpacity={0} />
				</linearGradient>
			</defs>
			<rect x={-2000} y={-2000} width={6000} height={6000} fill="url(#sky)" />
			{/* silhouettes lointaines */}
			<Layer cam={cam} p={0.25}>
				{far.map((b, i) => (
					<rect key={i} x={b.x} y={900 - b.h} width={b.w} height={b.h + 900} fill="#0e1430" />
				))}
				{far.map((b, i) =>
					i % 3 === 0 ? <rect key={'w' + i} x={b.x + 30} y={950 - b.h} width={14} height={18} fill="#f3c46e" opacity={0.5} /> : null,
				)}
			</Layer>
			<Layer cam={cam} p={1}>
				{/* immeubles */}
				{SHOPS.map((s, i) => (
					<rect key={i} x={s.x0} y={180} width={s.x1 - s.x0} height={B - 180} fill={s.wall} />
				))}
				<rect x={3200} y={180} width={900} height={B - 180} fill="#2a2235" />
				{/* corniches */}
				<rect x={-1400} y={1010} width={7000} height={26} fill="#151a2b" />
				<rect x={-1400} y={170} width={7000} height={22} fill="#141829" />
				{windows.map((w, i) => (
					<g key={i}>
						<rect x={w.x} y={w.y} width={80} height={120} fill={w.lit ? (w.hue > 0.5 ? '#f2b865' : '#e89a4e') : '#141a2e'} opacity={w.lit ? 0.85 : 1} />
						<rect x={w.x - 6} y={w.y + 120} width={92} height={8} fill="#11162a" />
						{!w.lit && <rect x={w.x + 6} y={w.y + 6} width={20} height={108} fill="#1c2440" />}
					</g>
				))}
				{/* rez-de-chaussée */}
				{SHOPS.map((s, i) => (
					<ShopFront key={i} s={s} frame={frame} light={shopLight} />
				))}
				<CafeFront frame={frame} light={cafeLight} doorOpen={doorOpen} />
				{/* lampadaire */}
				<g>
					<rect x={STREET.lampPostX - 9} y={STREET.lampY + 10} width={18} height={B + 20 - STREET.lampY} fill="#11141d" />
					<rect x={STREET.lampPostX - 18} y={B - 20} width={36} height={44} rx={6} fill="#0d1018" />
					<path
						d={`M ${STREET.lampPostX} ${STREET.lampY + 30} Q ${STREET.lampPostX} ${STREET.lampY - 20} ${STREET.lampX} ${STREET.lampY - 10}`}
						stroke="#11141d"
						strokeWidth={12}
						fill="none"
					/>
					<path d={`M ${STREET.lampX - 34} ${STREET.lampY - 10} L ${STREET.lampX + 34} ${STREET.lampY - 10} L ${STREET.lampX + 22} ${STREET.lampY + 14} L ${STREET.lampX - 22} ${STREET.lampY + 14} Z`} fill="#11141d" />
					<ellipse cx={STREET.lampX} cy={STREET.lampY + 16} rx={22} ry={7} fill="#fff2cf" opacity={lampOn * flicker} />
				</g>
			</Layer>
		</>
	);
};

const ShopFront: React.FC<{s: Shop; frame: number; light: number}> = ({s, frame, light}) => {
	const B = STREET.facadeBase;
	const w = s.x1 - s.x0;
	if (s.kind === 'ruelle') {
		return (
			<g>
				<rect x={s.x0} y={180} width={w} height={B - 180} fill="#070912" />
				<rect x={s.x0 + 60} y={B - 300} width={50} height={300} fill="#0d1120" />
				<circle cx={s.x0 + w / 2} cy={B - 520} r={10} fill="#d8a45a" opacity={0.35} />
			</g>
		);
	}
	if (s.kind === 'mur') {
		return (
			<g>
				<rect x={s.x0 + 80} y={B - 520} width={240} height={330} fill="#3b2f45" />
				<rect x={s.x0 + 100} y={B - 500} width={200} height={120} fill="#5a3b52" />
				<rect x={s.x0 + 100} y={B - 360} width={200} height={14} fill="#836277" />
				<rect x={s.x0 + 100} y={B - 330} width={140} height={10} fill="#836277" />
			</g>
		);
	}
	const lit = s.kind === 'vitrine' ? light : 0;
	return (
		<g>
			<rect x={s.x0 + 10} y={B - 640} width={w - 20} height={640} fill="#141724" />
			{/* enseigne */}
			{s.sign && (
				<g>
					<rect x={s.x0 + 40} y={B - 720} width={w - 80} height={64} rx={6} fill="#0f1220" />
					<text
						x={s.x0 + w / 2}
						y={B - 676}
						textAnchor="middle"
						fontFamily="Montserrat, sans-serif"
						fontWeight={800}
						fontSize={34}
						letterSpacing={4}
						fill={s.signColor}
						opacity={0.35 + 0.65 * lit}
					>
						{s.sign}
					</text>
				</g>
			)}
			{s.kind === 'porte' ? (
				<g>
					<rect x={s.x0 + 70} y={B - 520} width={160} height={520} fill="#0f1322" />
					<rect x={s.x0 + 86} y={B - 500} width={128} height={200} fill="#1a2138" />
					<circle cx={s.x0 + 200} cy={B - 250} r={6} fill="#8a7a5a" />
				</g>
			) : (
				<g>
					<rect x={s.x0 + 40} y={B - 600} width={w - 80} height={560} fill={lit > 0 ? 'url(#vitrineGlow)' : '#11162a'} opacity={lit > 0 ? 0.25 + 0.75 * lit : 1} />
					{s.kind === 'ferme' && (
						// rideau de fer
						<g opacity={0.9}>
							{new Array(26).fill(0).map((_, i) => (
								<rect key={i} x={s.x0 + 40} y={B - 600 + i * 21.5} width={w - 80} height={3} fill="#2a3046" />
							))}
						</g>
					)}
					{s.kind === 'vitrine' && <VitrineContent s={s} frame={frame} lit={lit} />}
					{/* reflet diagonal sur la vitre */}
					<path d={`M ${s.x0 + 80} ${B - 600} L ${s.x0 + 180} ${B - 600} L ${s.x0 + 60} ${B - 40} L ${s.x0 + 40} ${B - 40} L ${s.x0 + 40} ${B - 400} Z`} fill="#ffffff" opacity={0.06} />
					<rect x={s.x0 + 40} y={B - 40} width={w - 80} height={40} fill="#0d101b" />
				</g>
			)}
		</g>
	);
};

const VitrineContent: React.FC<{s: Shop; frame: number; lit: number}> = ({s, lit}) => {
	const B = STREET.facadeBase;
	const dim = 0.35 + 0.65 * lit;
	if (s.sign === 'LIBRAIRIE') {
		return (
			<g opacity={dim}>
				{[0, 1, 2].map((row) => (
					<g key={row}>
						<rect x={s.x0 + 70} y={B - 520 + row * 150} width={s.x1 - s.x0 - 140} height={12} fill="#5b3820" />
						{new Array(14).fill(0).map((_, i) => (
							<rect
								key={i}
								x={s.x0 + 80 + i * 38}
								y={B - 520 + row * 150 - 70 - ((i * 7 + row * 3) % 4) * 8}
								width={28}
								height={70 + ((i * 7 + row * 3) % 4) * 8}
								fill={['#8c2f39', '#2f5d8c', '#c99a3b', '#3f7a52', '#6b4c8c'][(i + row) % 5]}
							/>
						))}
					</g>
				))}
			</g>
		);
	}
	if (s.sign === 'ATELIER MODE') {
		return (
			<g opacity={dim}>
				{[0, 1, 2].map((i) => {
					const x = s.x0 + 160 + i * 190;
					return (
						<g key={i}>
							<rect x={x - 3} y={B - 200} width={6} height={160} fill="#3a2a2a" />
							<ellipse cx={x} cy={B - 40} rx={40} ry={8} fill="#3a2a2a" />
							<path d={`M ${x - 50} ${B - 420} Q ${x} ${B - 450} ${x + 50} ${B - 420} L ${x + 60} ${B - 200} L ${x - 60} ${B - 200} Z`} fill={['#c45a6a', '#4b6f9c', '#d9b45a'][i]} />
							<ellipse cx={x} cy={B - 460} rx={26} ry={30} fill="#e5d3c0" />
						</g>
					);
				})}
			</g>
		);
	}
	if (s.sign === 'BOULANGERIE') {
		return (
			<g opacity={dim}>
				<rect x={s.x0 + 60} y={B - 260} width={s.x1 - s.x0 - 120} height={14} fill="#6a4426" />
				{new Array(8).fill(0).map((_, i) => (
					<ellipse key={i} cx={s.x0 + 110 + i * 65} cy={B - 280} rx={28} ry={16} fill="#c98b45" />
				))}
			</g>
		);
	}
	return (
		<g opacity={dim}>
			{new Array(5).fill(0).map((_, i) => (
				<circle key={i} cx={s.x0 + 120 + i * 110} cy={B - 200} r={40} fill={['#e2707f', '#f0b45a', '#d65a8a'][i % 3]} />
			))}
		</g>
	);
};

/** Façade du café : grande vitre éclairée, serveuse et deux clients visibles. */
export const CafeFront: React.FC<{frame: number; light: number; doorOpen?: number}> = ({frame, light, doorOpen = 0}) => {
	const B = STREET.facadeBase;
	const [w0, w1] = STREET.cafeWindow;
	const [d0, d1] = STREET.cafeDoor;
	return (
		<g>
			<rect x={3210} y={B - 820} width={880} height={90} rx={8} fill="#3a1d26" />
			<text x={3650} y={B - 755} textAnchor="middle" fontFamily="Montserrat, sans-serif" fontWeight={900} fontSize={54} letterSpacing={10} fill="#ffcf7a" opacity={0.5 + 0.5 * light}>
				CAFÉ · OUVERT
			</text>
			{/* auvent */}
			<path d={`M 3220 ${B - 720} L 4080 ${B - 720} L 4120 ${B - 640} L 3180 ${B - 640} Z`} fill="#6e1f2e" />
			{new Array(10).fill(0).map((_, i) => (
				<path key={i} d={`M ${3180 + i * 94} ${B - 640} q 47 26 94 0`} fill={i % 2 ? '#6e1f2e' : '#efe5d0'} />
			))}
			{/* intérieur visible */}
			<rect x={w0} y={B - 600} width={w1 - w0} height={560} fill="url(#cafeGlow)" opacity={0.4 + 0.6 * light} />
			<g opacity={0.55 + 0.45 * light}>
				{/* lampes suspendues */}
				{[3380, 3580, 3760].map((x, i) => (
					<g key={i}>
						<line x1={x} y1={B - 600} x2={x} y2={B - 520} stroke="#3a2a1a" strokeWidth={3} />
						<path d={`M ${x - 26} ${B - 500} L ${x + 26} ${B - 500} L ${x + 14} ${B - 524} L ${x - 14} ${B - 524} Z`} fill="#2d1c12" />
						<ellipse cx={x} cy={B - 498} rx={18} ry={6} fill="#fff1c9" />
					</g>
				))}
				{/* comptoir */}
				<rect x={3600} y={B - 250} width={250} height={210} fill="#5b3420" />
				<rect x={3590} y={B - 262} width={270} height={16} fill="#8a5a36" />
				<Placed x={3720} y={B - 60} scale={0.62} facing={-1}>
					<WaitressBody pose={waitressPose({frame, headTurn: 0.3, look: {x: 0.6, y: 0.1}})} />
				</Placed>
				<rect x={3600} y={B - 190} width={250} height={150} fill="#4a2a1a" />
				{/* deux clients */}
				<Placed x={3330} y={B - 120} scale={0.6}>
					<Customer frame={frame} top="#3f6f63" hair="#2b1d14" skin="#e8c09a" action="journal" seed={2} />
				</Placed>
				<Placed x={3500} y={B - 116} scale={0.6} facing={-1}>
					<Customer frame={frame} top="#9a5a3a" hair="#cfc6b8" skin="#d49b78" action="telephone" seed={5} />
				</Placed>
				<rect x={3290} y={B - 130} width={260} height={14} fill="#3a2414" />
				<rect x={3410} y={B - 120} width={10} height={80} fill="#3a2414" />
			</g>
			{/* montants de la vitre */}
			<rect x={w0 - 10} y={B - 610} width={w1 - w0 + 20} height={14} fill="#1a1016" />
			<rect x={w0 - 10} y={B - 50} width={w1 - w0 + 20} height={50} fill="#1a1016" />
			<rect x={w0 - 10} y={B - 610} width={14} height={600} fill="#1a1016" />
			<rect x={(w0 + w1) / 2 - 6} y={B - 610} width={12} height={600} fill="#1a1016" />
			<rect x={w1 - 4} y={B - 610} width={14} height={600} fill="#1a1016" />
			<path d={`M ${w0 + 40} ${B - 596} L ${w0 + 140} ${B - 596} L ${w0 + 30} ${B - 60} L ${w0 + 10} ${B - 60} Z`} fill="#fff" opacity={0.07} />
			{/* porte vitrée */}
			<rect x={d0} y={B - 600} width={d1 - d0} height={600} fill="#120a10" />
			<g transform={`translate(${d0} 0) scale(${1 - doorOpen * 0.75} 1)`}>
				<rect x={0} y={B - 590} width={d1 - d0 - 10} height={590} fill="#1d1016" />
				<rect x={16} y={B - 570} width={d1 - d0 - 42} height={380} fill="url(#cafeGlow)" opacity={0.55 * (0.4 + 0.6 * light)} />
				<rect x={d1 - d0 - 40} y={B - 300} width={10} height={60} rx={4} fill="#c9a45a" />
			</g>
			{/* halo de lumière chaude devant le café */}
			<ellipse cx={3650} cy={B + 160} rx={560} ry={150} fill="#ffb862" opacity={0.12 * light} />
		</g>
	);
};

/** Sol mouillé : trottoir, bordure, chaussée, flaques et reflets des lumières. */
export const StreetGround: React.FC<{cam: Cam; frame: number; shopLight?: number; cafeLight?: number; lampOn?: number}> = ({
	cam,
	frame,
	shopLight = 1,
	cafeLight = 1,
	lampOn = 1,
}) => {
	const B = STREET.facadeBase;
	const flicker = 0.94 + 0.06 * Math.sin(frame * 0.9) * Math.sin(frame * 0.37);
	return (
		<Layer cam={cam} p={1}>
			<defs>
				<linearGradient id="sidewalk" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#1e2236" />
					<stop offset="1" stopColor="#30364f" />
				</linearGradient>
				<radialGradient id="pool" cx="0.5" cy="0.5" r="0.5">
					<stop offset="0" stopColor="#d9b07e" stopOpacity={1} />
					<stop offset="0.6" stopColor="#9c7c5c" stopOpacity={0.75} />
					<stop offset="1" stopColor="#8f7256" stopOpacity={0} />
				</radialGradient>
				<linearGradient id="reflectV" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#ffbe6a" stopOpacity={0.5} />
					<stop offset="1" stopColor="#ffbe6a" stopOpacity={0} />
				</linearGradient>
			</defs>
			<rect x={-2000} y={B} width={9000} height={STREET.curbY - B} fill="url(#sidewalk)" />
			{/* joints des dalles */}
			{new Array(60).fill(0).map((_, i) => (
				<line key={i} x1={-1400 + i * 120} y1={B} x2={-1400 + i * 120 - 40} y2={STREET.curbY} stroke="#151826" strokeWidth={3} opacity={0.6} />
			))}
			<line x1={-2000} y1={B + 110} x2={7000} y2={B + 110} stroke="#151826" strokeWidth={2} opacity={0.5} />
			<line x1={-2000} y1={B + 330} x2={7000} y2={B + 330} stroke="#151826" strokeWidth={3} opacity={0.5} />
			{/* bordure et chaussée */}
			<rect x={-2000} y={STREET.curbY} width={9000} height={22} fill="#3a3f55" />
			<rect x={-2000} y={STREET.curbY + 22} width={9000} height={600} fill="#0d1020" />
			{/* reflets des vitrines sur le sol mouillé */}
			{SHOPS.filter((s) => s.kind === 'vitrine').map((s, i) => (
				<rect key={i} x={s.x0 + 50} y={B} width={s.x1 - s.x0 - 100} height={300} fill="url(#reflectV)" opacity={0.55 * shopLight} />
			))}
			<rect x={STREET.cafeWindow[0]} y={B} width={STREET.cafeDoor[1] - STREET.cafeWindow[0]} height={340} fill="url(#reflectV)" opacity={0.7 * cafeLight} />
			{/* flaque de lumière du lampadaire : source principale */}
			<ellipse cx={STREET.lampX} cy={STREET.feetY + 10} rx={640} ry={230} fill="url(#pool)" opacity={lampOn * flicker} />
			<rect x={STREET.lampX - 26} y={STREET.feetY + 60} width={52} height={300} fill="url(#reflectV)" opacity={0.6 * lampOn} />
			{/* flaques */}
			{[
				[400, 1860, 160],
				[1500, 1900, 120],
				[3050, 1920, 150],
				[3500, 1880, 140],
				[-300, 1870, 120],
			].map(([x, y, r], i) => (
				<g key={i}>
					<ellipse cx={x} cy={y} rx={r} ry={r * 0.16} fill="#0a0d1a" opacity={0.75} />
					<ellipse cx={x + Math.sin(frame / 9 + i) * 10} cy={y} rx={r * 0.6} ry={r * 0.06} fill="#ffd08a" opacity={0.14} />
				</g>
			))}
			{/* chaussée : reflets étirés */}
			{[200, 900, 2330, 3600].map((x, i) => (
				<rect key={i} x={x - 20} y={STREET.curbY + 40} width={40 + (i === 2 ? 20 : 0)} height={260} fill="url(#reflectV)" opacity={0.35} />
			))}
		</Layer>
	);
};

/** Halo et cône lumineux du lampadaire (par-dessus les personnages). */
export const StreetLightFx: React.FC<{cam: Cam; frame: number; lampOn?: number}> = ({cam, frame, lampOn = 1}) => {
	const flicker = 0.92 + 0.08 * Math.sin(frame * 0.9) * Math.sin(frame * 0.37) + wobble(frame / 12, 4) * 0.02;
	return (
		<Layer cam={cam} p={1}>
			<path
				d={`M ${STREET.lampX - 22} ${STREET.lampY + 16} L ${STREET.lampX + 22} ${STREET.lampY + 16} L ${STREET.lampX + 420} ${STREET.feetY + 20} L ${STREET.lampX - 420} ${STREET.feetY + 20} Z`}
				fill="url(#lampCone)"
				opacity={lampOn * flicker * 0.8}
			/>
			<circle cx={STREET.lampX} cy={STREET.lampY + 16} r={200} fill="url(#lampHalo)" opacity={lampOn * flicker} />
		</Layer>
	);
};
