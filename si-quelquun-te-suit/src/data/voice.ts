// Généré par scripts/voix/generer_voice_ts.py — voix off Higgsfield (Seed Audio) calée sur le film.
// Valeurs en images RÉELLES du film (30 i/s). Pour changer le calage : scripts/voix/calage.py puis ce script.

/** Courbe [image d'histoire, image réelle]. Pente ≤ 1 : seuls les moments calmes sont ralentis, jamais la marche. */
export const WARP: ReadonlyArray<readonly [number, number]> = [
	[0, 0], [2580, 2580], [2645, 2680], [2745, 2801], [3150, 3206],
];

/** Durée réelle du film recalée sur la voix off : 3206 images = 106.9 s. */
export const FILM_DURATION = 3206;

export type VoiceLine = {file: string; from: number; dur: number; who: 'narratrice' | 'serveuse' | 'ombre'; text: string};

/** 40 répliques (public/voix/higgsfield) : narrateur « Andre » (voix d’homme, débit +20), serveuse « Giselle », ombre « Vlad » (grave, lente). */
export const VOICE_LINES: VoiceLine[] = [
	{file: 'voix/higgsfield/l00.wav', from: 6, dur: 69, who: 'narratrice', text: "Si quelqu’un te suit… compte tes ombres."},
	{file: 'voix/higgsfield/l01.wav', from: 126, dur: 33, who: 'narratrice', text: "Il est minuit douze."},
	{file: 'voix/higgsfield/l02.wav', from: 192, dur: 26, who: 'narratrice', text: "Tu rentres à pied."},
	{file: 'voix/higgsfield/l03.wav', from: 254, dur: 39, who: 'narratrice', text: "Derrière toi, des pas."},
	{file: 'voix/higgsfield/l04.wav', from: 300, dur: 77, who: 'narratrice', text: "Tu ralentis. Ils ralentissent."},
	{file: 'voix/higgsfield/l05.wav', from: 382, dur: 22, who: 'narratrice', text: "Tu t’arrêtes."},
	{file: 'voix/higgsfield/l06.wav', from: 440, dur: 36, who: 'narratrice', text: "Deux pas résonnent encore."},
	{file: 'voix/higgsfield/l07.wav', from: 481, dur: 23, who: 'narratrice', text: "Puis plus rien."},
	{file: 'voix/higgsfield/l08.wav', from: 509, dur: 113, who: 'narratrice', text: "Dans la vitre d’un magasin, tu aperçois un homme en manteau gris."},
	{file: 'voix/higgsfield/l09.wav', from: 646, dur: 16, who: 'narratrice', text: "Il te fixe."},
	{file: 'voix/higgsfield/l10.wav', from: 724, dur: 97, who: 'narratrice', text: "Première règle : sous le prochain lampadaire, regarde le sol."},
	{file: 'voix/higgsfield/l11.wav', from: 862, dur: 40, who: 'narratrice', text: "Ton ombre est devant toi."},
	{file: 'voix/higgsfield/l12.wav', from: 930, dur: 55, who: 'narratrice', text: "Mais une deuxième s’allonge à côté."},
	{file: 'voix/higgsfield/l13.wav', from: 1006, dur: 35, who: 'narratrice', text: "Tu regardes celle de l’homme."},
	{file: 'voix/higgsfield/l14.wav', from: 1068, dur: 28, who: 'narratrice', text: "Il n’en a pas."},
	{file: 'voix/higgsfield/l15.wav', from: 1144, dur: 108, who: 'narratrice', text: "Deuxième règle : rejoins un endroit éclairé, où il y a du monde."},
	{file: 'voix/higgsfield/l16.wav', from: 1296, dur: 41, who: 'narratrice', text: "Un café est encore ouvert."},
	{file: 'voix/higgsfield/l17.wav', from: 1446, dur: 56, who: 'narratrice', text: "Tu entres et tu préviens la serveuse."},
	{file: 'voix/higgsfield/l18.wav', from: 1526, dur: 63, who: 'narratrice', text: "Elle t’installe près du comptoir."},
	{file: 'voix/higgsfield/l19.wav', from: 1632, dur: 55, who: 'narratrice', text: "Dehors, l’homme s’arrête devant la vitre."},
	{file: 'voix/higgsfield/l20.wav', from: 1714, dur: 34, who: 'narratrice', text: "Il ne frappe pas."},
	{file: 'voix/higgsfield/l21.wav', from: 1772, dur: 27, who: 'narratrice', text: "Il regarde tes pieds."},
	{file: 'voix/higgsfield/l22.wav', from: 1834, dur: 85, who: 'narratrice', text: "Troisième règle : même à l’abri, recompte tes ombres."},
	{file: 'voix/higgsfield/l23.wav', from: 1936, dur: 22, who: 'narratrice', text: "Une seule."},
	{file: 'voix/higgsfield/l24.wav', from: 1986, dur: 35, who: 'narratrice', text: "Tu souffles enfin."},
	{file: 'voix/higgsfield/l25.wav', from: 2046, dur: 49, who: 'narratrice', text: "La serveuse pose ta tasse."},
	{file: 'voix/higgsfield/l26.wav', from: 2140, dur: 49, who: 'serveuse', text: "Et pour la personne derrière vous ?"},
	{file: 'voix/higgsfield/l27.wav', from: 2256, dur: 34, who: 'narratrice', text: "Tu regardes dans la vitre."},
	{file: 'voix/higgsfield/l28.wav', from: 2326, dur: 67, who: 'narratrice', text: "Une silhouette noire se tient derrière ta chaise."},
	{file: 'voix/higgsfield/l29.wav', from: 2406, dur: 51, who: 'narratrice', text: "Sa main est déjà sur ton épaule."},
	{file: 'voix/higgsfield/l30.wav', from: 2482, dur: 64, who: 'narratrice', text: "Sous la table, ton ombre vient de disparaître."},
	{file: 'voix/higgsfield/l31.wav', from: 2552, dur: 121, who: 'narratrice', text: "Une voix murmure tout près de ton oreille :"},
	{file: 'voix/higgsfield/l32.wav', from: 2680, dur: 116, who: 'ombre', text: "Merci de m’avoir fait entrer."},
	{file: 'voix/higgsfield/l33.wav', from: 2801, dur: 51, who: 'narratrice', text: "L’homme n’a pas franchi la porte."},
	{file: 'voix/higgsfield/l34.wav', from: 2861, dur: 61, who: 'narratrice', text: "Son ombre, si."},
	{file: 'voix/higgsfield/l35.wav', from: 2929, dur: 44, who: 'narratrice', text: "Elle approche son visage du tien."},
	{file: 'voix/higgsfield/l36.wav', from: 3000, dur: 17, who: 'narratrice', text: "Tu fais quoi ?"},
	{file: 'voix/higgsfield/l37.wav', from: 3022, dur: 26, who: 'narratrice', text: "A : tu te retournes."},
	{file: 'voix/higgsfield/l38.wav', from: 3053, dur: 38, who: 'narratrice', text: "B : tu la surveilles dans la vitre."},
	{file: 'voix/higgsfield/l39.wav', from: 3096, dur: 44, who: 'narratrice', text: "Écris A ou B pour la suite."},
];

/** Sous-titres recalés sur la voix : [début, fin] en images réelles, dans l'ordre de SUBTITLES. */
export const SUBTITLE_TIMES: ReadonlyArray<readonly [number, number]> = [
	[42, 91], // …compte tes ombres.
	[126, 175], // Il est minuit douze.
	[192, 234], // Tu rentres à pied.
	[254, 298], // Derrière toi, des pas.
	[300, 380], // Tu ralentis. Ils ralentissent.
	[382, 420], // Tu t’arrêtes.
	[440, 479], // Deux pas résonnent encore.
	[481, 507], // Puis plus rien.
	[509, 576], // Dans la vitre d’un magasin,
	[577, 638], // un homme en manteau gris.
	[646, 678], // Il te fixe.
	[748, 794], // Sous le prochain lampadaire,
	[795, 837], // regarde le sol.
	[862, 918], // Ton ombre est devant toi.
	[930, 1001], // Mais une deuxième s’allonge à côté.
	[1006, 1057], // Tu regardes celle de l’homme.
	[1068, 1112], // Il n’en a pas.
	[1169, 1217], // Rejoins un endroit éclairé,
	[1218, 1268], // où il y a du monde.
	[1296, 1353], // Un café est encore ouvert.
	[1446, 1518], // Tu entres et tu préviens la serveuse.
	[1526, 1605], // Elle t’installe près du comptoir.
	[1632, 1703], // Dehors, l’homme s’arrête devant la vitre.
	[1714, 1764], // Il ne frappe pas.
	[1772, 1815], // Il regarde tes pieds.
	[1860, 1934], // Même à l’abri, recompte tes ombres.
	[1936, 1974], // Une seule.
	[1986, 2037], // Tu souffles enfin.
	[2046, 2111], // La serveuse pose ta tasse.
	[2140, 2205], // « Et pour la personne derrière vous ? »
	[2256, 2306], // Tu regardes dans la vitre.
	[2326, 2352], // Une silhouette noire
	[2353, 2404], // se tient derrière ta chaise.
	[2406, 2473], // Sa main est déjà sur ton épaule.
	[2482, 2499], // Sous la table,
	[2500, 2550], // ton ombre vient de disparaître.
	[2552, 2678], // Une voix murmure tout près de ton oreille :
	[2680, 2799], // « Merci de m’avoir fait entrer. »
	[2801, 2859], // L’homme n’a pas franchi la porte.
	[2861, 2927], // Son ombre, si.
	[2929, 2989], // Elle approche son visage du tien.
];

/** Vote : cartes calées sur « Tu fais quoi ? », « A… », « B… », « Écris A ou B… » (délais en images). */
export const VOTE = {from: 2998, aDelay: 24, bDelay: 55, lineDelay: 98};
