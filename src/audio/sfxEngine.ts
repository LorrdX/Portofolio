// Mesin SFX procedural — Web Audio API murni, tanpa file audio eksternal.
// Semua fungsi play* langsung return saat SFX OFF (tidak membuat node/context).

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;
let enabled = false;
let lastHoverAt = 0;

const MIN_GAIN = 0.0001; // exponentialRamp tidak boleh menerima 0

function ensureCtx(): AudioContext | null {
  if (!enabled) return null;
  try {
    if (!ctx) {
      const Ctor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!Ctor) return null;
      ctx = new Ctor();
      // Master gain konservatif: crisp tanpa clipping/pecah
      master = ctx.createGain();
      master.gain.value = 0.38;
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") {
      void ctx.resume().catch(() => {});
    }
    return ctx;
  } catch {
    // Browser membatasi autoplay / Web Audio tak tersedia
    return null;
  }
}

function getNoiseBuffer(audio: AudioContext): AudioBuffer {
  if (!noiseBuffer || noiseBuffer.sampleRate !== audio.sampleRate) {
    const length = Math.floor(audio.sampleRate * 0.5); // 0.5s reusable
    noiseBuffer = audio.createBuffer(1, length, audio.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  }
  return noiseBuffer;
}

function envelope(audio: AudioContext, peak: number, duration: number): GainNode {
  const g = audio.createGain();
  const now = audio.currentTime;
  g.gain.setValueAtTime(MIN_GAIN, now);
  g.gain.exponentialRampToValueAtTime(peak, now + 0.004); // attack ~4ms, tanpa klik pop
  g.gain.exponentialRampToValueAtTime(MIN_GAIN, now + duration);
  return g;
}

function playTone(
  type: OscillatorType,
  freqFrom: number,
  freqTo: number,
  duration: number,
  peak: number,
  startDelay = 0,
): void {
  const audio = ensureCtx();
  if (!audio || !master) return;
  try {
    const osc = audio.createOscillator();
    osc.type = type;
    const t0 = audio.currentTime + startDelay;
    osc.frequency.setValueAtTime(freqFrom, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(freqTo, 1), t0 + duration);
    const g = envelope(audio, peak, duration);
    g.gain.setValueAtTime(MIN_GAIN, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + 0.004);
    g.gain.exponentialRampToValueAtTime(MIN_GAIN, t0 + duration);
    osc.connect(g);
    g.connect(master);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
    osc.onended = () => {
      osc.disconnect();
      g.disconnect();
    };
  } catch {
    // abaikan: audio graph gagal dibuat
  }
}

function playNoise(
  filterFrom: number,
  filterTo: number,
  q: number,
  duration: number,
  peak: number,
): void {
  const audio = ensureCtx();
  if (!audio || !master) return;
  try {
    const src = audio.createBufferSource();
    src.buffer = getNoiseBuffer(audio);
    const filter = audio.createBiquadFilter();
    filter.type = "bandpass";
    const t0 = audio.currentTime;
    filter.Q.value = q;
    filter.frequency.setValueAtTime(filterFrom, t0);
    filter.frequency.exponentialRampToValueAtTime(Math.max(filterTo, 1), t0 + duration);
    const g = envelope(audio, peak, duration);
    src.connect(filter);
    filter.connect(g);
    g.connect(master);
    src.start(t0);
    src.stop(t0 + duration + 0.02);
    src.onended = () => {
      src.disconnect();
      filter.disconnect();
      g.disconnect();
    };
  } catch {
    // abaikan: audio graph gagal dibuat
  }
}

export function setSfxEnabled(next: boolean): void {
  enabled = next;
  if (!next && ctx) {
    // Biarkan context hidup tapi diam; node baru tak akan dibuat saat OFF.
    // Tidak perlu close() agar toggle balik ke ON tetap instan.
  }
}

export function unlockAudio(): void {
  ensureCtx();
}

export function playHover(): void {
  if (!enabled) return;
  const now = performance.now();
  if (now - lastHoverAt < 50) return; // throttle sapuan mouse cepat
  lastHoverAt = now;
  playTone("square", 1200, 1400, 0.045, 0.1);
}

export function playConfirm(): void {
  if (!enabled) return;
  playTone("square", 440, 880, 0.11, 0.18);
}

export function playBack(): void {
  if (!enabled) return;
  playTone("sawtooth", 660, 330, 0.1, 0.16);
}

export function playSlash(): void {
  if (!enabled) return;
  playNoise(400, 6000, 2, 0.26, 0.22);
  playTone("sawtooth", 900, 200, 0.26, 0.12);
}

export function playRibbon(): void {
  if (!enabled) return;
  playNoise(800, 1200, 6, 0.21, 0.18);
}

export function playToggleOn(): void {
  if (!enabled) return;
  playTone("square", 900, 900, 0.03, 0.12, 0);
  playTone("square", 1350, 1350, 0.03, 0.12, 0.045);
}
