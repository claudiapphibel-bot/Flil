import {Audio} from '@remotion/media';
import React from 'react';
import {AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig} from 'remotion';
import {Footsteps, sfx} from './audio/Sfx';
import {heroinePose, HEROINE_LEGS} from './characters/Heroine';
import {shadowFromLamp} from './effects/CastShadow';
import {Atmosphere} from './effects/Atmosphere';
import {lerpK} from './lib/math';
import {distanceAt, footfallFrames, snapStop, speedAt} from './lib/walk';
import {StreetShot} from './scenes/StreetShot';
import {STREET} from './sets/Street';
import {Clock, Subtitle} from './ui/Text';

const X0 = 1500;
const SCALE = 1.25;
const KEYS = snapStop(
	[
		[0, 6.2],
		[140, 6.2],
		[205, 0],
	],
	HEROINE_LEGS.step,
);

const TestPicture: React.FC = () => {
	const frame = useCurrentFrame();
	const d = distanceAt(frame, KEYS);
	const v = speedAt(frame, KEYS);
	const settle = lerpK(frame, [205, 222], [0, 1]);
	const hx = X0 + d * SCALE;
	const kx = shadowFromLamp(hx, STREET.lampX, 300, 1.5);
	const pose = heroinePose({
		frame,
		d,
		settle,
		walkAmp: v / 6.2,
		headTurn: 0.55,
		look: {x: lerpK(frame, [200, 230], [0.5, -0.95]), y: lerpK(frame, [200, 230], [0, 0.15])},
		brows: lerpK(frame, [150, 230], [0.35, 1]),
		eyeOpen: lerpK(frame, [215, 235], [1, 1.25]),
		mouthOpen: lerpK(frame, [228, 240, 260], [0, 0.35, 0.15]),
		lean: lerpK(frame, [200, 230], [3, -2]),
	});
	return (
		<StreetShot
			frame={frame}
			cam={{x: hx + 160, y: 1340, zoom: lerpK(frame, [180, 300], [1.0, 1.12])}}
			heroine={{x: X0, scale: SCALE, facing: 1, pose, shadow: {kx, sy: 0.3}}}
			foreign={{
				x: X0 - 40,
				d,
				settle,
				walkAmp: v / 6.2,
				frame,
				scale: SCALE,
				facing: 1,
				kx: kx * 0.3 + 0.15,
				sy: 0.6,
				dy: 6,
				visible: 1,
			}}
		/>
	);
};

export const TestOmbres10s: React.FC = () => {
	const {fps} = useVideoConfig();
	const steps = footfallFrames(KEYS, HEROINE_LEGS.step, 0, 205);
	return (
		<AbsoluteFill style={{backgroundColor: '#05060c'}}>
			<TestPicture />
			<Atmosphere frame={0} />
			<Sequence name="Horloge" durationInFrames={10 * fps} layout="none">
				<Clock time="00:12" durationInFrames={10 * fps} />
			</Sequence>
			<Sequence name="ST Des pas" from={0.3 * fps} durationInFrames={2.7 * fps}>
				<Subtitle y="haut" durationInFrames={2.7 * fps} parts={[{t: 'Derrière toi, '}, {t: 'des pas.', red: true}]} />
			</Sequence>
			<Sequence name="ST Ralentis" from={3.3 * fps} durationInFrames={3.3 * fps}>
				<Subtitle y="haut" durationInFrames={3.3 * fps} parts={[{t: 'Tu ralentis.'}, {t: '\nIls ralentissent.'}]} />
			</Sequence>
			<Sequence name="ST Deux pas" from={7 * fps} durationInFrames={3 * fps}>
				<Subtitle y="haut" durationInFrames={3 * fps} parts={[{t: 'Deux pas '}, {t: 'résonnent encore.', red: true}]} />
			</Sequence>
			<Audio name="Pluie" src={sfx('pluie')} loop volume={0.45} />
			<Footsteps frames={steps} volume={0.75} />
			<Footsteps frames={steps.filter((f) => f < 190)} heavy volume={0.35} offset={7} />
			<Footsteps frames={[226, 246]} heavy volume={0.7} />
		</AbsoluteFill>
	);
};
