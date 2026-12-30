let ctx;
export function unlock() {
  if (window.AudioContext) {
    ctx ??= new AudioContext();
    ctx.resume();
  }
}
export function sound(id) {
  if (!ctx) return;
  const now = ctx.currentTime;
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  const wind = ctx.createBufferSource();
  wind.buffer = noise;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(3000 + id * 250, now);
  filter.frequency.exponentialRampToValueAtTime(90 + id * 35, now + 1.6);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.34, now + 0.22);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 2);
  wind.connect(filter).connect(gain);
  wind.start();
  const bass = ctx.createOscillator();
  bass.type = id % 2 ? "triangle" : "sine";
  bass.frequency.setValueAtTime(190 + id * 26, now);
  bass.frequency.exponentialRampToValueAtTime(35 + id * 2, now + 0.75);
  bass.connect(gain);
  gain.connect(ctx.destination);
  bass.start();
  bass.stop(now + 2);
}
