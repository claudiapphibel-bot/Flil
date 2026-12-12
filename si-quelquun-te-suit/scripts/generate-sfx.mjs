// Génère les bruitages originaux du film en WAV 16 bits mono 44,1 kHz.
// Reproductible : générateur pseudo-aléatoire à graine fixe.
// Usage : node scripts/generate-sfx.mjs
import {writeFileSync, mkdirSync} from 'node:fs';
import {join, dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const SR = 44100;
const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'sfx');
mkdirSync(OUT, {recursive: true});

const mulberry32 = (seed) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const writeWav = (name, samples) => {
  let peak = 0;
  for (const s of samples) peak = Math.max(peak, Math.abs(s));
  const gain = peak > 0 ? 0.89 / peak : 1;
  const buf = Buffer.alloc(44 + samples.length * 2);
  buf.write('RIFF', 0);
  buf.writeUInt32LE(36 + samples.length * 2, 4);
  buf.write('WAVE', 8);
  buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16);
  buf.writeUInt16LE(1, 20);
  buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 2, 28);
  buf.writeUInt16LE(2, 32);
  buf.writeUInt16LE(16, 34);
  buf.write('data', 36);
  buf.writeUInt32LE(samples.length * 2, 40);
  samples.forEach((s, i) => {
    const v = Math.max(-1, Math.min(1, s * gain));
    buf.writeInt16LE(Math.round(v * 32767), 44 + i * 2);
  });
  writeFileSync(join(OUT, name), buf);
  console.log('écrit', name, (samples.length / SR).toFixed(2) + ' s');
};

// Filtres simples
const lowpass = (x, cutoff) => {
  const rc = 1 / (2 * Math.PI * cutoff);
  const a = 1 / SR / (rc + 1 / SR);
  const y = new Float32Array(x.length);
  let p = 0;
  for (let i = 0; i < x.length; i++) p = y[i] = p + a * (x[i] - p);
  return y;
};
const highpass = (x, cutoff) => {
  const lp = lowpass(x, cutoff);
  return x.map((v, i) => v - lp[i]);
};
const bandpass = (x, lo, hi) => lowpass(highpass(x, lo), hi);

// 1. Pluie douce — boucle de 8 s (fondu croisé pour boucler sans clic)
{
  const rnd = mulberry32(1201);
  const len = SR * 8;
  const fade = SR * 1;
  const raw = new Float32Array(len + fade);
  for (let i = 0; i < raw.length; i++) raw[i] = rnd() * 2 - 1;
  // gouttes : petits impacts aléatoires
  for (let d = 0; d < 900; d++) {
    const at = Math.floor(rnd() * (raw.length - 2000));
    const amp = 0.4 + rnd() * 1.2;
    const f = 2500 + rnd() * 4000;
    for (let k = 0; k < 600; k++) {
      raw[at + k] += amp * Math.exp(-k / 90) * Math.sin((2 * Math.PI * f * k) / SR);
    }
  }
  const soft = bandpass(raw, 300, 6000);
  const out = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    if (i < fade) {
      const t = i / fade;
      out[i] = soft[i] * t + soft[len + i] * (1 - t);
    } else out[i] = soft[i];
  }
  writeWav('pluie.wav', out);
}

// 2. Pas — talon puis semelle sur sol mouillé
const footstep = (seed, pitch) => {
  const rnd = mulberry32(seed);
  const len = Math.floor(SR * 0.35);
  const x = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    const thud = Math.sin(2 * Math.PI * (70 * pitch) * t) * Math.exp(-t * 38);
    const heel = (rnd() * 2 - 1) * Math.exp(-t * 90);
    const t2 = t - 0.055;
    const sole = t2 > 0 ? (rnd() * 2 - 1) * Math.exp(-t2 * 55) * 0.7 : 0;
    const splash = t2 > 0 ? (rnd() * 2 - 1) * Math.exp(-t2 * 18) * 0.12 : 0;
    x[i] = thud * 0.9 + heel * 0.5 + sole + splash;
  }
  return bandpass(x, 60, 4200);
};
writeWav('pas-1.wav', footstep(31, 1));
writeWav('pas-2.wav', footstep(57, 0.92));
// Pas de l'inconnu : plus lourds et graves
writeWav('pas-lourd.wav', footstep(83, 0.7).map((v) => v * 1));

// 3. Clochette de porte — partiels inharmoniques
{
  const len = Math.floor(SR * 2.2);
  const x = new Float32Array(len);
  const partials = [
    [1760, 1, 2.2],
    [2350, 0.6, 3],
    [3960, 0.35, 4.5],
    [5280, 0.2, 6],
  ];
  for (const strikeAt of [0, 0.16]) {
    const off = Math.floor(strikeAt * SR);
    for (let i = off; i < len; i++) {
      const t = (i - off) / SR;
      let v = 0;
      for (const [f, a, d] of partials) v += a * Math.sin(2 * Math.PI * f * t) * Math.exp(-t * d);
      x[i] += v * (strikeAt === 0 ? 1 : 0.7);
    }
  }
  writeWav('clochette.wav', x);
}

// 4. Tasse posée sur soucoupe
{
  const rnd = mulberry32(404);
  const len = Math.floor(SR * 0.8);
  const x = new Float32Array(len);
  const partials = [
    [2100, 1, 22],
    [3420, 0.7, 30],
    [5150, 0.4, 40],
    [890, 0.5, 35],
  ];
  for (const [at, amp] of [
    [0, 1],
    [0.045, 0.45],
  ]) {
    const off = Math.floor(at * SR);
    for (let i = off; i < len; i++) {
      const t = (i - off) / SR;
      let v = 0;
      for (const [f, a, d] of partials) v += a * Math.sin(2 * Math.PI * f * t) * Math.exp(-t * d);
      v += (rnd() * 2 - 1) * Math.exp(-t * 300) * 0.8;
      x[i] += v * amp;
    }
  }
  writeWav('tasse.wav', x);
}

// 5. Froissement de tissu
{
  const rnd = mulberry32(777);
  const len = Math.floor(SR * 1.2);
  const noise = new Float32Array(len);
  for (let i = 0; i < len; i++) noise[i] = rnd() * 2 - 1;
  const band = bandpass(noise, 900, 5000);
  const x = new Float32Array(len);
  // enveloppe granuleuse
  let env = 0;
  for (let i = 0; i < len; i++) {
    const t = i / len;
    if (i % 400 === 0) env = 0.3 + rnd() * 0.7;
    const global = Math.sin(Math.PI * t) ** 0.7;
    x[i] = band[i] * env * global;
  }
  writeWav('froissement.wav', x);
}

// 6. Pulsation grave — battement double, 1,6 s
{
  const len = Math.floor(SR * 1.6);
  const x = new Float32Array(len);
  for (const [at, amp] of [
    [0, 1],
    [0.28, 0.7],
  ]) {
    const off = Math.floor(at * SR);
    for (let i = off; i < len; i++) {
      const t = (i - off) / SR;
      const f = 48 - 10 * Math.min(1, t * 6);
      x[i] += amp * Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 9) * Math.min(1, t * 400);
    }
  }
  writeWav('pulsation.wav', lowpass(x, 400));
}

// 7. Nappe sombre (drone) — 10 s bouclable, pour la tension
{
  const len = SR * 10;
  const x = new Float32Array(len);
  for (let i = 0; i < len; i++) {
    const t = i / SR;
    // fréquences multiples de 0,1 Hz pour boucler proprement sur 10 s
    x[i] =
      Math.sin(2 * Math.PI * 55 * t) * 0.5 +
      Math.sin(2 * Math.PI * 55.3 * t) * 0.4 +
      Math.sin(2 * Math.PI * 82.4 * t) * 0.18 * (0.5 + 0.5 * Math.sin(2 * Math.PI * 0.2 * t));
  }
  writeWav('nappe.wav', x);
}
