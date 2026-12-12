import React from 'react';

export type Cam = {x: number; y: number; zoom: number};

/** Calque de parallaxe : p = 1 suit la caméra, p < 1 lointain, p > 1 premier plan. */
export const Layer: React.FC<{cam: Cam; p?: number; children: React.ReactNode}> = ({cam, p = 1, children}) => {
	const z = 1 + (cam.zoom - 1) * Math.min(1, p);
	return <g transform={`translate(540 960) scale(${z}) translate(${-cam.x * p} ${-cam.y})`}>{children}</g>;
};
