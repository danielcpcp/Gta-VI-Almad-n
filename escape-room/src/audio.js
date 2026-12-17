/* Música navideña sintetizada (melodías tradicionales de dominio público) y efectos */
let ctx = null, master = null, musicGain = null, fx = null, on = true, timer = null, nextT = 0, seq = [], si = 0;
const N = {C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, 'F#4': 369.99, G4: 392, A4: 440, B4: 493.88, C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, R: 0};
const T = (s, tempo = 1) => s.trim().split(/\s+/).map(t => { const [n, d] = t.split(':'); return [N[n], +d * tempo]; });
const JINGLE = T('E4:1 E4:1 E4:2 E4:1 E4:1 E4:2 E4:1 G4:1 C4:1.5 D4:.5 E4:4 F4:1 F4:1 F4:1.5 F4:.5 F4:1 E4:1 E4:1 E4:.5 E4:.5 E4:1 D4:1 D4:1 E4:1 D4:2 G4:2');
const WISH = T('D4:1 G4:1 G4:.5 A4:.5 G4:.5 F#4:.5 E4:1 E4:1 E4:1 A4:1 A4:.5 B4:.5 A4:.5 G4:.5 F#4:1 D4:1 D4:1 B4:1 B4:.5 C5:.5 B4:.5 A4:.5 G4:1 E4:1 D4:.5 D4:.5 E4:1 A4:1 F#4:1 G4:3');
const SILENT = T('G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1 G4:1 E4:1 G4:1 F4:1 D4:1 C4:3', 1.0);
const SONGS = [[JINGLE, .46], [WISH, .42], [SILENT, .5], [JINGLE, .4]];

export function audioInit() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  ctx = new AC(); master = ctx.createGain(); master.gain.value = .9; master.connect(ctx.destination);
  musicGain = ctx.createGain(); musicGain.gain.value = on ? .17 : 0;
  const dl = ctx.createDelay(1); dl.delayTime.value = .32; const fb = ctx.createGain(); fb.gain.value = .33; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200;
  dl.connect(fb); fb.connect(lp); lp.connect(dl); const wet = ctx.createGain(); wet.gain.value = .45; lp.connect(wet); wet.connect(musicGain);
  fx = {dl}; musicGain.connect(master);
  startMusic();
}
function bell(f, t, d, vol = .5) {
  if (!f) return;
  for (const [m, v, type] of [[1, 1, 'sine'], [2, .35, 'triangle'], [3.01, .12, 'sine']]) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = f * m;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol * v, t + .012); g.gain.exponentialRampToValueAtTime(.0008, t + Math.max(.35, d * 1.6));
    o.connect(g); g.connect(musicGain); g.connect(fx.dl); o.start(t); o.stop(t + Math.max(.4, d * 1.7) + .05);
  }
}
function pad(f, t, d) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .1); g.gain.linearRampToValueAtTime(0, t + d); o.connect(g); g.connect(musicGain); o.start(t); o.stop(t + d + .1); }
let songIdx = 0;
function pump() {
  if (!ctx) return;
  while (nextT < ctx.currentTime + .6) {
    if (!seq.length || si >= seq.length) { const [s, tempo] = SONGS[songIdx % SONGS.length]; songIdx++; seq = s.map(([f, d]) => [f, d * tempo]); si = 0; nextT = Math.max(nextT, ctx.currentTime) + .8; }
    const [f, d] = seq[si++]; bell(f, nextT, d, .55); if (si % 4 === 1 && f) pad(f / 2, nextT, d * 3); nextT += d;
  }
}
function startMusic() { nextT = ctx.currentTime + .3; timer = setInterval(pump, 200); pump(); }
export function toggleMusic() { on = !on; if (musicGain) musicGain.gain.setTargetAtTime(on ? .17 : 0, ctx.currentTime, .05); return on; }
export const musicOn = () => on;

const tone = (f, t0, d, type = 'sawtooth', vol = .25, dest) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0); g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .02); g.gain.exponentialRampToValueAtTime(.001, t0 + d); const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400; o.connect(lp); lp.connect(g); g.connect(dest || master); o.start(t0); o.stop(t0 + d + .05); };
export function sfx(name) {
  if (!ctx) return; const t = ctx.currentTime + .01;
  if (name === 'fanfare') { [[C4(), 0, .22], [E4_(), .2, .22], [G4_(), .4, .22], [523.25, .6, .55], [392, 1.1, .16], [523.25, 1.26, .16], [659.25, 1.42, .9]].forEach(([f, o, d]) => { tone(f, t + o, d, 'sawtooth', .22); tone(f / 2, t + o, d, 'square', .08); }); }
  else if (name === 'unlock') { tone(880, t, .15, 'triangle', .3); tone(1320, t + .12, .3, 'triangle', .3); }
  else if (name === 'locked') { tone(140, t, .18, 'square', .22); tone(110, t + .14, .22, 'square', .22); }
  else if (name === 'ding') { tone(1175, t, .35, 'sine', .3); tone(1568, t + .08, .4, 'sine', .22); }
  else if (name === 'jump') { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(260, t); o.frequency.exponentialRampToValueAtTime(520, t + .18); g.gain.setValueAtTime(.18, t); g.gain.exponentialRampToValueAtTime(.001, t + .22); o.connect(g); g.connect(master); o.start(t); o.stop(t + .25); }
  else if (name === 'step') { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(90 + Math.random() * 20, t); o.frequency.exponentialRampToValueAtTime(50, t + .07); g.gain.setValueAtTime(.09, t); g.gain.exponentialRampToValueAtTime(.001, t + .09); o.connect(g); g.connect(master); o.start(t); o.stop(t + .1); }
  else if (name === 'talk') { for (let i = 0; i < 5; i++) tone(300 + Math.random() * 180, t + i * .06, .05, 'square', .06); }
  else if (name === 'finale') { [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5].forEach((f, i) => { tone(f, t + i * .24, .7, 'sawtooth', .2); tone(f / 2, t + i * .24, .7, 'triangle', .14); }); }
}
const C4 = () => 261.63, E4_ = () => 329.63, G4_ = () => 392;
