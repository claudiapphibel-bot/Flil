import React, {useMemo} from 'react';
import {seeded} from '../lib/math';
import {useRealFrame} from '../lib/warp';

/**
 * Pluie reproductible (graine fixe) : gouttes sur plusieurs profondeurs et
 * éclaboussures au sol. Tout est dérivé de l'image courante.
 */
export const Rain: React.FC<{
	frame: number;
	seed?: number;
	count?: number;
	width?: number;
	height?: number;
	slant?: number;
	opacity?: number;
	/** zone du sol où naissent les éclaboussures (y min, y max), en pixels écran */
	splashBand?: [number, number];
	tint?: string;
}> = ({frame: storyFrame, seed = 42, count = 170, width = 1080, height = 1920, slant = 0.16, opacity = 1, splashBand, tint = '#b9cbe6'}) => {
	// la pluie garde sa vitesse réelle même quand l'histoire est ralentie (recalage voix off)
	const frame = useRealFrame() ?? storyFrame;
	const drops = useMemo(() => {
		const r = seeded(seed);
		return new Array(count).fill(0).map(() => {
			const depth = r();
			return {
				x: r() * (width + 300) - 150,
				y0: r() * (height + 400),
				speed: 38 + depth * 44,
				len: 40 + depth * 90,
				w: 1.2 + depth * 2.6,
				a: 0.18 + depth * 0.45,
			};
		});
	}, [seed, count, width, height]);
	const splashes = useMemo(() => {
		const r = seeded(seed + 99);
		return new Array(splashBand ? 46 : 0).fill(0).map(() => ({
			x: r() * width,
			t: r(),
			y: r(),
			period: 14 + Math.floor(r() * 16),
		}));
	}, [seed, width, splashBand]);
	const span = height + 400;
	return (
		<g opacity={opacity} pointerEvents="none">
			{drops.map((d, i) => {
				const y = ((d.y0 + frame * d.speed) % span) - 200;
				const x = d.x + y * slant;
				return (
					<line
						key={i}
						x1={x}
						y1={y}
						x2={x - d.len * slant}
						y2={y - d.len}
						stroke={tint}
						strokeWidth={d.w}
						strokeLinecap="round"
						opacity={d.a}
					/>
				);
			})}
			{splashBand &&
				splashes.map((s, i) => {
					const local = ((frame + s.t * s.period) % s.period) / s.period;
					const y = splashBand[0] + s.y * (splashBand[1] - splashBand[0]);
					const scale = 0.5 + s.y * 0.9;
					return (
						<ellipse
							key={i}
							cx={s.x}
							cy={y}
							rx={(4 + local * 22) * scale}
							ry={(1.5 + local * 6) * scale}
							fill="none"
							stroke={tint}
							strokeWidth={1.6}
							opacity={(1 - local) * 0.55}
						/>
					);
				})}
		</g>
	);
};
