# SI QUELQU’UN TE SUIT… — Partie 1 : L’ombre de trop

Fiction horrifique interactive, sans gore. Français. 1080 × 1920 (9:16), 30 i/s. Découpage écrit sur 105 s (3 150 images, colonnes ci-dessous) ; **film final recalé sur la voix off : 126,3 s** (les moments calmes sont allongés, voir `CLAUDE.md`).
Composition principale : `SiQuelquunTeSuit`. Vérification : `TestOmbres10s` (300 images).

Les images indiquées sont **globales** (comme dans `src/data/timing.ts`). Toute modification de timing
se fait d’abord dans `src/data/timing.ts` et `src/data/walks.ts`.

## Personnages (apparence fixe dans tous les plans)
- **Héroïne** — cheveux noirs bouclés mi-longs, imperméable violet fermé, pantalon anthracite,
  baskets crème, petit sac ocre en bandoulière. Grands yeux, sourcils expressifs. (`src/characters/Heroine.tsx`)
- **Inconnu** — grand, mince, long manteau gris, pantalon noir, visage dans l’ombre, deux reflets d’yeux. (`Stranger.tsx`)
- **Serveuse** — chemise crème, tablier bordeaux, chignon. (`Waitress.tsx`)
- **Ombre étrangère** — silhouette noire reprenant exactement le manteau de l’inconnu (même squelette),
  créature indépendante, bord fumeux. (`ShadowCreature.tsx`)
- **Deux clients** — l’un lit un journal, l’autre consulte son téléphone. (`Customer.tsx`)

## Continuité des ombres (calques distincts, comptés)
| État | Où | Ce qu’on voit | Code |
|---|---|---|---|
| 1 | Rue | 2 ombres pour elle (normale + étrangère, angles différents). L’inconnu : **aucune** (jamais dessinée). | `StreetShot` calques `ombre-heroine`, `ombre-etrangere` |
| 2 | Seuil du café (48–54 s) | La lumière de la rue entre par la porte. L’ombre étrangère glisse, rétrécit et se superpose à la sienne, puis se fond. | `CafeShot` calque `ombre-etrangere-seuil` (`merge`, `fade`) |
| 3 | Café | Une seule silhouette au sol (lampe suspendue = source unique). Double contour très bref : images 1880–1885. | `doubleContour` |
| 4 | Révélation | La silhouette se redresse derrière la chaise (2290–2378) pendant que l’ombre au sol s’efface (`groundShadowCafe`). La serveuse la voit. L’héroïne la découvre dans la vitre. | `creatureState`, `ReflectionShot` |

Règles tenues : l’homme ne franchit jamais la porte (il n’existe qu’à l’extérieur) ; l’héroïne ne se retourne jamais
(seuls ses yeux bougent) ; une seule tasse ; la créature et son reflet utilisent la même fonction `creatureState` ;
la main est calculée vers le point d’épaule exact de l’héroïne (`heroineShoulderTop`), sa tête repasse devant le bras.

## Découpage
| Temps | Images | Scène | Action / cadrage | Texte |
|---|---|---|---|---|
| 0–4 s | 0–119 | 01 Ouverture | Gros plan chaussures qui marchent + deux ombres sous le lampadaire ; à 2 s, gros plan visage inquiet (regard en arrière sans tourner la tête). | Titre « SI QUELQU’UN TE SUIT… », « FICTION HORRIFIQUE », sous-titre « Partie 1 — L’ombre de trop » ; « …compte tes ombres. » |
| 4–16 s | 120–479 | 02 Rue | Plan large avenue mouillée (vitrines, parallaxe). Elle marche, ralentit, s’arrête à 12,6 s (pieds en double appui). Deux pas lourds à 13,8 s et 14,4 s : elle sursaute. Lent travelling avant. | Horloge 00:12 |
| 16–24 s | 480–719 | 03 Vitrine | Elle devant la vitrine « Atelier mode ». Reflet froid de l’homme en manteau gris dans le verre ; ses yeux s’allument. Travelling avant sur le reflet. | « Il te fixe. » |
| 24–38 s | 720–1139 | 04 Règle 1 | a) elle s’arrête sous le lampadaire, baisse les yeux ; b) plan sol : ses deux ombres, la deuxième s’allonge ; c) plan large : lampadaire au centre, l’homme à gauche **sans ombre**, elle à droite avec deux ombres ; d) gros plan des pieds de l’homme : sol éclairé, aucune ombre. Vitrines éteintes = une seule source. | RÈGLE N°1 — REGARDE LE SOL |
| 38–48 s | 1140–1439 | 05 Règle 2 | Elle marche vers le café ; plan large de la façade : serveuse au comptoir, deux clients. L’homme suit à distance puis s’arrête. Elle tend la main vers la poignée, la porte s’ouvre. | RÈGLE N°2 — REJOINS DU MONDE |
| 48–54 s | 1440–1619 | 06 Entrée | Clochette. Elle entre, lève la main pour prévenir la serveuse qui lui indique le comptoir. Au seuil, l’ombre étrangère se superpose à la sienne. L’homme s’arrête dehors derrière la vitre. La porte se referme. | |
| 54–61 s | 1620–1829 | 07 Assise | Elle s’assoit (froissement), regarde l’homme à travers la vitre. Il reste dehors et baisse la tête vers ses pieds. Une ombre sous la chaise. | |
| 61–68 s | 1830–2039 | 08 Règle 3 | Insert sous la chaise : une seule ombre (double contour 6 images). Gros plan visage : elle ferme les yeux et souffle. | RÈGLE N°3 — RECOMPTE ; horloge 00:13 |
| 68–75 s | 2040–2249 | 09 Tasse | La serveuse pose **une** tasse (son), se redresse et fixe un point derrière l’épaule de l’héroïne, hors champ. | « Et pour la personne derrière vous ? » |
| 75–86 s | 2250–2579 | 10 Révélation | Vitre : la silhouette noire se dresse derrière la chaise, sa main se pose sur l’épaule. Plan de côté : la serveuse la voit. Insert sous la table : plus aucune ombre humaine (dernier filet aspiré). | |
| 86–98 s | 2580–2939 | 11 Merci | Reflet en plan rapproché : la silhouette se penche, yeux pâles. Bref plan extérieur : l’homme est toujours dehors, sans ombre ; par la vitre on voit la silhouette derrière elle. Plan de côté, puis très gros plan des deux visages. | « Merci de m’avoir fait entrer. » « L’homme n’a pas franchi la porte. » « Son ombre, si. » |
| 98–105 s | 2940–3149 | 12 Vote | Elle reste face à la vitre ; la silhouette bouge à peine. Vote ≈ 9,4 s dans le film recalé (les quatre phrases du vote durent à elles seules ≈ 9 s). | TU FAIS QUOI ? A — JE ME RETOURNE / B — JE SURVEILLE LE REFLET / Écris A ou B pour la suite. |

## Son (WAV originaux générés par `scripts/generate-sfx.mjs`)
Pluie douce (boucle), pas (synchronisés sur les appuis réels), pas lourds de l’inconnu, clochette, tasse,
froissement, pulsation grave, nappe sombre. Voix off : **intégrée** (Higgsfield, 40 répliques calées ; serveuse et ombre ont leur propre voix).
