export function makeAudio() {
  let context;
  let muted = false;

  function unlock() {
    if (muted) return;
    context ??= new AudioContext();
    if (context.state === 'suspended') void context.resume().catch(() => {});
  }

  function play(notes, duration, type = 'sine') {
    if (muted || context?.state !== 'running') return;
    for (const [index, frequency] of notes.entries()) {
      const start = context.currentTime + index * 0.075;
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.09, start + 0.024);
      gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.02);
    }
  }

  return {
    unlock,
    toggle() { muted = !muted; return muted; },
    pulse() { play([165, 248], 0.22, 'triangle'); },
    discovery() { play([392, 523, 659, 784], 0.33); },
    dock() { play([294, 392, 587], 0.22); },
    warning() { play([180, 135], 0.24, 'triangle'); },
  };
}
