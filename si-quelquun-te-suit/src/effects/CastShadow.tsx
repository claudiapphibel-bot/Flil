import React from 'react';

export const SHADOW_COLOR = '#020205';

/**
 * Ombre portée sur le sol : projette le dessin enfant (en coordonnées locales,
 * sol à y = 0) sur le plan du sol. Les points au sol (pieds) restent fixes,
 * donc l'ombre reste attachée aux appuis.
 *   x' = x − kx·y   (étirement horizontal, loin de la lumière)
 *   y' = −sy·y      (aplatissement vers la caméra)
 * kx est exprimé dans le repère local du personnage.
 */
export const CastShadow: React.FC<{
	kx: number;
	sy: number;
	opacity?: number;
	blurId?: string;
	dx?: number;
	dy?: number;
	children: React.ReactNode;
	maskId?: string;
}> = ({kx, sy, opacity = 0.82, blurId, dx = 0, dy = 0, children, maskId}) => (
	<g opacity={opacity} filter={blurId ? `url(#${blurId})` : undefined} mask={maskId ? `url(#${maskId})` : undefined}>
		<g transform={`matrix(1 0 ${-kx} ${-sy} ${dx} ${dy})`}>{children}</g>
	</g>
);

/** Flou doux des ombres, à placer dans <defs>. */
export const ShadowBlurDefs: React.FC<{id: string; amount?: number}> = ({id, amount = 2.2}) => (
	<filter id={id} x="-20%" y="-20%" width="140%" height="140%">
		<feGaussianBlur stdDeviation={amount} />
	</filter>
);

/** Direction d'ombre selon la position horizontale d'une source ponctuelle. */
export const shadowFromLamp = (charX: number, lampX: number, spread = 320, max = 2.4) =>
	Math.max(-max, Math.min(max, (charX - lampX) / spread));
