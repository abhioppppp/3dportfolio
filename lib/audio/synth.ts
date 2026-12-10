import { createRng } from "@/lib/procedural/random";

/**
 * Pure sound generators (docs/BLUEPRINT.md §I.2): a seed and parameters in, samples out. They run once when sound
 * starts and need no AudioContext, so they are tested in Node like the procedural geometry.
 */

/** Short fade at the end of a one-shot buffer so it never stops on a click. */
const TAIL_FADE_SECONDS = 0.05;

export interface PluckParams {
  seconds: number;
  /** Seconds to fall by 60 dB. */
  t60: number;
  /** 0 to 1: brightness of the excitation (the attack). */
  brightness: number;
  seed: number;
}

/**
 * A plucked string by Karplus–Strong: a burst of noise circulating in a delay line one period long, softened by a
 * two-point average each pass. A first-order all-pass supplies the fractional part of the period, so every string is
 * in tune (an integer delay alone puts E5 several cents flat at 48 kHz). Peak-normalised to 1.
 */
export function pluckedString(hz: number, sampleRate: number, p: PluckParams): Float32Array<ArrayBuffer> {
  const length = Math.round(p.seconds * sampleRate);
  const out = new Float32Array(length);
  const period = sampleRate / hz;
  // Loop delay = N (the line) + 0.5 (the average) + d (the all-pass), with d kept in [0.1, 1.1) for a stable all-pass.
  const n = Math.floor(period - 0.6);
  const d = period - 0.5 - n;
  const c = (1 - d) / (1 + d);
  // Loss per pass so the string falls 60 dB in t60 seconds.
  const loss = Math.pow(10, -3 / (p.t60 * hz));

  const rng = createRng(p.seed);
  const burst = new Float32Array(n);
  let smooth = 0;
  let mean = 0;
  for (let i = 0; i < n; i++) {
    smooth += p.brightness * (rng() * 2 - 1 - smooth);
    burst[i] = smooth;
    mean += smooth;
  }
  mean /= n;

  let apIn = 0;
  let apOut = 0;
  for (let i = 0; i < length; i++) {
    const a = i - n >= 0 ? out[i - n]! : 0;
    const b = i - n - 1 >= 0 ? out[i - n - 1]! : 0;
    const avg = 0.5 * (a + b);
    const ap = c * avg + apIn - c * apOut;
    apIn = avg;
    apOut = ap;
    out[i] = (i < n ? burst[i]! - mean : 0) + loss * ap;
  }
  normalise(out);
  fadeTail(out, sampleRate);
  return out;
}

export interface ReverbParams {
  seconds: number;
  /** Exponential decay rate, 1/s. */
  decay: number;
  seed: number;
}

/**
 * A synthetic room tail for a ConvolverNode: independent noise per channel (so it is wide), decaying exponentially
 * and growing darker as it decays, as real rooms do. Scaled to unit energy per channel so the send level means the same
 * whatever the length.
 */
export function reverbImpulse(sampleRate: number, p: ReverbParams): [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>] {
  const length = Math.round(p.seconds * sampleRate);
  const channels: [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>] = [new Float32Array(length), new Float32Array(length)];
  channels.forEach((ch, c) => {
    const rng = createRng(p.seed + c * 101);
    let lp = 0;
    let energy = 0;
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      // One-pole low-pass whose cutoff falls over the tail: bright early reflections, a dark end.
      const k = 0.9 - 0.75 * (t / p.seconds);
      lp += k * (rng() * 2 - 1 - lp);
      const v = lp * Math.exp(-p.decay * t);
      ch[i] = v;
      energy += v * v;
    }
    const scale = energy > 0 ? 1 / Math.sqrt(energy) : 0;
    for (let i = 0; i < length; i++) ch[i]! *= scale;
  });
  return channels;
}

/**
 * Pink-ish noise (Paul Kellet's economy filter), made to loop without a seam: the extra second generated past the end
 * is crossfaded into the start with equal power. Peak-normalised to 1.
 */
export function loopingNoise(sampleRate: number, seconds: number, seed: number): Float32Array<ArrayBuffer> {
  const length = Math.round(seconds * sampleRate);
  const overlap = Math.min(sampleRate, Math.floor(length / 2));
  const raw = new Float32Array(length + overlap);
  const rng = createRng(seed);
  let b0 = 0;
  let b1 = 0;
  let b2 = 0;
  for (let i = 0; i < raw.length; i++) {
    const white = rng() * 2 - 1;
    b0 = 0.99765 * b0 + white * 0.099046;
    b1 = 0.963 * b1 + white * 0.2965164;
    b2 = 0.57 * b2 + white * 1.0526913;
    raw[i] = b0 + b1 + b2 + white * 0.1848;
  }
  const out = raw.slice(0, length);
  for (let i = 0; i < overlap; i++) {
    const x = i / overlap;
    out[i] = raw[i]! * Math.sin((x * Math.PI) / 2) + raw[length + i]! * Math.cos((x * Math.PI) / 2);
  }
  normalise(out);
  return out;
}

/** Fundamental of a periodic signal by autocorrelation, Hz. For tests: checks the strings are in tune. */
export function estimatePitch(samples: Float32Array, sampleRate: number, minHz: number, maxHz: number): number {
  const minLag = Math.floor(sampleRate / maxHz);
  const maxLag = Math.ceil(sampleRate / minHz);
  const corr = (lag: number) => {
    let sum = 0;
    for (let i = 0; i + lag < samples.length; i++) sum += samples[i]! * samples[i + lag]!;
    return sum;
  };
  let best = minLag;
  let bestValue = -Infinity;
  for (let lag = minLag; lag <= maxLag; lag++) {
    const v = corr(lag);
    if (v > bestValue) {
      bestValue = v;
      best = lag;
    }
  }
  // Parabolic interpolation around the peak for a fractional lag.
  const l = corr(best - 1);
  const r = corr(best + 1);
  const denom = l - 2 * bestValue + r;
  const shift = denom !== 0 ? (0.5 * (l - r)) / denom : 0;
  return sampleRate / (best + shift);
}

function normalise(samples: Float32Array): void {
  let peak = 0;
  for (const v of samples) peak = Math.max(peak, Math.abs(v));
  if (peak > 0) for (let i = 0; i < samples.length; i++) samples[i]! /= peak;
}

function fadeTail(samples: Float32Array, sampleRate: number): void {
  const n = Math.min(samples.length, Math.round(TAIL_FADE_SECONDS * sampleRate));
  for (let i = 0; i < n; i++) samples[samples.length - 1 - i]! *= i / n;
}
