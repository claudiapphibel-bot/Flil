# CLAUDE.md — film « SI QUELQU’UN TE SUIT… » (Partie 1 : L’ombre de trop)

Instructions propres à ce projet Remotion. Elles ne concernent que cet épisode ; si d’autres films
sont ajoutés au dépôt, leurs instructions restent dans leurs propres dossiers.

## Paramètres de l’épisode
- 1080 × 1920 (9:16), 30 i/s, 105 s = 3 150 images, sans bandes noires. Langue : français.
- Composition principale : `SiQuelquunTeSuit`. Vérification : `TestOmbres10s` (300 images, mêmes composants).
- Scénario détaillé : `STORYBOARD.md`. Narration : `NARRATION_FR.txt` (texte intégral, aussi utilisé en sous-titres).

## Commandes
- Aperçu : `npm run dev` (Remotion Studio, http://localhost:3000).
- Vérifications : `npm run lint` (ESLint + TypeScript).
- Régénérer les bruitages : `node scripts/generate-sfx.mjs` (écrit `public/sfx/*.wav`, graine fixe).
- Export (seulement sur demande) : `npx remotion render SiQuelquunTeSuit out/si-quelquun-te-suit.mp4`.
- Remotion 4.0.549 pour tous les paquets `@remotion/*` : ajouter un paquet avec `npx remotion add <paquet>`.
- Compétences Remotion officielles installées dans `.agents/skills` (liées dans `.claude/skills`) : les consulter avant de coder.

## Organisation du code (`src/`)
- `data/timing.ts` : scènes, sous-titres (groupes de 3 à 6 mots, 2 lignes max), règles, chorégraphie partagée de la créature.
- `data/walks.ts` : profils de marche en images globales (servent aussi aux bruits de pas).
- `lib/walk.ts` : marche « pieds plantés » (pied d’appui fixe, IK des jambes, arrêt calé sur un double appui).
- `characters/` : héroïne, inconnu, ombre-créature, serveuse, clients (SVG articulés, mode silhouette `ink`).
- `sets/` : `Street.tsx` (avenue mouillée, vitrines, lampadaire, façade du café), `Cafe.tsx` (intérieur), `camera.tsx` (parallaxe).
- `effects/` : pluie à graine fixe, ombres portées (`CastShadow`), grain/vignettage.
- `scenes/` : `StreetShot`, `CafeShot`, `ReflectionShot` + scènes S01–S12.
- `ui/` : sous-titres (blanc, contour sombre, mots clés rouges), titres de règles dorés, horloge, titre, cartes A/B.
- `audio/` : piste des bruitages (`SoundTrack.tsx`).

## Règles de réalisation à respecter
- Animer uniquement avec `useCurrentFrame()`, `interpolate()`/`lerpK`, `spring()` ; aucune valeur aléatoire non initialisée
  (utiliser `seeded()`), aucune animation CSS ni dépendance au temps réel.
- Continuité des ombres (voir le tableau dans `STORYBOARD.md`) : chaque ombre est un calque séparé.
  L’inconnu n’a jamais d’ombre. Une seule source principale dans les plans où l’on compte les ombres.
- L’homme ne franchit jamais la porte ; l’héroïne ne se retourne jamais avant le vote ; une seule tasse.
- La créature et son reflet utilisent `creatureState(g)` ; la main vise `heroineShoulderTop()`.
- Texte : marges `SAFE` (haut 210, bas 330, droite 130) ; ne jamais couvrir les ombres, la main ou les visages.

## Voix off
Aucune piste fournie pour l’instant : **voix off à intégrer**. Pour l’ajouter :
1. déposer le fichier dans `public/voix/` (ex. `public/voix/narration_fr.wav`) ;
2. dans Studio, régler la prop `narrationFile` de `SiQuelquunTeSuit` sur `voix/narration_fr.wav`
   (le composant ne l’ajoute que si le fichier existe réellement) ;
3. recaler `SCENES` et `SUBTITLES` sur la voix sans couper de phrase ni accélérer la voix,
   garder environ 7 s pour le vote, et annoncer la nouvelle durée (modifier `durationInFrames` dans `Root.tsx`).
Ne pas utiliser `speechSynthesis` du navigateur (non exportable).
