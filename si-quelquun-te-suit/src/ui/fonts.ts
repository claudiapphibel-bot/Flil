import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

/**
 * Police sans empattement épaisse et lisible (accents français inclus).
 * Montserrat (licence OFL, voir public/fonts/OFL.txt), stockée localement :
 * aucun accès réseau n'est nécessaire à l'aperçu ni à l'export.
 */
export const FONT = 'Montserrat';

loadFont({
	family: FONT,
	url: staticFile('fonts/Montserrat-Variable.ttf'),
	weight: '100 900',
	format: 'truetype',
});
