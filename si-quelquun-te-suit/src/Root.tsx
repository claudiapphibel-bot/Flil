import './ui/fonts';
import React from 'react';
import {Composition} from 'remotion';
import {FILM_DURATION} from './data/voice';
import {SiQuelquunTeSuit} from './SiQuelquunTeSuit';
import {TestOmbres10s} from './TestOmbres10s';

export const RemotionRoot: React.FC = () => {
	return (
		<>
			<Composition
				id="SiQuelquunTeSuit"
				component={SiQuelquunTeSuit}
				durationInFrames={FILM_DURATION}
				fps={30}
				width={1080}
				height={1920}
				defaultProps={{voixHiggsfield: true, narrationFile: ''}}
			/>
			<Composition id="TestOmbres10s" component={TestOmbres10s} durationInFrames={300} fps={30} width={1080} height={1920} />
		</>
	);
};
