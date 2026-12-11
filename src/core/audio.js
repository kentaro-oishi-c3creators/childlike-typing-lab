let ctx;
export function activate() {
  try {
    ctx ??= new AudioContext();
    ctx.resume().catch(() => {});
  } catch {}
}
function note(freq, start, length, gain, type = "sine") {
  if (!ctx || ctx.state !== "running" || !gain) return;
  const o = ctx.createOscillator(),
    g = ctx.createGain(),
    t = ctx.currentTime + start;
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain * 0.1), t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + length);
  o.connect(g);
  g.connect(ctx.destination);
  o.start(t);
  o.stop(t + length + 0.01);
}
export function sound(s, kind, index = 0) {
  if (s.mute) return;
  if (kind === "wrong") {
    note(110, 0, 0.08, s.sfx, "triangle");
    return;
  }
  if (kind === "key") {
    note([330, 392, 440, 523][index % 4], 0, 0.045, s.sfx * 0.45);
    return;
  }
  note(660, 0, 0.14, s.sfx);
  const tones = [262, 330, 392, 523, 659];
  for (let i = 0; i < 4; i++) note(tones[(i + index) % 5], i * 0.095, 0.35, s.music, "triangle");
}
