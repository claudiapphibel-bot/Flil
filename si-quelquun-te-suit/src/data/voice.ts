// Généré par scripts/voix/generer_voice_ts.py — voix off Higgsfield (Seed Audio) calée sur le film.
// Valeurs en images RÉELLES du film (30 i/s). Pour changer le calage : scripts/voix/calage.py puis ce script.

/** Courbe [image d'histoire, image réelle]. Pente ≤ 1 : seuls les moments calmes sont ralentis, jamais la marche. */
export const WARP: ReadonlyArray<readonly [number, number]> = [
	[0, 0], [300, 300], [376, 412], [415, 472], [433, 490], [480, 630], [720, 870], [1140, 1340], [1620, 1820], [1830, 2083], [1936, 2252], [2040, 2365], [2250, 2575], [2290, 2660], [2400, 2790], [2500, 2900], [2580, 3020], [2645, 3160], [2742, 3285], [2805, 3365], [2873, 3435], [2940, 3502], [3150, 3790],
];

/** Durée réelle du film recalée sur la voix off : 3790 images = 126.3 s. */
export const FILM_DURATION = 3790;

export type VoiceLine = {file: string; from: number; dur: number; who: 'narratrice' | 'serveuse' | 'ombre'; text: string};

/** 40 répliques (public/voix/higgsfield) : narratrice « Céline », serveuse « Giselle », ombre « Vlad » (grave, lente). */
export const VOICE_LINES: VoiceLine[] = [
	{file: 'voix/higgsfield/l00.wav', from: 6, dur: 124, who: 'narratrice', text: "Si quelqu’un te suit… compte tes ombres."},
	{file: 'voix/higgsfield/l01.wav', from: 137, dur: 38, who: 'narratrice', text: "Il est minuit douze."},
	{file: 'voix/higgsfield/l02.wav', from: 186, dur: 53, who: 'narratrice', text: "Tu rentres à pied."},
	{file: 'voix/higgsfield/l03.wav', from: 246, dur: 63, who: 'narratrice', text: "Derrière toi, des pas."},
	{file: 'voix/higgsfield/l04.wav', from: 316, dur: 92, who: 'narratrice', text: "Tu ralentis. Ils ralentissent."},
	{file: 'voix/higgsfield/l05.wav', from: 415, dur: 52, who: 'narratrice', text: "Tu t’arrêtes."},
	{file: 'voix/higgsfield/l06.wav', from: 511, dur: 71, who: 'narratrice', text: "Deux pas résonnent encore."},
	{file: 'voix/higgsfield/l07.wav', from: 600, dur: 59, who: 'narratrice', text: "Puis plus rien."},
	{file: 'voix/higgsfield/l08.wav', from: 666, dur: 127, who: 'narratrice', text: "Dans la vitre d’un magasin, tu aperçois un homme en manteau gris."},
	{file: 'voix/higgsfield/l09.wav', from: 800, dur: 36, who: 'narratrice', text: "Il te fixe."},
	{file: 'voix/higgsfield/l10.wav', from: 874, dur: 145, who: 'narratrice', text: "Première règle : sous le prochain lampadaire, regarde le sol."},
	{file: 'voix/higgsfield/l11.wav', from: 1029, dur: 80, who: 'narratrice', text: "Ton ombre est devant toi."},
	{file: 'voix/higgsfield/l12.wav', from: 1116, dur: 76, who: 'narratrice', text: "Mais une deuxième s’allonge à côté."},
	{file: 'voix/higgsfield/l13.wav', from: 1199, dur: 51, who: 'narratrice', text: "Tu regardes celle de l’homme."},
	{file: 'voix/higgsfield/l14.wav', from: 1259, dur: 29, who: 'narratrice', text: "Il n’en a pas."},
	{file: 'voix/higgsfield/l15.wav', from: 1344, dur: 158, who: 'narratrice', text: "Deuxième règle : rejoins un endroit éclairé, où il y a du monde."},
	{file: 'voix/higgsfield/l16.wav', from: 1509, dur: 80, who: 'narratrice', text: "Un café est encore ouvert."},
	{file: 'voix/higgsfield/l17.wav', from: 1634, dur: 95, who: 'narratrice', text: "Tu entres et tu préviens la serveuse."},
	{file: 'voix/higgsfield/l18.wav', from: 1736, dur: 59, who: 'narratrice', text: "Elle t’installe près du comptoir."},
	{file: 'voix/higgsfield/l19.wav', from: 1835, dur: 103, who: 'narratrice', text: "Dehors, l’homme s’arrête devant la vitre."},
	{file: 'voix/higgsfield/l20.wav', from: 1945, dur: 35, who: 'narratrice', text: "Il ne frappe pas."},
	{file: 'voix/higgsfield/l21.wav', from: 2010, dur: 33, who: 'narratrice', text: "Il regarde tes pieds."},
	{file: 'voix/higgsfield/l22.wav', from: 2089, dur: 157, who: 'narratrice', text: "Troisième règle : même à l’abri, recompte tes ombres."},
	{file: 'voix/higgsfield/l23.wav', from: 2253, dur: 40, who: 'narratrice', text: "Une seule."},
	{file: 'voix/higgsfield/l24.wav', from: 2306, dur: 52, who: 'narratrice', text: "Tu souffles enfin."},
	{file: 'voix/higgsfield/l25.wav', from: 2371, dur: 54, who: 'narratrice', text: "La serveuse pose ta tasse."},
	{file: 'voix/higgsfield/l26.wav', from: 2465, dur: 49, who: 'serveuse', text: "Et pour la personne derrière vous ?"},
	{file: 'voix/higgsfield/l27.wav', from: 2579, dur: 69, who: 'narratrice', text: "Tu regardes dans la vitre."},
	{file: 'voix/higgsfield/l28.wav', from: 2660, dur: 127, who: 'narratrice', text: "Une silhouette noire se tient derrière ta chaise."},
	{file: 'voix/higgsfield/l29.wav', from: 2812, dur: 69, who: 'narratrice', text: "Sa main est déjà sur ton épaule."},
	{file: 'voix/higgsfield/l30.wav', from: 2900, dur: 104, who: 'narratrice', text: "Sous la table, ton ombre vient de disparaître."},
	{file: 'voix/higgsfield/l31.wav', from: 3029, dur: 122, who: 'narratrice', text: "Une voix murmure tout près de ton oreille :"},
	{file: 'voix/higgsfield/l32.wav', from: 3160, dur: 116, who: 'ombre', text: "Merci de m’avoir fait entrer."},
	{file: 'voix/higgsfield/l33.wav', from: 3285, dur: 70, who: 'narratrice', text: "L’homme n’a pas franchi la porte."},
	{file: 'voix/higgsfield/l34.wav', from: 3365, dur: 60, who: 'narratrice', text: "Son ombre, si."},
	{file: 'voix/higgsfield/l35.wav', from: 3435, dur: 61, who: 'narratrice', text: "Elle approche son visage du tien."},
	{file: 'voix/higgsfield/l36.wav', from: 3506, dur: 21, who: 'narratrice', text: "Tu fais quoi ?"},
	{file: 'voix/higgsfield/l37.wav', from: 3534, dur: 51, who: 'narratrice', text: "A : tu te retournes."},
	{file: 'voix/higgsfield/l38.wav', from: 3592, dur: 51, who: 'narratrice', text: "B : tu la surveilles dans la vitre."},
	{file: 'voix/higgsfield/l39.wav', from: 3650, dur: 104, who: 'narratrice', text: "Écris A ou B pour la suite."},
];

/** Sous-titres recalés sur la voix : [début, fin] en images réelles, dans l'ordre de SUBTITLES. */
export const SUBTITLE_TIMES: ReadonlyArray<readonly [number, number]> = [
	[73, 135], // …compte tes ombres.
	[137, 184], // Il est minuit douze.
	[186, 244], // Tu rentres à pied.
	[246, 314], // Derrière toi, des pas.
	[316, 413], // Tu ralentis. Ils ralentissent.
	[415, 483], // Tu t’arrêtes.
	[511, 598], // Deux pas résonnent encore.
	[600, 664], // Puis plus rien.
	[666, 742], // Dans la vitre d’un magasin,
	[743, 798], // un homme en manteau gris.
	[800, 852], // Il te fixe.
	[910, 980], // Sous le prochain lampadaire,
	[981, 1027], // regarde le sol.
	[1029, 1114], // Ton ombre est devant toi.
	[1116, 1197], // Mais une deuxième s’allonge à côté.
	[1199, 1257], // Tu regardes celle de l’homme.
	[1259, 1304], // Il n’en a pas.
	[1382, 1452], // Rejoins un endroit éclairé,
	[1453, 1507], // où il y a du monde.
	[1509, 1605], // Un café est encore ouvert.
	[1634, 1734], // Tu entres et tu préviens la serveuse.
	[1736, 1811], // Elle t’installe près du comptoir.
	[1835, 1943], // Dehors, l’homme s’arrête devant la vitre.
	[1945, 1996], // Il ne frappe pas.
	[2010, 2059], // Il regarde tes pieds.
	[2138, 2251], // Même à l’abri, recompte tes ombres.
	[2253, 2304], // Une seule.
	[2306, 2369], // Tu souffles enfin.
	[2371, 2441], // La serveuse pose ta tasse.
	[2465, 2530], // « Et pour la personne derrière vous ? »
	[2579, 2658], // Tu regardes dans la vitre.
	[2660, 2713], // Une silhouette noire
	[2714, 2803], // se tient derrière ta chaise.
	[2812, 2897], // Sa main est déjà sur ton épaule.
	[2900, 2930], // Sous la table,
	[2931, 3020], // ton ombre vient de disparaître.
	[3029, 3158], // Une voix murmure tout près de ton oreille :
	[3160, 3283], // « Merci de m’avoir fait entrer. »
	[3285, 3363], // L’homme n’a pas franchi la porte.
	[3365, 3433], // Son ombre, si.
	[3435, 3504], // Elle approche son visage du tien.
];

/** Vote : cartes calées sur « Tu fais quoi ? », « A… », « B… », « Écris A ou B… » (délais en images). */
export const VOTE = {from: 3504, aDelay: 30, bDelay: 88, lineDelay: 146};
