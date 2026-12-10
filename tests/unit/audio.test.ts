import { describe, expect, it } from "vitest";
import { BED, MOODS, PLUCK, REVERB, SCENE_TONE_HZ, SWELL, TONE, TRANSMIT } from "@/config/audio";
import { audio, scenes } from "@/data";
import { moodFor, soundsFor } from "@/lib/audio/events";
import { estimatePitch, loopingNoise, pluckedString, reverbImpulse } from "@/lib/audio/synth";
import { VIOLIN_TUNING } from "@/lib/procedural/instruments";
import { DEFAULT_AUDIO_ENABLED, migrateSettings } from "@/stores/settings";
import type { SceneId } from "@/types/content";

/** Phase 8 (docs/BLUEPRINT.md §I): the synthesised sounds and the cue rules. No AudioContext needed. */

const cents = (a: number, b: number) => 1200 * Math.log2(a / b);
const peak = (s: Float32Array) => s.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
const rms = (s: Float32Array, from: number, to: number) => {
  let sum = 0;
  for (let i = from; i < to; i++) sum += s[i]! ** 2;
  return Math.sqrt(sum / (to - from));
};

describe("plucked strings (Karplus–Strong)", () => {
  for (const sampleRate of [44_100, 48_000]) {
    it(`tunes G, D, A and E within 3 cents at ${sampleRate} Hz`, () => {
      for (const t of VIOLIN_TUNING) {
        const s = pluckedString(t.hz, sampleRate, PLUCK);
        // Skip the noisy attack; measure the settled tone.
        const settled = s.subarray(Math.round(0.15 * sampleRate), Math.round(0.45 * sampleRate));
        const hz = estimatePitch(settled, sampleRate, t.hz * 0.8, t.hz * 1.25);
        expect(Math.abs(cents(hz, t.hz)), `${t.note}: ${hz.toFixed(2)} Hz`).toBeLessThan(3);
      }
    });
  }

  it("is peak-normalised, decays, ends silent and is the same every time", () => {
    const sr = 48_000;
    for (const t of VIOLIN_TUNING) {
      const s = pluckedString(t.hz, sr, PLUCK);
      expect(s.length).toBe(Math.round(PLUCK.seconds * sr));
      expect(peak(s)).toBeCloseTo(1, 6);
      expect(rms(s, 0, sr / 10)).toBeGreaterThan(20 * rms(s, s.length - sr / 5, s.length));
      expect(Math.abs(s[s.length - 1]!)).toBe(0);
      expect(pluckedString(t.hz, sr, PLUCK)).toEqual(s);
    }
  });
});

describe("reverb and noise", () => {
  it("makes a wide, decaying tail with unit energy per channel", () => {
    const sr = 48_000;
    const [l, r] = reverbImpulse(sr, REVERB);
    expect(l.length).toBe(Math.round(REVERB.seconds * sr));
    expect(l).not.toEqual(r);
    for (const ch of [l, r]) {
      const energy = ch.reduce((sum, v) => sum + v * v, 0);
      expect(energy).toBeCloseTo(1, 5);
      expect(rms(ch, 0, sr / 10)).toBeGreaterThan(100 * rms(ch, ch.length - sr / 10, ch.length));
    }
  });

  it("loops the noise bed without a seam", () => {
    const sr = 48_000;
    const n = loopingNoise(sr, BED.noiseSeconds, BED.noiseSeed);
    expect(n.length).toBe(BED.noiseSeconds * sr);
    expect(peak(n)).toBeCloseTo(1, 6);
    // The step from the last sample back to the first is no bigger than the steps inside the loop.
    let largest = 0;
    for (let i = 1; i < n.length; i++) largest = Math.max(largest, Math.abs(n[i]! - n[i - 1]!));
    expect(Math.abs(n[0]! - n[n.length - 1]!)).toBeLessThanOrEqual(largest);
  });
});

describe("cues (§I.4) and reduced motion (§I.1)", () => {
  const journey = scenes.map((s) => s.id as SceneId);

  it("gives every scene its own selection tone, rising through the journey", () => {
    expect(Object.keys(SCENE_TONE_HZ).sort()).toEqual([...journey].sort());
    const tones = journey.map((id) => SCENE_TONE_HZ[id]);
    for (let i = 1; i < tones.length; i++) expect(tones[i]).toBeGreaterThan(tones[i - 1]!);
    // The violin's open strings G3, D4 and A4 are among them.
    for (const hz of [196, 293.66, 440]) expect(tones).toContain(hz);
  });

  it("releases a fourth lower and quieter than it selects", () => {
    for (const id of journey) {
      const [select] = soundsFor({ type: "select", sceneId: id }, false);
      const [release] = soundsFor({ type: "release", sceneId: id }, false);
      expect(select?.kind).toBe("tone");
      expect(release?.kind).toBe("tone");
      if (select?.kind !== "tone" || release?.kind !== "tone") return;
      expect(cents(select.hz, release.hz)).toBeCloseTo(cents(4, 3), 6); // a perfect fourth, about 498 cents
      expect(release.gain).toBeLessThan(select.gain);
    }
  });

  it("drops the arrival swell and turns the transmit glide into a tone under reduced motion", () => {
    expect(soundsFor({ type: "arrive", sceneId: "skills" }, false)).toEqual([{ kind: "swell", ...SWELL }]);
    expect(soundsFor({ type: "arrive", sceneId: "skills" }, true)).toEqual([]);
    expect(soundsFor({ type: "transmit", sceneId: "contact" }, false)).toEqual([{ kind: "glide", ...TRANSMIT }]);
    expect(soundsFor({ type: "transmit", sceneId: "contact" }, true)).toEqual([
      {
        kind: "tone",
        hz: SCENE_TONE_HZ.contact,
        gain: TRANSMIT.gain,
        attack: TONE.select.attack,
        release: TONE.select.release,
      },
    ]);
  });

  it("keeps selection tones and plucks under reduced motion", () => {
    for (const reduced of [false, true]) {
      expect(soundsFor({ type: "select", sceneId: "education" }, reduced)).toHaveLength(1);
      for (const t of VIOLIN_TUNING) {
        const [p] = soundsFor({ type: "pluck", string: t.id }, reduced);
        expect(p).toMatchObject({ kind: "pluck", string: t.id });
      }
    }
  });

  it("warms the bed in Scene 8 only", () => {
    for (const id of journey) expect(moodFor(id)).toBe(id === "beyond" ? "warm" : "cold");
    expect(MOODS.warm.cutoff).toBeGreaterThan(MOODS.cold.cutoff);
    for (const m of Object.values(MOODS)) expect(m.voices).toHaveLength(BED.voiceGain.length);
  });

  it("turns sound on by default (T-17, owner 2026-12-10), in data and in the settings store", () => {
    expect(audio.defaultEnabled).toBe(true);
    expect(DEFAULT_AUDIO_ENABLED).toBe(audio.defaultEnabled);
  });

  it("moves settings saved under the off-by-default version to on, and keeps newer choices", () => {
    expect(migrateSettings({ audioEnabled: false, volume: 0.4 }, 1)).toEqual({ audioEnabled: true, volume: 0.4 });
    expect(migrateSettings({ audioEnabled: false }, 2)).toEqual({ audioEnabled: false });
  });
});
