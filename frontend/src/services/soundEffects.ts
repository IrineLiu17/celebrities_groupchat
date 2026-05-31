type SoundName = 'send' | 'agent' | 'summary';

let audioContext: AudioContext | null = null;

function getAudioContext() {
  if (!audioContext) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    audioContext = new AudioCtor();
  }
  return audioContext;
}

function playTone(frequency: number, startTime: number, duration: number, gainValue: number) {
  const ctx = getAudioContext();
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();

  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(frequency, startTime);
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(gainValue, startTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  oscillator.connect(gain);
  gain.connect(ctx.destination);
  oscillator.start(startTime);
  oscillator.stop(startTime + duration + 0.02);
}

export function playSound(name: SoundName) {
  try {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') void ctx.resume();

    const now = ctx.currentTime;
    if (name === 'send') {
      playTone(520, now, 0.08, 0.04);
      playTone(780, now + 0.065, 0.09, 0.035);
      return;
    }

    if (name === 'agent') {
      playTone(660, now, 0.07, 0.028);
      return;
    }

    playTone(523, now, 0.09, 0.035);
    playTone(659, now + 0.08, 0.09, 0.035);
    playTone(784, now + 0.16, 0.12, 0.032);
  } catch {
    // Browsers may block audio until user interaction; silently ignore.
  }
}

declare global {
  interface Window {
    webkitAudioContext?: typeof AudioContext;
  }
}
