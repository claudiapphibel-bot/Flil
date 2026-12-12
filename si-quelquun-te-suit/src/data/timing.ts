import {lerpK, wobble} from '../lib/math';
import type {Part} from '../ui/Text';

/** 30 images/s — 105 s — 3 150 images. Toutes les valeurs sont en images globales. */
export const FPS = 30;
export const TOTAL = 3150;

export const SCENES = {
	s01Ouverture: {from: 0, dur: 120},
	s02Rue: {from: 120, dur: 360},
	s03Vitrine: {from: 480, dur: 240},
	s04Regle1: {from: 720, dur: 420},
	s05Regle2: {from: 1140, dur: 300},
	s06Entree: {from: 1440, dur: 180},
	s07Assise: {from: 1620, dur: 210},
	s08Regle3: {from: 1830, dur: 210},
	s09Tasse: {from: 2040, dur: 210},
	s10Revelation: {from: 2250, dur: 330},
	s11Merci: {from: 2580, dur: 360},
	s12Vote: {from: 2940, dur: 210},
} as const;

export type Sub = {from: number; to: number; y: 'haut' | 'bas' | 'milieu'; parts: Part[]; size?: number; italic?: boolean};

/** Sous-titres = narration complète, découpée en groupes de 3 à 6 mots (2 lignes max). */
export const SUBTITLES: Sub[] = [
	{from: 66, to: 118, y: 'bas', parts: [{t: '…compte tes '}, {t: 'ombres.', red: true}]},
	{from: 126, to: 188, y: 'haut', parts: [{t: 'Il est '}, {t: 'minuit douze.', red: true}]},
	{from: 192, to: 250, y: 'haut', parts: [{t: 'Tu rentres à pied.'}]},
	{from: 254, to: 312, y: 'haut', parts: [{t: 'Derrière toi, '}, {t: 'des pas.', red: true}]},
	{from: 316, to: 372, y: 'haut', parts: [{t: 'Tu ralentis.\nIls ralentissent.'}]},
	{from: 376, to: 410, y: 'haut', parts: [{t: 'Tu t’arrêtes.'}]},
	{from: 413, to: 452, y: 'haut', parts: [{t: 'Deux pas '}, {t: 'résonnent encore.', red: true}]},
	{from: 455, to: 478, y: 'haut', parts: [{t: 'Puis plus rien.'}]},
	{from: 488, to: 560, y: 'haut', parts: [{t: 'Dans la vitre\nd’un magasin,'}]},
	{from: 563, to: 640, y: 'haut', parts: [{t: 'un homme en\n'}, {t: 'manteau gris.', red: true}]},
	{from: 646, to: 716, y: 'haut', parts: [{t: 'Il te '}, {t: 'fixe.', red: true}], size: 84},
	{from: 732, to: 792, y: 'haut', parts: [{t: 'Sous le prochain\nlampadaire,'}]},
	{from: 795, to: 852, y: 'haut', parts: [{t: 'regarde le '}, {t: 'sol.', red: true}]},
	{from: 862, to: 926, y: 'haut', parts: [{t: 'Ton ombre\nest devant toi.'}]},
	{from: 930, to: 1000, y: 'haut', parts: [{t: 'Mais une '}, {t: 'deuxième', red: true}, {t: '\ns’allonge à côté.'}]},
	{from: 1006, to: 1062, y: 'haut', parts: [{t: 'Tu regardes\ncelle de l’homme.'}]},
	{from: 1068, to: 1136, y: 'haut', parts: [{t: 'Il '}, {t: 'n’en a pas.', red: true}], size: 84},
	{from: 1152, to: 1215, y: 'haut', parts: [{t: 'Rejoins un endroit\néclairé,'}]},
	{from: 1218, to: 1288, y: 'haut', parts: [{t: 'où il y a du monde.'}]},
	{from: 1296, to: 1372, y: 'haut', parts: [{t: 'Un café est\nencore ouvert.'}]},
	{from: 1446, to: 1522, y: 'haut', parts: [{t: 'Tu entres et tu\npréviens la serveuse.'}]},
	{from: 1526, to: 1615, y: 'haut', parts: [{t: 'Elle t’installe\nprès du comptoir.'}]},
	{from: 1632, to: 1710, y: 'bas', parts: [{t: 'Dehors, l’homme\ns’arrête devant la vitre.'}]},
	{from: 1714, to: 1768, y: 'bas', parts: [{t: 'Il ne frappe pas.'}]},
	{from: 1772, to: 1828, y: 'bas', parts: [{t: 'Il regarde '}, {t: 'tes pieds.', red: true}]},
	{from: 1842, to: 1930, y: 'haut', parts: [{t: 'Même à l’abri,\nrecompte tes ombres.'}]},
	{from: 1936, to: 1982, y: 'bas', parts: [{t: 'Une '}, {t: 'seule.', red: true}], size: 84},
	{from: 1986, to: 2038, y: 'bas', parts: [{t: 'Tu souffles enfin.'}]},
	{from: 2046, to: 2112, y: 'haut', parts: [{t: 'La serveuse\npose ta tasse.'}]},
	{from: 2140, to: 2246, y: 'haut', parts: [{t: '« Et pour la personne\n'}, {t: 'derrière vous', red: true}, {t: ' ? »'}], italic: true},
	{from: 2256, to: 2322, y: 'bas', parts: [{t: 'Tu regardes\ndans la vitre.'}]},
	{from: 2326, to: 2362, y: 'bas', parts: [{t: 'Une silhouette noire'}]},
	{from: 2364, to: 2402, y: 'bas', parts: [{t: 'se tient\n'}, {t: 'derrière ta chaise.', red: true}]},
	{from: 2406, to: 2476, y: 'bas', parts: [{t: 'Sa main est déjà\n'}, {t: 'sur ton épaule.', red: true}]},
	{from: 2482, to: 2514, y: 'haut', parts: [{t: 'Sous la table,'}]},
	{from: 2516, to: 2576, y: 'haut', parts: [{t: 'ton ombre vient\n'}, {t: 'de disparaître.', red: true}]},
	{from: 2586, to: 2640, y: 'bas', parts: [{t: 'Une voix murmure\ntout près de ton oreille :'}]},
	{from: 2645, to: 2738, y: 'bas', parts: [{t: '« Merci de m’avoir\n'}, {t: 'fait entrer.', red: true}, {t: ' »'}], italic: true, size: 72},
	{from: 2745, to: 2800, y: 'haut', parts: [{t: 'L’homme n’a pas\nfranchi la porte.'}]},
	{from: 2805, to: 2868, y: 'haut', parts: [{t: 'Son ombre, '}, {t: 'si.', red: true}], size: 92},
	{from: 2873, to: 2938, y: 'bas', parts: [{t: 'Elle approche\nson visage du tien.'}]},
];

/** Règles (titres dorés). */
export const RULES = [
	{n: '1', rule: 'REGARDE LE SOL', from: 724, to: 1000},
	{n: '2', rule: 'REJOINS DU MONDE', from: 1144, to: 1300},
	{n: '3', rule: 'RECOMPTE', from: 1834, to: 1984},
];

/**
 * Chorégraphie partagée de la créature : la même fonction pilote la silhouette
 * dans la pièce ET son reflet dans la vitre (mêmes mouvements).
 */
export const creatureState = (g: number) => ({
	rise: lerpK(g, [2290, 2378], [0, 1]),
	reach: lerpK(g, [2380, 2428], [0, 1]),
	lean: lerpK(g, [2600, 2740, 2870, 2935], [0, 0.55, 0.55, 1]),
	sway: wobble(g / 22, 3) * 2.2,
	eyes: lerpK(g, [2600, 2660], [0, 0.85]),
	claws: lerpK(g, [2400, 2440], [0, 1]),
});

/** Ombre de l'héroïne au sol dans le café : unique, puis aspirée pendant que la créature se dresse. */
export const groundShadowCafe = (g: number) => lerpK(g, [2290, 2380], [1, 0]);
