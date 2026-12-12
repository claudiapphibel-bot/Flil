"""Écrit src/data/voice.ts à partir de scripts/voix/sched.json (produit par calage.py)."""
import json, os, re, unicodedata

V = os.path.dirname(os.path.abspath(__file__))
P = os.path.join(V, '..', '..')
S = json.load(open(os.path.join(V, 'sched.json')))
L = json.load(open(os.path.join(V, 'lignes.json')))
K, starts, dur, END = S['K'], S['starts'], S['dur'], S['END']
src = open(os.path.join(P, 'src', 'data', 'timing.ts')).read()
cues = []
for line in src.split('\n'):
    m = re.match(r"\s*\{from: (\d+), to: (\d+), y: '\w+', parts: \[(.*)\]", line)
    if m:
        cues.append(''.join(re.findall(r"t: '((?:[^'\\]|\\.)*)'", m.group(3))).replace('\\n', ' '))
# réplique -> sous-titres (indices dans SUBTITLES)
LC = [[0], [1], [2], [3], [4], [5], [6], [7], [8, 9], [10], [11, 12], [13], [14], [15], [16], [17, 18], [19], [20], [21],
      [22], [23], [24], [25], [26], [27], [28], [29], [30], [31, 32], [33], [34, 35], [36], [37], [38], [39], [40], [], [], [], []]


def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return ' '.join(re.sub(r"[^a-z ]", " ", s).split())


times = [None] * len(cues)
for i, cs in enumerate(LC):
    lt = norm(L[i][1]); n = len(lt); st = starts[i]; d = dur[i]
    nxt = starts[i + 1] if i + 1 < len(L) else END
    pos = []
    for c in cs:
        k = lt.find(' '.join(norm(cues[c]).split()[:2]))
        assert k >= 0, (i, c, lt)
        pos.append(k / n)
    for j, c in enumerate(cs):
        a = st + round(pos[j] * d) - 2 if pos[j] > 0 else st
        b = st + round(pos[j + 1] * d) - 3 if j + 1 < len(cs) else min(st + d + 16, nxt - 2)
        times[c] = [max(a, 0), b]
for c, t in enumerate(times):
    assert t is not None
    assert c == 0 or times[c - 1][1] < t[0], ('chevauchement', c)
    if t[1] - t[0] < 18:
        print('court', c, t, cues[c])
WHO = {'n': 'narratrice', 's': 'serveuse', 'c': 'ombre'}
vote = starts[36] - 2
o = [
    "// Généré par scripts/voix/generer_voice_ts.py — voix off Higgsfield (Seed Audio) calée sur le film.",
    "// Valeurs en images RÉELLES du film (30 i/s). Pour changer le calage : scripts/voix/calage.py puis ce script.",
    "",
    "/** Courbe [image d'histoire, image réelle]. Pente ≤ 1 : seuls les moments calmes sont ralentis, jamais la marche. */",
    "export const WARP: ReadonlyArray<readonly [number, number]> = [",
    "\t" + ", ".join(f"[{a}, {b}]" for a, b in K) + ",",
    "];",
    "",
    f"/** Durée réelle du film recalée sur la voix off : {END} images = {END / 30:.1f} s. */",
    f"export const FILM_DURATION = {END};",
    "",
    "export type VoiceLine = {file: string; from: number; dur: number; who: 'narratrice' | 'serveuse' | 'ombre'; text: string};",
    "",
    "/** 40 répliques (public/voix/higgsfield) : narrateur « Andre » (voix d’homme, débit +20), serveuse « Giselle », ombre « Vlad » (grave, lente). */",
    "export const VOICE_LINES: VoiceLine[] = [",
]
for i, (k, t) in enumerate(L):
    o.append(f"\t{{file: 'voix/higgsfield/l{i:02d}.wav', from: {starts[i]}, dur: {dur[i]}, who: '{WHO[k]}', text: {json.dumps(t, ensure_ascii=False)}}},")
o += ["];", "", "/** Sous-titres recalés sur la voix : [début, fin] en images réelles, dans l'ordre de SUBTITLES. */",
      "export const SUBTITLE_TIMES: ReadonlyArray<readonly [number, number]> = ["]
for c, t in enumerate(times):
    o.append(f"\t[{t[0]}, {t[1]}], // {cues[c]}")
o += ["];", "", "/** Vote : cartes calées sur « Tu fais quoi ? », « A… », « B… », « Écris A ou B… » (délais en images). */",
      f"export const VOTE = {{from: {vote}, aDelay: {starts[37] - vote}, bDelay: {starts[38] - vote}, lineDelay: {starts[39] - vote}}};"]
open(os.path.join(P, 'src', 'data', 'voice.ts'), 'w').write('\n'.join(o) + '\n')
print('voice.ts écrit, durée', END)
