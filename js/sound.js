// Sons synthétisés avec WebAudio (aucun fichier audio à charger) :
//   « ktching » = tiroir-caisse (clac + deux petites cloches) pour l'encaissement (−)
//   « chime »   = petit carillon montant et doux pour la récompense (+)
const KEY = 'vk_sound';
let ctx = null;

export const soundEnabled = () => localStorage.getItem(KEY) !== 'off';
export const setSoundEnabled = (on) => localStorage.setItem(KEY, on ? 'on' : 'off');

// À appeler pendant un geste de l'utilisateur (tap) : les navigateurs mobiles bloquent l'audio sinon.
export function unlockAudio() {
  try {
    const C = window.AudioContext || window.webkitAudioContext;
    if (!C) return null;
    ctx ||= new C();
    if (ctx.state !== 'running') ctx.resume();
    return ctx;
  } catch { return null; }
}

function noise(c, out, t0, { dur = 0.05, freq = 2000, q = 1, type = 'bandpass', gain = 0.3 }) {
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(f).connect(g).connect(out);
  src.start(t0); src.stop(t0 + dur + 0.01);
}

// Une note : somme de partiels sinusoïdaux avec attaque brève et chute exponentielle.
function note(c, out, t0, freq, { gain = 0.15, dur = 1, partials = [[1, 1]], type = 'sine' }) {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(gain, t0 + 0.005);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  g.connect(out);
  for (const [mult, amp] of partials) {
    const o = c.createOscillator(); o.type = type; o.frequency.value = freq * mult;
    const pg = c.createGain(); pg.gain.value = amp;
    o.connect(pg).connect(g);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }
}

const BELL = [[1, 1], [2.76, 0.5], [5.4, 0.28], [8.9, 0.12]]; // partiels « métalliques » d'une cloche

export function schedule(kind, c, out, t0 = c.currentTime + 0.01) {
  if (kind === 'ktching') {
    noise(c, out, t0, { dur: 0.09, freq: 650, type: 'lowpass', gain: 0.55 });              // « k » : le tiroir claque
    noise(c, out, t0, { dur: 0.02, freq: 3500, type: 'highpass', gain: 0.25 });            // clic mécanique
    note(c, out, t0 + 0.085, 2400, { gain: 0.16, dur: 1.0, partials: BELL });              // « ching »
    note(c, out, t0 + 0.175, 3200, { gain: 0.13, dur: 1.15, partials: BELL });             // « ching » (2e coup)
  } else if (kind === 'chime') {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i, a) =>                                   // do-mi-sol-do
      note(c, out, t0 + i * 0.085, f, { gain: 0.15, dur: i === a.length - 1 ? 1.6 : 0.9, partials: [[1, 1], [2, 0.25], [3, 0.08]] }));
    note(c, out, t0 + 0.34, 2093, { gain: 0.05, dur: 1.2 });                                // petite étincelle aiguë
  }
}

export function play(kind, { force = false } = {}) {
  if (!force && !soundEnabled()) return;
  const c = unlockAudio();
  if (!c) return;
  const out = c.createGain();
  out.gain.value = 2.2; // niveau réglé pour un pic ≈ 0,6 (pas de saturation)
  out.connect(c.destination);
  schedule(kind, c, out);
  setTimeout(() => out.disconnect(), 3000);
}
