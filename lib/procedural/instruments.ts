import type { Vec3 } from "@/types/content";

/**
 * Pure generators for Scene 8, Beyond Technology (docs/BLUEPRINT.md §B Scene 8): four violin strings and an arc of 88
 * bars of light (a piano keyboard abstracted). Local frame: the strings run along +x from the nut (−x) to the bridge
 * (+x), lying side by side along z; +y is up.
 */

export type StringId = "g" | "d" | "a" | "e";

/** A violin's open strings in standard tuning, lowest first (G3, D4, A4, E5), in Hz. */
export const VIOLIN_TUNING: readonly { id: StringId; note: string; hz: number }[] = [
  { id: "g", note: "G", hz: 196.0 },
  { id: "d", note: "D", hz: 293.66 },
  { id: "a", note: "A", hz: 440.0 },
  { id: "e", note: "E", hz: 659.25 },
];

export interface StringParams {
  length: number;
  /** Distance between neighbouring strings at the nut and at the bridge (strings fan out towards the bridge). */
  nutSpacing: number;
  bridgeSpacing: number;
  /** Height of the middle strings above the outer ones at the bridge (its curve); all strings meet the nut level. */
  arch: number;
  /** Seen vibration rate = tuning ÷ this, so the standing waves are slow enough to see. */
  slowdown: number;
}

export interface StringSpec {
  id: StringId;
  note: string;
  hz: number;
  /** Vibration rate as drawn, Hz. */
  visualHz: number;
  /** Nut end and bridge end, local frame. */
  from: Vec3;
  to: Vec3;
}

/** The four strings, G to E along +z. */
export function violinStrings(p: StringParams): StringSpec[] {
  if (p.length <= 0 || p.slowdown <= 0) throw new Error("violinStrings: length and slowdown must be positive");
  const n = VIOLIN_TUNING.length;
  return VIOLIN_TUNING.map((t, i) => {
    const lane = i - (n - 1) / 2;
    const outer = i === 0 || i === n - 1;
    return {
      ...t,
      visualHz: t.hz / p.slowdown,
      from: [-p.length / 2, 0, lane * p.nutSpacing],
      to: [p.length / 2, outer ? 0 : p.arch, lane * p.bridgeSpacing],
    };
  });
}

/** Displacement of a string at `u` (0 = nut, 1 = bridge): fundamental plus a softer second harmonic. Mirrors the shader. */
export function stringShape(u: number, phase: number): number {
  return Math.sin(Math.PI * u) * Math.cos(phase) + 0.3 * Math.sin(2 * Math.PI * u) * Math.cos(2 * phase);
}

/** Semitones from C of the black keys (C♯, D♯, F♯, G♯, A♯). */
const BLACK_NOTES = new Set([1, 3, 6, 8, 10]);
/** An 88-key piano starts at A0: 9 semitones above C. */
const FIRST_NOTE = 9;
export const PIANO_KEYS = 88;

export interface KeyArcParams {
  radius: number;
  /** Arc span, radians, centred on −z. */
  span: number;
  whiteHeight: number;
  blackHeight: number;
  /** How far a black bar's base sits above a white bar's base. */
  blackLift: number;
}

export interface KeyArc {
  count: number;
  white: number;
  black: number;
  /** xyz of each bar's base centre, local to the arc's centre. */
  positions: Float32Array;
  /** Rotation about y so each bar faces the centre. */
  yaw: Float32Array;
  heights: Float32Array;
  /** 1 for black keys. */
  isBlack: Uint8Array;
}

/** True when key `k` (0 = A0) is a black key. */
export const isBlackKey = (k: number) => BLACK_NOTES.has((k + FIRST_NOTE) % 12);

/**
 * The 88 keys as bars on an arc, lowest on the left as seen from the centre: white keys evenly spaced, each black key
 * between its two white neighbours, shorter and set higher.
 */
export function keyArc(p: KeyArcParams): KeyArc {
  const slots: number[] = [];
  let whites = 0;
  for (let k = 0; k < PIANO_KEYS; k++) {
    if (isBlackKey(k)) slots.push(whites - 0.5);
    else slots.push(whites++);
  }
  const positions = new Float32Array(PIANO_KEYS * 3);
  const yaw = new Float32Array(PIANO_KEYS);
  const heights = new Float32Array(PIANO_KEYS);
  const isBlack = new Uint8Array(PIANO_KEYS);
  slots.forEach((slot, k) => {
    const black = isBlackKey(k);
    const phi = -p.span / 2 + ((slot + 0.5) / whites) * p.span;
    positions.set([p.radius * Math.sin(phi), black ? p.blackLift : 0, -p.radius * Math.cos(phi)], k * 3);
    yaw[k] = -phi;
    heights[k] = black ? p.blackHeight : p.whiteHeight;
    isBlack[k] = black ? 1 : 0;
  });
  return { count: PIANO_KEYS, white: whites, black: PIANO_KEYS - whites, positions, yaw, heights, isBlack };
}
