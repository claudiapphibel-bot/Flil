import React from 'react';
import {HeroineBody, HeroinePose} from '../characters/Heroine';
import {Placed} from '../characters/Placed';
import {StrangerBody, StrangerPose} from '../characters/Stranger';
import {CastShadow, SHADOW_COLOR, ShadowBlurDefs} from '../effects/CastShadow';
import {Rain} from '../effects/Rain';
import {Cam, Layer} from '../sets/camera';
import {STREET, StreetBack, StreetGround, StreetLightFx} from '../sets/Street';

export type Shadow = {kx: number; sy: number; opacity?: number; dx?: number; dy?: number};

export type ForeignShadow = Shadow & {
	/** position monde de l'origine de la silhouette étrangère et sa distance de marche */
	x: number;
	d: number;
	settle: number;
	walkAmp: number;
	visible: number;
	frame: number;
};

/**
 * Plan de rue : calques de décor, ombres (calques séparés et comptés),
 * personnages, reflets mouillés, pluie. Réutilisé par le test et le film.
 */
export const StreetShot: React.FC<{
	frame: number;
	cam: Cam;
	heroine?: {x: number; scale: number; facing: 1 | -1; pose: HeroinePose; shadow?: Shadow};
	foreign?: ForeignShadow & {scale: number; facing: 1 | -1};
	stranger?: {x: number; scale: number; facing: 1 | -1; pose: StrangerPose; opacity?: number};
	shopLight?: number;
	cafeLight?: number;
	lampOn?: number;
	doorOpen?: number;
	rain?: number;
	children?: React.ReactNode;
}> = ({frame, cam, heroine, foreign, stranger, shopLight = 1, cafeLight = 1, lampOn = 1, doorOpen = 0, rain = 1, children}) => {
	const Y = STREET.feetY;
	return (
		<svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute'}}>
			<defs>
				<ShadowBlurDefs id="shadowBlur" amount={2} />
				<filter id="reflBlur">
					<feGaussianBlur stdDeviation="3 1.5" />
				</filter>
				<linearGradient id="reflFade" x1="0" y1="0" x2="0" y2="1">
					<stop offset="0" stopColor="#fff" stopOpacity={1} />
					<stop offset="1" stopColor="#fff" stopOpacity={0} />
				</linearGradient>
			</defs>
			<StreetBack cam={cam} frame={frame} shopLight={shopLight} cafeLight={cafeLight} lampOn={lampOn} doorOpen={doorOpen} />
			<StreetGround cam={cam} frame={frame} shopLight={shopLight} cafeLight={cafeLight} lampOn={lampOn} />
			<Layer cam={cam}>
				{/* reflets mouillés des personnages (sous les ombres) */}
				<mask id="reflMask" maskUnits="userSpaceOnUse" x={-3000} y={Y} width={12000} height={260}>
					<rect x={-3000} y={Y} width={12000} height={260} fill="url(#reflFade)" />
				</mask>
				<g opacity={0.2} filter="url(#reflBlur)" mask="url(#reflMask)">
					{heroine && (
						<g transform={`translate(0 ${1.55 * Y}) scale(1 -0.55)`}>
							<Placed x={heroine.x} y={Y} scale={heroine.scale} facing={heroine.facing}>
								<HeroineBody pose={heroine.pose} />
							</Placed>
						</g>
					)}
					{stranger && (
						<g transform={`translate(0 ${1.55 * Y}) scale(1 -0.55)`} opacity={stranger.opacity ?? 1}>
							<Placed x={stranger.x} y={Y} scale={stranger.scale} facing={stranger.facing}>
								<StrangerBody pose={stranger.pose} />
							</Placed>
						</g>
					)}
				</g>
				{/* CALQUE OMBRE 1 : ombre normale de l'héroïne */}
				{heroine?.shadow && (
					<g id="ombre-heroine">
						<Placed x={heroine.x} y={Y} scale={heroine.scale} facing={heroine.facing}>
							<CastShadow {...heroine.shadow} kx={heroine.shadow.kx * heroine.facing} blurId="shadowBlur">
								<HeroineBody pose={heroine.pose} ink={SHADOW_COLOR} />
							</CastShadow>
						</Placed>
					</g>
				)}
				{/* CALQUE OMBRE 2 : ombre étrangère (forme du manteau de l'inconnu) */}
				{foreign && foreign.visible > 0 && (
					<g id="ombre-etrangere" opacity={foreign.visible}>
						<Placed x={foreign.x} y={Y} scale={foreign.scale} facing={foreign.facing}>
							<CastShadow
								kx={foreign.kx * foreign.facing}
								sy={foreign.sy}
								dx={foreign.dx}
								dy={foreign.dy}
								opacity={foreign.opacity ?? 0.88}
								blurId="shadowBlur"
							>
								<StrangerBody
									pose={{
										frame: foreign.frame,
										d: foreign.d,
										settle: foreign.settle,
										walkAmp: foreign.walkAmp,
										headTilt: 0,
										headTurn: 0.4,
										eyeGlow: 0,
										lean: 0,
										claws: 0,
									}}
									ink={SHADOW_COLOR}
								/>
							</CastShadow>
						</Placed>
					</g>
				)}
				{/* L'inconnu : aucune ombre n'est dessinée pour lui */}
				{stranger && (
					<g opacity={stranger.opacity ?? 1}>
						<Placed x={stranger.x} y={Y} scale={stranger.scale} facing={stranger.facing}>
							<StrangerBody pose={stranger.pose} />
						</Placed>
					</g>
				)}
				{heroine && (
					<Placed x={heroine.x} y={Y} scale={heroine.scale} facing={heroine.facing}>
						<HeroineBody pose={heroine.pose} />
					</Placed>
				)}
				{children}
			</Layer>
			<StreetLightFx cam={cam} frame={frame} lampOn={lampOn} />
			<Rain frame={frame} seed={42} opacity={rain} splashBand={[1300, 1900]} />
		</svg>
	);
};
