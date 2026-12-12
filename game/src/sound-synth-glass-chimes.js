// Synthesised glass chimes — one bell tone per hue, no audio files.
// Ruby is a low bell, teal a mid chime, gold a bright ping, prism a sparkle;
// a Prism Burst plays all three hues at once.
import { HUES } from './card-catalogue-hues-and-combos.js';
let ctx = null;
export function chime(hue, chain = 0, muted = false) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const notes = hue === 'wild' ? [HUES.ruby.note, HUES.teal.note, HUES.gold.note] : [HUES[hue]?.note || 440];
    notes.forEach((base, i) => {
      const freq = base * Math.pow(2, Math.min(chain, 6) / 12);
      const osc = ctx.createOscillator(); const gain = ctx.createGain();
      osc.type = 'sine'; osc.frequency.value = freq;
      const t = ctx.currentTime + i * 0.07;
      gain.gain.setValueAtTime(0.16, t);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.7);
      osc.connect(gain).connect(ctx.destination); osc.start(t); osc.stop(t + 0.75);
      const harm = ctx.createOscillator(); const hg = ctx.createGain();
      harm.type = 'triangle'; harm.frequency.value = freq * 2.76;
      hg.gain.setValueAtTime(0.05, t); hg.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      harm.connect(hg).connect(ctx.destination); harm.start(t); harm.stop(t + 0.35);
    });
  } catch { /* audio is decoration; never break the game for it */ }
}
export function thud(muted = false) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.type = 'sine'; osc.frequency.setValueAtTime(160, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(55, ctx.currentTime + 0.22);
    gain.gain.setValueAtTime(0.22, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.25);
    osc.connect(gain).connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + 0.3);
  } catch { /* ignore */ }
}
