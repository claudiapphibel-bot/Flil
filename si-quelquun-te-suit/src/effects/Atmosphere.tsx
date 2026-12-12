import React from 'react';
import {AbsoluteFill} from 'remotion';
import {seeded} from '../lib/math';

/** Vignettage + grain animé déterministe + léger étalonnage bleu nuit. */
export const Atmosphere: React.FC<{frame: number; vignette?: number; grain?: number; tint?: string}> = ({
	frame,
	vignette = 0.75,
	grain = 0.06,
	tint = 'rgba(20,30,70,0.10)',
}) => {
	const r = seeded(Math.floor(frame / 2) + 5);
	const ox = Math.floor(r() * 200);
	const oy = Math.floor(r() * 200);
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<AbsoluteFill style={{background: tint, mixBlendMode: 'multiply'}} />
			<AbsoluteFill
				style={{
					background: `radial-gradient(ellipse 75% 60% at 50% 48%, rgba(0,0,0,0) 45%, rgba(0,0,8,${vignette}) 100%)`,
				}}
			/>
			<svg width={1080} height={1920} style={{position: 'absolute', opacity: grain, mixBlendMode: 'overlay'}}>
				<filter id="grain-f">
					<feTurbulence type="fractalNoise" baseFrequency={0.9} numOctaves={2} seed={(Math.floor(frame / 2) % 50) + 1} />
					<feColorMatrix type="saturate" values="0" />
				</filter>
				<rect x={-ox} y={-oy} width={1400} height={2200} filter="url(#grain-f)" />
			</svg>
		</AbsoluteFill>
	);
};
