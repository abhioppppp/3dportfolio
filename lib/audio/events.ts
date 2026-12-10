import { PLUCK, PLUCK_GAIN, SCENE_TONE_HZ, SWELL, TONE, TRANSMIT, type Mood } from "@/config/audio";
import type { StringId } from "@/lib/procedural/instruments";
import type { SceneId } from "@/types/content";

/**
 * What happens in the site that can make a sound (docs/BLUEPRINT.md §I.4), and the pure rules that turn it into
 * sounds. The engine plays what `soundsFor` returns; with sound off, or before the engine has loaded, nothing listens.
 */
export type SoundEvent =
  /** A record selected: focus mode on, or moved to another record. */
  | { type: "select"; sceneId: SceneId }
  /** Focus released. */
  | { type: "release"; sceneId: SceneId }
  /** The journey reached another scene. */
  | { type: "arrive"; sceneId: SceneId }
  /** A contact link or the copy button used. */
  | { type: "transmit"; sceneId: SceneId }
  /** A string plucked in Scene 8. */
  | { type: "pluck"; string: StringId };

export type Sound =
  | { kind: "tone"; hz: number; gain: number; attack: number; release: number }
  | { kind: "glide"; fromHz: number; toHz: number; seconds: number; gain: number }
  | { kind: "swell"; hz: number; gain: number; rise: number; fall: number }
  | { kind: "pluck"; string: StringId; gain: number };

/**
 * The cue table. Under reduced motion, cues tied to movement go (§I.1: "no transition sounds; ambience and selection
 * tones only"): no swell on arriving, and the transmit glide becomes a plain tone.
 */
export function soundsFor(event: SoundEvent, reducedMotion: boolean): Sound[] {
  switch (event.type) {
    case "select": {
      const { gain, attack, release } = TONE.select;
      return [{ kind: "tone", hz: SCENE_TONE_HZ[event.sceneId], gain, attack, release }];
    }
    case "release": {
      const { ratio, gain, attack, release } = TONE.release;
      return [{ kind: "tone", hz: SCENE_TONE_HZ[event.sceneId] * ratio, gain, attack, release }];
    }
    case "arrive":
      return reducedMotion ? [] : [{ kind: "swell", ...SWELL }];
    case "transmit": {
      if (!reducedMotion) return [{ kind: "glide", ...TRANSMIT }];
      const { attack, release } = TONE.select;
      return [{ kind: "tone", hz: SCENE_TONE_HZ[event.sceneId], gain: TRANSMIT.gain, attack, release }];
    }
    case "pluck":
      return [{ kind: "pluck", string: event.string, gain: PLUCK.gain * PLUCK_GAIN[event.string] }];
  }
}

/** Scene 8 has the warm bed; everywhere else the cold one (§I.4). */
export function moodFor(sceneId: SceneId): Mood {
  return sceneId === "beyond" ? "warm" : "cold";
}

type Listener = (event: SoundEvent) => void;
let listener: Listener | null = null;

/**
 * For events only the 3D view knows about (a pluck by mouse or tap). Cheap to import: region chunks call it, and it
 * does nothing until the engine listens.
 */
export function emitSound(event: SoundEvent): void {
  listener?.(event);
}

/** The engine's subscription; returns the unsubscribe. */
export function listenForSounds(next: Listener): () => void {
  listener = next;
  return () => {
    if (listener === next) listener = null;
  };
}
