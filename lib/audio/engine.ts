import { BED, BUS, COMPRESSOR, FADE, MOODS, PLUCK, REVERB, SWELL, TONE, type Mood } from "@/config/audio";
import { isDebug } from "@/lib/debug";
import { VIOLIN_TUNING, type StringId } from "@/lib/procedural/instruments";
import { useEnvStore } from "@/stores/env";
import { useFocusStore } from "@/stores/focus";
import { useJourneyStore } from "@/stores/journey";
import { useSettingsStore } from "@/stores/settings";
import { listenForSounds, moodFor, soundsFor, type Sound, type SoundEvent } from "./events";
import { loopingNoise, pluckedString, reverbImpulse } from "./synth";

/**
 * The sound engine (docs/BLUEPRINT.md §I.2), loaded only after the visitor turns sound on:
 *
 *   master gain ─► limiter ─► speakers          (reverb return ─► master)
 *     ├─ ambience ◄─ the bed: four breathing voices and a band of noise, cold or warm
 *     ├─ ui       ◄─ selection tones and the transmit glide
 *     └─ scene    ◄─ plucked strings, the arrival swell
 *
 * Every level change is a ramp (§I.1). Nothing plays while sound is off or the tab is hidden; the context is suspended
 * then, so it costs nothing.
 */

/** Moves an AudioParam to `value` over about `seconds` (three time constants), from wherever it is now. */
function glide(param: AudioParam, value: number, now: number, seconds: number): void {
  param.cancelScheduledValues(now);
  param.setValueAtTime(param.value, now);
  param.setTargetAtTime(value, now, Math.max(seconds, 0.003) / 3);
}

export interface AudioGraph {
  master: GainNode;
  ambience: GainNode;
  setMood: (mood: Mood, seconds: number) => void;
  play: (sound: Sound) => void;
}

/**
 * Builds the whole graph on any context (an OfflineAudioContext too, for listening tests). The master starts silent
 * and the ambience bus at zero; the caller fades them in.
 */
export function buildGraph(ctx: BaseAudioContext): AudioGraph {
  const t0 = ctx.currentTime;
  const sr = ctx.sampleRate;
  const gain = (value: number) => {
    const g = ctx.createGain();
    g.gain.value = value;
    return g;
  };
  const mono = (samples: Float32Array<ArrayBuffer>) => {
    const b = ctx.createBuffer(1, samples.length, sr);
    b.copyToChannel(samples, 0);
    return b;
  };

  const master = gain(0);
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = COMPRESSOR.threshold;
  limiter.knee.value = COMPRESSOR.knee;
  limiter.ratio.value = COMPRESSOR.ratio;
  limiter.attack.value = COMPRESSOR.attack;
  limiter.release.value = COMPRESSOR.release;
  master.connect(limiter).connect(ctx.destination);

  const reverb = ctx.createConvolver();
  const [left, right] = reverbImpulse(sr, REVERB);
  const ir = ctx.createBuffer(2, left.length, sr);
  ir.copyToChannel(left, 0);
  ir.copyToChannel(right, 1);
  reverb.buffer = ir;
  reverb.connect(gain(BUS.reverbReturn)).connect(master);

  const bus = (level: number, send: number) => {
    const g = gain(level);
    g.connect(master);
    g.connect(gain(send)).connect(reverb);
    return g;
  };
  const ambience = bus(0, BUS.reverbSend.ambience);
  const ui = bus(BUS.ui, BUS.reverbSend.ui);
  const scene = bus(BUS.scene, BUS.reverbSend.scene);

  // The bed: each voice is two detuned saws through a low-pass, its level breathing on a slow sine.
  const first = MOODS.cold;
  const voices = first.voices.map((hz, i) => {
    const level = BED.voiceGain[i]!;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = first.cutoff;
    filter.Q.value = 0.4;
    const amp = gain(level * (1 - BED.breathDepth / 2));
    const breath = ctx.createOscillator();
    breath.frequency.value = BED.breathHz[i]!;
    breath.connect(gain((level * BED.breathDepth) / 2)).connect(amp.gain);
    const oscs = [-1, 1].map((sign) => {
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.value = hz;
      o.detune.value = sign * BED.detuneCents;
      o.connect(filter);
      o.start(t0);
      return o;
    });
    filter.connect(amp).connect(ambience);
    breath.start(t0);
    return { oscs, filter };
  });

  const noise = ctx.createBufferSource();
  noise.buffer = mono(loopingNoise(sr, BED.noiseSeconds, BED.noiseSeed));
  noise.loop = true;
  const band = ctx.createBiquadFilter();
  band.type = "bandpass";
  band.Q.value = BED.noiseQ;
  band.frequency.value = first.noiseHz;
  const sweep = ctx.createOscillator();
  sweep.frequency.value = BED.noiseSweepHz;
  sweep.connect(gain(BED.noiseSweepDepth)).connect(band.frequency);
  const noiseLevel = gain(BED.noiseGain * first.noise);
  noise.connect(band).connect(noiseLevel).connect(ambience);
  noise.start(t0);
  sweep.start(t0);

  const setMood = (mood: Mood, seconds: number) => {
    const m = MOODS[mood];
    const now = ctx.currentTime;
    voices.forEach((v, i) => {
      v.oscs.forEach((o) => glide(o.frequency, m.voices[i]!, now, seconds));
      glide(v.filter.frequency, m.cutoff, now, seconds);
    });
    glide(band.frequency, m.noiseHz, now, seconds);
    glide(noiseLevel.gain, BED.noiseGain * m.noise, now, seconds);
  };

  const plucks = new Map<StringId, AudioBuffer>(
    VIOLIN_TUNING.map((t) => [t.id, mono(pluckedString(t.hz, sr, PLUCK))] as const),
  );

  /** Starts oscillators now and stops them at `end`; the envelope disconnects when the last one ends. */
  const voice = (partials: [number, number, OscillatorType][], env: GainNode, end: number, freq?: (p: AudioParam) => void) => {
    const now = ctx.currentTime;
    partials.forEach(([hz, level, type], i) => {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = hz;
      if (freq) freq(o.frequency);
      o.connect(gain(level)).connect(env);
      o.start(now);
      o.stop(end);
      if (i === partials.length - 1) o.onended = () => env.disconnect();
    });
  };

  const play = (sound: Sound) => {
    const now = ctx.currentTime;
    switch (sound.kind) {
      case "tone": {
        const env = gain(0);
        env.connect(ui);
        env.gain.setValueAtTime(0, now);
        env.gain.linearRampToValueAtTime(sound.gain, now + sound.attack);
        env.gain.setTargetAtTime(0, now + sound.attack, sound.release / 4);
        const end = now + sound.attack + sound.release * 1.5;
        voice(
          [
            [sound.hz, 1, "sine"],
            [sound.hz * 2, TONE.overtone, "triangle"],
          ],
          env,
          end,
        );
        break;
      }
      case "glide": {
        const env = gain(0);
        env.connect(ui);
        env.gain.setValueAtTime(0, now);
        env.gain.linearRampToValueAtTime(sound.gain, now + 0.02);
        env.gain.setTargetAtTime(0, now + 0.02, sound.seconds / 3);
        voice([[sound.fromHz, 1, "sine"]], env, now + sound.seconds * 1.6, (p) => {
          p.setValueAtTime(sound.fromHz, now);
          p.exponentialRampToValueAtTime(sound.toHz, now + sound.seconds);
        });
        break;
      }
      case "swell": {
        const low = ctx.createBiquadFilter();
        low.type = "lowpass";
        low.frequency.value = sound.hz * 4;
        const env = gain(0);
        env.connect(low).connect(scene);
        env.gain.setValueAtTime(0, now);
        env.gain.linearRampToValueAtTime(sound.gain, now + sound.rise);
        env.gain.setTargetAtTime(0, now + sound.rise, sound.fall / 4);
        voice(
          [
            [sound.hz, 1, "sine"],
            [sound.hz * 2, 0.35, "sine"],
          ],
          env,
          now + sound.rise + sound.fall * 1.5,
        );
        break;
      }
      case "pluck": {
        const buffer = plucks.get(sound.string);
        if (!buffer) return;
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        const level = gain(sound.gain);
        src.connect(level).connect(scene);
        src.onended = () => level.disconnect();
        src.start(now);
        break;
      }
    }
  };

  return { master, ambience, setMood, play };
}

export interface AudioSnapshot {
  context: AudioContextState;
  enabled: boolean;
  visible: boolean;
  mood: Mood;
  /** Sound kinds played so far, oldest first (debug only). */
  played: string[];
}

declare global {
  interface Window {
    __portfolioAudio?: { snapshot: () => AudioSnapshot };
  }
}

/** Shortest gap between two of the same cue: a mouse wobbling over a string, a fast scroll past several scenes. */
const MIN_GAP_SECONDS: Partial<Record<Sound["kind"], number>> = { pluck: PLUCK.retriggerSeconds, swell: SWELL.minGap };

/**
 * Connects the graph to the site: the sound setting and volume, the tab's visibility, focus mode, the journey, contact
 * links and plucks. Returns a disposer.
 */
export function createAudioEngine(ctx: AudioContext): () => void {
  const debug = isDebug();
  const graph = buildGraph(ctx);
  let enabled = false;
  let visible = document.visibilityState === "visible";
  let mood: Mood = moodFor(useJourneyStore.getState().activeSceneId);
  let suspendTimer: number | undefined;
  const lastPlayed = new Map<string, number>();
  const played: string[] = [];

  const level = () => useSettingsStore.getState().volume ** 2;

  const applyOutput = () => {
    const now = ctx.currentTime;
    window.clearTimeout(suspendTimer);
    if (enabled && visible) {
      // Refused without a gesture in some browsers (a tab returning in Safari): the toggle resumes on the next one.
      if (ctx.state !== "running") ctx.resume().catch(() => undefined);
      glide(graph.master.gain, level(), now, FADE.master);
    } else {
      glide(graph.master.gain, 0, now, FADE.master);
      suspendTimer = window.setTimeout(() => void ctx.suspend(), FADE.master * 1000 + 100);
    }
  };

  const applyEnabled = (next: boolean) => {
    if (next === enabled) return;
    enabled = next;
    // The ambience comes up slowly each time sound is turned on (§I.4); off is a quick fade.
    glide(graph.ambience.gain, next ? BUS.ambience : 0, ctx.currentTime, next ? FADE.ambienceIn : FADE.master);
    applyOutput();
  };

  const handle = (event: SoundEvent) => {
    if (!enabled || !visible || ctx.state !== "running") return;
    for (const sound of soundsFor(event, useEnvStore.getState().reducedMotion)) {
      const key = sound.kind === "pluck" ? `pluck-${sound.string}` : sound.kind;
      const gap = MIN_GAP_SECONDS[sound.kind] ?? 0;
      const last = lastPlayed.get(key);
      if (last !== undefined && ctx.currentTime - last < gap) continue;
      lastPlayed.set(key, ctx.currentTime);
      graph.play(sound);
      if (debug) played.push(sound.kind === "pluck" ? key : sound.kind);
    }
  };

  const activeScene = () => useJourneyStore.getState().activeSceneId;

  graph.setMood(mood, 0);
  applyEnabled(useSettingsStore.getState().audioEnabled);

  const onVisibility = () => {
    visible = document.visibilityState === "visible";
    applyOutput();
  };
  const onClick = (e: MouseEvent) => {
    if (e.target instanceof Element && e.target.closest("[data-relay]")) handle({ type: "transmit", sceneId: activeScene() });
  };
  document.addEventListener("visibilitychange", onVisibility);
  document.addEventListener("click", onClick);

  const unsubscribers = [
    useSettingsStore.subscribe((s, prev) => {
      if (s.audioEnabled !== prev.audioEnabled) applyEnabled(s.audioEnabled);
      else if (s.volume !== prev.volume && enabled && visible) glide(graph.master.gain, level(), ctx.currentTime, 0.05);
    }),
    useFocusStore.subscribe((s, prev) => {
      if (s.focusedId === prev.focusedId) return;
      handle({ type: s.focusedId ? "select" : "release", sceneId: activeScene() });
    }),
    useJourneyStore.subscribe((s, prev) => {
      if (s.activeSceneId === prev.activeSceneId) return;
      const next = moodFor(s.activeSceneId);
      if (next !== mood) graph.setMood(next, FADE.mood);
      mood = next;
      handle({ type: "arrive", sceneId: s.activeSceneId });
    }),
    listenForSounds(handle),
  ];

  if (debug) {
    window.__portfolioAudio = { snapshot: () => ({ context: ctx.state, enabled, visible, mood, played: [...played] }) };
  }

  return () => {
    unsubscribers.forEach((u) => u());
    document.removeEventListener("visibilitychange", onVisibility);
    document.removeEventListener("click", onClick);
    window.clearTimeout(suspendTimer);
    if (debug) delete window.__portfolioAudio;
    void ctx.close();
  };
}
