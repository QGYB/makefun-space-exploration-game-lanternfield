let mixer;

export function tone(kind) {
  mixer ??= new AudioContext();
  if (mixer.state === 'suspended') void mixer.resume().catch(() => {});
  if (mixer.state !== 'running') return;
  const clock = mixer.currentTime;
  const oscillator = mixer.createOscillator();
  const volume = mixer.createGain();
  const scan = kind === 'scan';
  oscillator.type = scan ? 'sine' : 'triangle';
  oscillator.frequency.setValueAtTime(scan ? 385 : 310, clock);
  oscillator.frequency.exponentialRampToValueAtTime(scan ? 100 : 610, clock + 0.29);
  volume.gain.setValueAtTime(0.06, clock);
  volume.gain.exponentialRampToValueAtTime(0.001, clock + 0.33);
  oscillator.connect(volume).connect(mixer.destination);
  oscillator.start(clock);
  oscillator.stop(clock + 0.35);
}
