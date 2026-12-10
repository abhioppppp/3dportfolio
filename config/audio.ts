import type { StringId } from "@/lib/procedural/instruments";
import type { SceneId } from "@/types/content";

/**
 * Sound (docs/BLUEPRINT.md §I). Everything is synthesised in the browser: no audio files, so 0 KB of the 1.1 MB budget
 * (§I.3) is used and nothing needs a licence. Gains are linear amplitudes (1 = full scale); times are seconds.
 */

/* The default volume (0.8) is DEFAULT_VOLUME in stores/settings.ts: importing it from here would put this whole file
 * into the route's initial JS. Output gain is volume² (closer to loudness). */

/** Bus levels (§I.2) before the master volume. */
export const BUS = {
  ambience: 0.24,
  ui: 0.5,
  scene: 0.55,
  /** Share of each bus sent to the shared reverb. */
  reverbSend: { ambience: 0.35, ui: 0.45, scene: 0.4 },
  reverbReturn: 0.5,
} as const;

/** Fades (§I.1, §I.4): never a hard cut. */
export const FADE = {
  /** Sound turned on: the ambience comes up over this long. */
  ambienceIn: 2,
  /** Master fades for on, off, and the tab hiding or returning. */
  master: 0.3,
  /** Scene 8's crossfade to the warm bed, and back. */
  mood: 3,
} as const;

/** Master bus limiter: catches peaks when cues overlap the ambience. */
export const COMPRESSOR = { threshold: -14, knee: 10, ratio: 4, attack: 0.005, release: 0.25 } as const;

/** Shared reverb: a synthetic stereo tail (noise with an exponential decay). */
export const REVERB = { seconds: 3.6, decay: 2.8, seed: 7 } as const;

/**
 * The ambient bed: four sustained voices, each two slightly detuned oscillators through a low-pass filter, each
 * breathing at its own slow rate, over a band of filtered noise. Two moods: "cold" for the survey and "warm" for
 * Scene 8 (§B Scene 8: from starlight to varnish and rosin). The voices glide between them rather than cutting.
 */
export type Mood = "cold" | "warm";

export interface MoodSpec {
  /** Four voice pitches, Hz. */
  voices: readonly [number, number, number, number];
  /** Low-pass cutoff for the voices, Hz. */
  cutoff: number;
  /** Level of the noise band (0 to 1, of the bed). */
  noise: number;
  /** Centre of the noise band, Hz. */
  noiseHz: number;
}

export const MOODS: Record<Mood, MoodSpec> = {
  // The violin's open strings an octave down (G2, D3, A3, E4): open fifths, airy and unresolved.
  cold: { voices: [98.0, 146.83, 220.0, 329.63], cutoff: 620, noise: 0.5, noiseHz: 900 },
  // G major (G2, D3, B3, D4): fuller and lower, closer to the instrument's body.
  warm: { voices: [98.0, 146.83, 246.94, 293.66], cutoff: 1100, noise: 0.22, noiseHz: 520 },
};

export const BED = {
  /** Detune of each voice's second oscillator, cents. */
  detuneCents: 7,
  /** Per-voice level, before the bus. Upper voices sit lower. */
  voiceGain: [0.22, 0.17, 0.12, 0.08],
  /** Slow breathing per voice, Hz (periods of about 7 to 14 s), and its depth (share of the voice level). */
  breathHz: [0.071, 0.093, 0.117, 0.139],
  breathDepth: 0.45,
  /** The noise band's width (Q) and its slow sweep: rate (Hz) and depth (Hz either side of the centre). */
  noiseQ: 1.6,
  noiseSweepHz: 0.043,
  noiseSweepDepth: 260,
  noiseGain: 0.16,
  /** Seconds of generated noise, looped. Long enough that the loop isn't heard. */
  noiseSeconds: 6,
  noiseSeed: 11,
} as const;

/**
 * Selection tones (§I.4): one pitch per scene, rising through the journey on a G major pentatonic. It contains the
 * violin's open strings G3, D4 and A4 (and E, an octave below E5).
 */
export const SCENE_TONE_HZ: Record<SceneId, number> = {
  arrival: 196.0,
  origin: 220.0,
  education: 246.94,
  experience: 293.66,
  projects: 329.63,
  skills: 392.0,
  achievements: 440.0,
  beyond: 493.88,
  contact: 587.33,
};

export const TONE = {
  /** Selecting a record (focus mode on). */
  select: { gain: 0.5, attack: 0.012, release: 0.9 },
  /** Releasing focus: the same tone a fourth lower, quieter (§I.4). */
  release: { ratio: 3 / 4, gain: 0.3, attack: 0.02, release: 0.7 },
  /** An octave-up partial, as a share of the fundamental, so the tone isn't a bare sine. */
  overtone: 0.18,
} as const;

/** "Transmit" when a contact link or the copy button is used (§I.4): a rising glide. */
export const TRANSMIT = { fromHz: 440, toHz: 1760, seconds: 0.45, gain: 0.32 } as const;

/** A very low swell on arriving at a scene (§I.4, stretch). Motion-linked, so none under reduced motion (§I.1). */
export const SWELL = { hz: 49, gain: 0.28, rise: 1.2, fall: 2.6, minGap: 2.5 } as const;

/** Plucked strings in Scene 8 (Karplus–Strong, §B Scene 8): rendered once when sound starts, played on each pluck. */
export const PLUCK = {
  seconds: 2.6,
  gain: 0.6,
  /** Seconds for a string to fall by 60 dB, the same for every string (the loop filter shortens the high ones a little). */
  t60: 2.4,
  /** 0 to 1: how much of the attack's brightness survives (a softer finger at lower values). */
  brightness: 0.55,
  /** Ignore a second pluck of the same string within this many seconds (a mouse wobbling over it). */
  retriggerSeconds: 0.08,
  seed: 3,
} as const;

/** Per-string pluck level: the E string is bright, so it sits a little lower. */
export const PLUCK_GAIN: Record<StringId, number> = { g: 1, d: 0.95, a: 0.85, e: 0.72 };
