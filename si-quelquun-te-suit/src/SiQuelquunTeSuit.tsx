import React from 'react';
import {AbsoluteFill, Sequence, Track, useCurrentFrame, useVideoConfig} from 'remotion';
import {SoundTrack} from './audio/SoundTrack';
import {RULES, SCENES, SUBTITLES} from './data/timing';
import {Atmosphere} from './effects/Atmosphere';
import {S06Entree, S07Assise, S08Regle3, S09Tasse, S10Revelation, S11Merci, S12Vote} from './scenes/CafeScenes';
import {S01Ouverture, S02Rue, S03Vitrine, S04Regle1, S05Regle2} from './scenes/StreetScenes';
import {ChoiceCards, Clock, RuleTitle, Subtitle, TitleCard} from './ui/Text';

export type FilmProps = {
	/** Voix off française optionnelle : nom d'un fichier placé dans public/ (ex. "voix/narration_fr.wav"). Vide = aucune. */
	narrationFile: string;
};

const Grain: React.FC = () => {
	const frame = useCurrentFrame();
	return <Atmosphere frame={frame} />;
};

/** SI QUELQU'UN TE SUIT… — Partie 1 : L'ombre de trop. 1080×1920, 30 i/s, 105 s. */
export const SiQuelquunTeSuit: React.FC<FilmProps> = ({narrationFile}) => {
	const {fps} = useVideoConfig();
	const S = SCENES;
	return (
		<AbsoluteFill style={{backgroundColor: '#05060c'}}>
			<Track name="Scènes">
				<Sequence name="01 Ouverture" from={S.s01Ouverture.from} durationInFrames={S.s01Ouverture.dur}>
					<S01Ouverture />
				</Sequence>
				<Sequence name="02 Rue" from={S.s02Rue.from} durationInFrames={S.s02Rue.dur}>
					<S02Rue />
				</Sequence>
				<Sequence name="03 Vitrine" from={S.s03Vitrine.from} durationInFrames={S.s03Vitrine.dur}>
					<S03Vitrine />
				</Sequence>
				<Sequence name="04 Règle 1" from={S.s04Regle1.from} durationInFrames={S.s04Regle1.dur}>
					<S04Regle1 />
				</Sequence>
				<Sequence name="05 Règle 2" from={S.s05Regle2.from} durationInFrames={S.s05Regle2.dur}>
					<S05Regle2 />
				</Sequence>
				<Sequence name="06 Entrée" from={S.s06Entree.from} durationInFrames={S.s06Entree.dur}>
					<S06Entree />
				</Sequence>
				<Sequence name="07 Assise" from={S.s07Assise.from} durationInFrames={S.s07Assise.dur}>
					<S07Assise />
				</Sequence>
				<Sequence name="08 Règle 3" from={S.s08Regle3.from} durationInFrames={S.s08Regle3.dur}>
					<S08Regle3 />
				</Sequence>
				<Sequence name="09 Tasse" from={S.s09Tasse.from} durationInFrames={S.s09Tasse.dur}>
					<S09Tasse />
				</Sequence>
				<Sequence name="10 Révélation" from={S.s10Revelation.from} durationInFrames={S.s10Revelation.dur}>
					<S10Revelation />
				</Sequence>
				<Sequence name="11 Merci" from={S.s11Merci.from} durationInFrames={S.s11Merci.dur}>
					<S11Merci />
				</Sequence>
				<Sequence name="12 Vote" from={S.s12Vote.from} durationInFrames={S.s12Vote.dur}>
					<S12Vote />
				</Sequence>
			</Track>
			<Grain />
			<Track name="Titres">
				<Sequence name="Titre" from={6} durationInFrames={112}>
					<TitleCard durationInFrames={112} />
				</Sequence>
				{RULES.map((r) => (
					<Sequence key={r.n} name={`Règle ${r.n}`} from={r.from} durationInFrames={r.to - r.from}>
						<RuleTitle n={r.n} rule={r.rule} durationInFrames={r.to - r.from} />
					</Sequence>
				))}
				<Sequence name="Choix A/B" from={2944} durationInFrames={206}>
					<ChoiceCards durationInFrames={206} />
				</Sequence>
			</Track>
			<Track name="Horloge">
				<Sequence name="Horloge 00:12" from={130} durationInFrames={11 * fps} layout="none">
					<Clock time="00:12" durationInFrames={11 * fps} />
				</Sequence>
				<Sequence name="Horloge 00:13" from={1990} durationInFrames={50} layout="none">
					<Clock time="00:13" durationInFrames={50} />
				</Sequence>
			</Track>
			<Track name="Sous-titres">
				{SUBTITLES.map((s, i) => (
					<Sequence key={i} name={s.parts.map((p) => p.t).join('').replace(/\n/g, ' ')} from={s.from} durationInFrames={s.to - s.from}>
						<Subtitle parts={s.parts} durationInFrames={s.to - s.from} y={s.y} size={s.size} italic={s.italic} />
					</Sequence>
				))}
			</Track>
			<SoundTrack narrationFile={narrationFile} />
		</AbsoluteFill>
	);
};
