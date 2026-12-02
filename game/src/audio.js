// Tiny WebAudio bleeps, created lazily on the first player gesture.
export function makeAudio() {
  let context = null;
  let master = null;

  function ensureContext() {
    if (context) {
      if (context.state === 'suspended') context.resume();
      return true;
    }
    const Factory = window.AudioContext || window.webkitAudioContext;
    if (!Factory) return false;
    context = new Factory();
    master = context.createGain();
    master.gain.value = 0.16;
    master.connect(context.destination);
    return true;
  }

  function tone(freq, seconds, type = 'square', slideTo = null, delay = 0) {
    if (!ensureContext()) return;
    const start = context.currentTime + delay;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
    gain.gain.setValueAtTime(0.9, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    osc.connect(gain).connect(master);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
  }

  return {
    unlock: ensureContext,
    grab() { tone(180, 0.12, 'square', 520); },
    release() { tone(520, 0.1, 'square', 220); },
    deliver(combo) { tone(660 + combo * 40, 0.12, 'triangle'); tone(990 + combo * 40, 0.16, 'triangle', null, 0.07); },
    gold() { [880, 1174, 1568].forEach((f, i) => tone(f, 0.14, 'triangle', null, i * 0.07)); },
    wrong() { tone(220, 0.22, 'sawtooth', 110); },
    crash() { tone(140, 0.3, 'sawtooth', 45); },
    boom() { tone(90, 0.45, 'sawtooth', 32); tone(55, 0.5, 'square', 28, 0.03); },
    wave() { [523, 659, 784].forEach((f, i) => tone(f, 0.13, 'square', null, i * 0.09)); },
    over() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.2, 'triangle', null, i * 0.16)); },
  };
}
