import React from 'react';
import {AbsoluteFill, Sequence, Track, useCurrentFrame, useVideoConfig} from 'remotion';
import {SoundTrack} from './audio/SoundTrack';
import {RULES, SCENES, SUBTITLES} from './data/timing';
import {SUBTITLE_TIMES, VOTE} from './data/voice';
import {Atmosphere} from './effects/Atmosphere';
import {S06Entree, S07Assise, S08Regle3, S09Tasse, S10Revelation, S11Merci, S12Vote} from './scenes/CafeScenes';
import {S01Ouverture, S02Rue, S03Vitrine, S04Regle1, S05Regle2} from './scenes/StreetScenes';
import {RealFrameContext, realRange} from './lib/warp';
import {ChoiceCards, Clock, RuleTitle, Subtitle, TitleCard} from './ui/Text';

export type FilmProps = {
	/** Voix off Higgsfield intégrée (40 répliques calées, public/voix/higgsfield). */
	voixHiggsfield: boolean;
	/** Autre voix off optionnelle : un seul fichier placé dans public/ (ex. "voix/narration_fr.wav"). Vide = aucune. */
	narrationFile: string;
};

const Grain: React.FC = () => {
	const frame = useCurrentFrame();
	return <Atmosphere frame={frame} />;
};

/**
 * SI QUELQU'UN TE SUIT… — Partie 1 : L'ombre de trop. 1080×1920, 30 i/s.
 * Recalé sur la voix off : les scènes sont écrites en images d'histoire (0–3150)
 * et placées en images réelles via realRange() (voir lib/warp.ts).
 */
export const SiQuelquunTeSuit: React.FC<FilmProps> = ({voixHiggsfield, narrationFile}) => {
	const {fps, durationInFrames} = useVideoConfig();
	const realFrame = useCurrentFrame();
	const S = SCENES;
	const title = realRange(6, 112);
	const clock12 = realRange(130, 11 * fps);
	const clock13 = realRange(1990, 50);
	return (
		<RealFrameContext.Provider value={realFrame}>
		<AbsoluteFill style={{backgroundColor: '#05060c'}}>
			<Track name="Scènes">
				<Sequence name="01 Ouverture" {...realRange(S.s01Ouverture.from, S.s01Ouverture.dur)}>
					<S01Ouverture />
				</Sequence>
				<Sequence name="02 Rue" {...realRange(S.s02Rue.from, S.s02Rue.dur)}>
					<S02Rue />
				</Sequence>
				<Sequence name="03 Vitrine" {...realRange(S.s03Vitrine.from, S.s03Vitrine.dur)}>
					<S03Vitrine />
				</Sequence>
				<Sequence name="04 Règle 1" {...realRange(S.s04Regle1.from, S.s04Regle1.dur)}>
					<S04Regle1 />
				</Sequence>
				<Sequence name="05 Règle 2" {...realRange(S.s05Regle2.from, S.s05Regle2.dur)}>
					<S05Regle2 />
				</Sequence>
				<Sequence name="06 Entrée" {...realRange(S.s06Entree.from, S.s06Entree.dur)}>
					<S06Entree />
				</Sequence>
				<Sequence name="07 Assise" {...realRange(S.s07Assise.from, S.s07Assise.dur)}>
					<S07Assise />
				</Sequence>
				<Sequence name="08 Règle 3" {...realRange(S.s08Regle3.from, S.s08Regle3.dur)}>
					<S08Regle3 />
				</Sequence>
				<Sequence name="09 Tasse" {...realRange(S.s09Tasse.from, S.s09Tasse.dur)}>
					<S09Tasse />
				</Sequence>
				<Sequence name="10 Révélation" {...realRange(S.s10Revelation.from, S.s10Revelation.dur)}>
					<S10Revelation />
				</Sequence>
				<Sequence name="11 Merci" {...realRange(S.s11Merci.from, S.s11Merci.dur)}>
					<S11Merci />
				</Sequence>
				<Sequence name="12 Vote" {...realRange(S.s12Vote.from, S.s12Vote.dur)}>
					<S12Vote />
				</Sequence>
			</Track>
			<Grain />
			<Track name="Titres">
				<Sequence name="Titre" {...title}>
					<TitleCard durationInFrames={title.durationInFrames} />
				</Sequence>
				{RULES.map((r) => {
					const rr = realRange(r.from, r.to - r.from);
					return (
						<Sequence key={r.n} name={`Règle ${r.n}`} {...rr}>
							<RuleTitle n={r.n} rule={r.rule} durationInFrames={rr.durationInFrames} />
						</Sequence>
					);
				})}
				<Sequence name="Choix A/B" from={VOTE.from} durationInFrames={durationInFrames - VOTE.from}>
					<ChoiceCards durationInFrames={durationInFrames - VOTE.from} aDelay={VOTE.aDelay} bDelay={VOTE.bDelay} lineDelay={VOTE.lineDelay} />
				</Sequence>
			</Track>
			<Track name="Horloge">
				<Sequence name="Horloge 00:12" {...clock12} layout="none">
					<Clock time="00:12" durationInFrames={clock12.durationInFrames} />
				</Sequence>
				<Sequence name="Horloge 00:13" {...clock13} layout="none">
					<Clock time="00:13" durationInFrames={clock13.durationInFrames} />
				</Sequence>
			</Track>
			<Track name="Sous-titres">
				{SUBTITLES.map((s, i) => {
					// calés sur la voix off (data/voice.ts)
					const [from, to] = SUBTITLE_TIMES[i];
					return (
						<Sequence key={i} name={s.parts.map((p) => p.t).join('').replace(/\n/g, ' ')} from={from} durationInFrames={to - from}>
							<Subtitle parts={s.parts} durationInFrames={to - from} y={s.y} size={s.size} italic={s.italic} />
						</Sequence>
					);
				})}
			</Track>
			<SoundTrack voixHiggsfield={voixHiggsfield} narrationFile={narrationFile} />
		</AbsoluteFill>
		</RealFrameContext.Provider>
	);
};
