/** An original cinematic rumble and wing sweep, synthesized locally after a click. */
export function playBatSignalSound(): () => void {
  if (typeof window === 'undefined' || !window.AudioContext) return () => {};
  const context = new AudioContext();
  void context.resume().catch(() => {});
  const start = context.currentTime;
  const master = context.createGain();
  master.gain.setValueAtTime(0.0001, start);
  master.gain.exponentialRampToValueAtTime(0.22, start + 0.12);
  master.gain.exponentialRampToValueAtTime(0.0001, start + 1.65);
  master.connect(context.destination);
  for (const frequency of [55, 82.4, 110]) {
    const oscillator = context.createOscillator();
    oscillator.type = 'triangle'; oscillator.frequency.setValueAtTime(frequency * 1.45, start);
    oscillator.frequency.exponentialRampToValueAtTime(frequency, start + 1.2);
    oscillator.connect(master); oscillator.start(start); oscillator.stop(start + 1.7);
  }
  const noise = context.createBuffer(1, context.sampleRate * 1.6, context.sampleRate);
  const channel = noise.getChannelData(0);
  for (let i = 0; i < channel.length; i++) channel[i] = (Math.random() * 2 - 1) * 0.45;
  const source = context.createBufferSource(); source.buffer = noise;
  const filter = context.createBiquadFilter(); filter.type = 'lowpass';
  filter.frequency.setValueAtTime(180, start); filter.frequency.exponentialRampToValueAtTime(2400, start + 0.4);
  filter.frequency.exponentialRampToValueAtTime(100, start + 1.6);
  source.connect(filter); filter.connect(master); source.start(start); source.stop(start + 1.65);
  const timer = window.setTimeout(() => { void context.close().catch(() => {}); }, 1900);
  return () => { clearTimeout(timer); if (context.state !== 'closed') void context.close().catch(() => {}); };
}
