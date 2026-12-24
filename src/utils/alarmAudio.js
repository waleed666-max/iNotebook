export const RINGTONES = [
  { id: 'chime', label: 'Soft Chime' },
  { id: 'bell', label: 'Classic Bell' },
  { id: 'digital', label: 'Digital Alarm' },
  { id: 'gentle', label: 'Gentle Pulse' },
  { id: 'none', label: 'Silent (Visual Only)' },
];

let audioCtx = null;
let loopTimer = null;

const getAudioContext = () => {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
};

const playNote = (ctx, freq, startOffset, duration, type = 'sine', peak = 0.25) => {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);

  gain.gain.setValueAtTime(0.001, ctx.currentTime + startOffset);
  gain.gain.exponentialRampToValueAtTime(peak, ctx.currentTime + startOffset + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + startOffset + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startOffset);
  osc.stop(ctx.currentTime + startOffset + duration + 0.03);
};

export const playRingtoneOnce = (toneId = 'chime') => {
  if (toneId === 'none') return;
  const ctx = getAudioContext();
  if (!ctx) return;

  if (toneId === 'chime') {
    playNote(ctx, 523.25, 0.0, 0.35, 'sine', 0.22); // C5
    playNote(ctx, 659.25, 0.16, 0.35, 'sine', 0.22); // E5
    playNote(ctx, 783.99, 0.32, 0.55, 'sine', 0.24); // G5
  } else if (toneId === 'bell') {
    playNote(ctx, 880, 0.0, 0.45, 'triangle', 0.28);
    playNote(ctx, 1318.5, 0.0, 0.3, 'sine', 0.14);
    playNote(ctx, 880, 0.45, 0.45, 'triangle', 0.25);
  } else if (toneId === 'digital') {
    playNote(ctx, 987.77, 0.0, 0.14, 'square', 0.12);
    playNote(ctx, 987.77, 0.2, 0.14, 'square', 0.12);
    playNote(ctx, 987.77, 0.4, 0.14, 'square', 0.12);
  } else if (toneId === 'gentle') {
    playNote(ctx, 440, 0.0, 0.45, 'sine', 0.18);
    playNote(ctx, 554.37, 0.25, 0.55, 'sine', 0.18);
  }
};

export const startAlarmLoop = (toneId = 'chime') => {
  stopAlarmLoop();
  if (toneId === 'none') return;
  playRingtoneOnce(toneId);
  loopTimer = setInterval(() => {
    playRingtoneOnce(toneId);
  }, 1800);
};

export const stopAlarmLoop = () => {
  if (loopTimer) {
    clearInterval(loopTimer);
    loopTimer = null;
  }
};
