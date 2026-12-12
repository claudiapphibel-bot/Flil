import React from 'react';

/** Place un personnage dessiné en coordonnées locales : origine au sol, échelle, sens. */
export const Placed: React.FC<{
	x: number;
	y: number;
	scale: number;
	facing?: 1 | -1;
	opacity?: number;
	children: React.ReactNode;
}> = ({x, y, scale, facing = 1, opacity = 1, children}) => (
	<g transform={`translate(${x} ${y}) scale(${facing * scale} ${scale})`} opacity={opacity}>
		{children}
	</g>
);
