// Sound, synthesized live with WebAudio: no audio files, no network.
// A soft pluck for clicks, a chime for pickups, a pour for the coffee, an arpeggio
// for the finished night, and low rain under everything. Starts on first gesture.

/** Create the sound engine; call unlock() from the first pointer or key gesture. */
export function createAudio() {
  let ctx = null;
  let rain = null;
  let muted = false;

  function ensure() {
    if (ctx) return ctx;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  }

  /** Start the audio context and the rain loop (browsers require a gesture first). */
  function unlock() {
    const ac = ensure();
    if (!ac) return;
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    if (!rain && !muted) startRain(ac);
  }

  /** Looping filtered noise, quiet enough to sit under the dialogue. */
  function startRain(ac) {
    const len = ac.sampleRate * 2;
    const buffer = ac.createBuffer(1, len, ac.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    const src = ac.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    const gain = ac.createGain();
    gain.gain.value = 0.035;
    src.connect(filter).connect(gain).connect(ac.destination);
    src.start();
    rain = { src, gain };
  }

  function tone(freq, when, dur, type, vol) {
    const ac = ensure();
    if (!ac || muted) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, ac.currentTime + when);
    gain.gain.linearRampToValueAtTime(vol, ac.currentTime + when + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + when + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(ac.currentTime + when);
    osc.stop(ac.currentTime + when + dur + 0.05);
  }

  return {
    unlock,
    get muted() { return muted; },
    setMuted(value) {
      muted = value;
      if (rain) rain.gain.gain.value = muted ? 0 : 0.035;
    },
    click() { tone(660, 0, 0.08, 'triangle', 0.12); },
    step() { tone(220, 0, 0.05, 'sine', 0.05); },
    pickup() { tone(880, 0, 0.12, 'sine', 0.14); tone(1318, 0.08, 0.18, 'sine', 0.12); },
    pour() {
      tone(392, 0, 0.3, 'sine', 0.1);
      tone(523, 0.15, 0.3, 'sine', 0.1);
      tone(659, 0.3, 0.4, 'sine', 0.1);
    },
    win() {
      [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.14, 0.5, 'triangle', 0.14));
    },
    denied() { tone(196, 0, 0.15, 'square', 0.06); },
  };
}
