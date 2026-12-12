import React from 'react';
import {AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT} from './fonts';

/** Marges de sécurité (vertical 9:16) : généreuses en haut, en bas et à droite. */
export const SAFE = {top: 210, bottom: 330, left: 64, right: 130};

export const RED = '#ff3b3b';
export const GOLD = '#f5c451';

export type Part = {t: string; red?: boolean};

const outline = (w: number): React.CSSProperties => ({
	WebkitTextStroke: `${w}px #07070c`,
	paintOrder: 'stroke fill',
	textShadow: '0 6px 18px rgba(0,0,0,0.85)',
});

const fadeInOut = (frame: number, dur: number, fin = 6, fout = 6) =>
	interpolate(frame, [0, fin, dur - fout, dur], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/** Sous-titre : blanc, contour sombre, mots importants en rouge, deux lignes max. */
export const Subtitle: React.FC<{
	parts: Part[];
	durationInFrames: number;
	y: 'haut' | 'bas' | 'milieu';
	size?: number;
	italic?: boolean;
}> = ({parts, durationInFrames, y, size = 58, italic}) => {
	const frame = useCurrentFrame();
	const o = fadeInOut(frame, durationInFrames, 5, 5);
	const pos: React.CSSProperties =
		y === 'haut' ? {top: SAFE.top + 170} : y === 'bas' ? {bottom: SAFE.bottom} : {top: 860};
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<div
				style={{
					position: 'absolute',
					left: SAFE.left,
					right: SAFE.right,
					...pos,
					textAlign: 'center',
					fontFamily: FONT,
					fontWeight: 800,
					fontSize: size,
					lineHeight: 1.12,
					whiteSpace: 'pre-line',
					color: '#fff',
					fontStyle: italic ? 'italic' : 'normal',
					opacity: o,
					translate: `0 ${interpolate(frame, [0, 8], [14, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)})}px`,
					...outline(12),
				}}
			>
				{parts.map((p, i) => (
					<span key={i} style={{color: p.red ? RED : '#fff'}}>
						{p.t}
					</span>
				))}
			</div>
		</AbsoluteFill>
	);
};

/** Titre de règle, doré. */
export const RuleTitle: React.FC<{n: string; rule: string; durationInFrames: number}> = ({n, rule, durationInFrames}) => {
	const frame = useCurrentFrame();
	const o = fadeInOut(frame, durationInFrames, 8, 10);
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<div
				style={{
					position: 'absolute',
					top: SAFE.top,
					left: SAFE.left,
					right: SAFE.right,
					textAlign: 'center',
					fontFamily: FONT,
					color: GOLD,
					opacity: o,
					scale: interpolate(frame, [0, 10], [0.92, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2))}),
					...outline(12),
				}}
			>
				<div style={{fontSize: 46, fontWeight: 800, letterSpacing: 6}}>RÈGLE N°{n}</div>
				<div style={{fontSize: 74, fontWeight: 900, lineHeight: 1.05, marginTop: 6}}>{rule}</div>
			</div>
		</AbsoluteFill>
	);
};

/** Horloge discrète. */
export const Clock: React.FC<{time: string; durationInFrames: number}> = ({time, durationInFrames}) => {
	const frame = useCurrentFrame();
	const o = fadeInOut(frame, durationInFrames, 10, 10) * 0.9;
	const colon = Math.floor(frame / 15) % 2 === 0 ? 1 : 0.25;
	const [h, m] = time.split(':');
	return (
		<div
			style={{
				position: 'absolute',
				top: SAFE.top - 90,
				left: SAFE.left,
				fontFamily: FONT,
				fontWeight: 700,
				fontSize: 44,
				color: '#ff6a5a',
				opacity: o,
				letterSpacing: 3,
				padding: '6px 16px',
				borderRadius: 10,
				background: 'rgba(5,6,14,0.55)',
				border: '2px solid rgba(255,106,90,0.35)',
				textShadow: '0 0 14px rgba(255,80,60,0.7)',
			}}
		>
			{h}
			<span style={{opacity: colon}}>:</span>
			{m}
		</div>
	);
};

/** Titre d'ouverture. */
export const TitleCard: React.FC<{durationInFrames: number}> = ({durationInFrames}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const o = fadeInOut(frame, durationInFrames, 10, 8);
	return (
		<AbsoluteFill style={{pointerEvents: 'none'}}>
			<div
				style={{
					position: 'absolute',
					top: SAFE.top - 20,
					left: SAFE.left,
					right: SAFE.right - 70,
					textAlign: 'center',
					fontFamily: FONT,
					opacity: o,
				}}
			>
				<div
					style={{
						fontSize: 96,
						fontWeight: 900,
						lineHeight: 1,
						color: '#fff',
						letterSpacing: interpolate(frame, [0, 2 * fps], [12, 2], {extrapolateRight: 'clamp'}),
						...outline(14),
					}}
				>
					SI QUELQU’UN
					<br />
					<span style={{color: RED}}>TE SUIT…</span>
				</div>
				<div
					style={{
						marginTop: 26,
						display: 'inline-block',
						fontSize: 30,
						fontWeight: 800,
						letterSpacing: 8,
						color: '#e9e3ff',
						padding: '8px 18px',
						border: '2px solid rgba(233,227,255,0.6)',
						borderRadius: 8,
						background: 'rgba(5,6,14,0.5)',
					}}
				>
					FICTION HORRIFIQUE
				</div>
				<div style={{marginTop: 18, fontSize: 32, fontWeight: 700, color: GOLD, ...outline(8)}}>Partie 1 — L’ombre de trop</div>
			</div>
		</AbsoluteFill>
	);
};

/** Choix final A / B : éléments visuels (pas des boutons). */
export const ChoiceCards: React.FC<{durationInFrames: number; aDelay?: number; bDelay?: number; lineDelay?: number}> = ({
	durationInFrames,
	aDelay,
	bDelay,
	lineDelay,
}) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const dA = aDelay ?? Math.round(0.7 * fps);
	const dB = bDelay ?? Math.round(1.1 * fps);
	const dL = lineDelay ?? 2 * fps;
	const o = fadeInOut(frame, durationInFrames, 8, 1);
	const card = (delay: number): React.CSSProperties => ({
		opacity: interpolate(frame, [delay, delay + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
		translate: `${interpolate(frame, [delay, delay + 12], [-40, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)})}px 0`,
		display: 'flex',
		alignItems: 'center',
		gap: 22,
		padding: '18px 26px',
		borderRadius: 22,
		background: 'rgba(8,8,16,0.78)',
		border: '3px solid rgba(255,255,255,0.25)',
		marginTop: 18,
	});
	const badge = (color: string): React.CSSProperties => ({
		width: 74,
		height: 74,
		borderRadius: 16,
		background: color,
		color: '#0b0b12',
		fontSize: 52,
		fontWeight: 900,
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'center',
		flexShrink: 0,
	});
	return (
		<AbsoluteFill style={{pointerEvents: 'none', fontFamily: FONT}}>
			<div style={{position: 'absolute', left: SAFE.left, right: SAFE.right, bottom: SAFE.bottom - 60, opacity: o}}>
				<div style={{textAlign: 'center', fontSize: 92, fontWeight: 900, color: RED, ...outline(14)}}>TU FAIS QUOI ?</div>
				<div style={card(dA)}>
					<div style={badge('#ff5a4f')}>A</div>
					<div style={{color: '#fff', fontSize: 46, fontWeight: 800}}>JE ME RETOURNE</div>
				</div>
				<div style={card(dB)}>
					<div style={badge(GOLD)}>B</div>
					<div style={{color: '#fff', fontSize: 46, fontWeight: 800}}>JE SURVEILLE LE REFLET</div>
				</div>
				<div
					style={{
						marginTop: 26,
						textAlign: 'center',
						fontSize: 42,
						fontWeight: 800,
						color: '#fff',
						opacity: interpolate(frame, [dL, dL + 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}),
						...outline(10),
					}}
				>
					Écris <span style={{color: RED}}>A</span> ou <span style={{color: GOLD}}>B</span> pour la suite.
				</div>
			</div>
		</AbsoluteFill>
	);
};
