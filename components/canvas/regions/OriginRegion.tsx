"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { Group, IUniform } from "three";
import { colors, stellar } from "@/config/tokens";
import { REGION_ANCHORS } from "@/config/world";
import { originMarkers } from "@/data/origin";
import { scrollToScene } from "@/lib/animation/scroll";
import { markerId } from "@/lib/content/ids";
import { circleSegments, ringPoint } from "@/lib/procedural/observatory";
import { keyLightDirection } from "@/lib/world/layout";
import type { OriginMarker, SceneId, Vec3 } from "@/types/content";
import { useEnvStore } from "@/stores/env";
import { GlowPoints, LineSet } from "../objects/Bodies";
import { MarkerProxy } from "../objects/PickProxy";
import { PlanetBody } from "../objects/PlanetBody";
import { tuple } from "../objects/common";
import { useDomMarkers, useMarkerHighlight } from "../objects/markers";
import { Region } from "./Region";

const ANCHOR = REGION_ANCHORS.origin;
const LIGHT = keyLightDirection("origin");
const PLANET_RADIUS = 9;

/** Each marker's orbit: radius, height above the equator, starting angle. Markers circle together, slowly. */
const ORBITS: readonly { radius: number; height: number; angle: number }[] = [
  { radius: 16, height: 3.5, angle: 0.4 },
  { radius: 19, height: -2.5, angle: 2.0 },
  { radius: 22.5, height: 5, angle: 3.6 },
  { radius: 17.5, height: -5.5, angle: 5.1 },
];
const ORBIT_SPEED = 0.05;
/** Marker colour by the scene it leads to. */
const MARKER_COLOR: Partial<Record<SceneId, string>> = { education: stellar.A, experience: stellar.F, beyond: colors.corona };
const HIGHLIGHT_BOOST = [1, 2.4] as const;

function markerPosition(i: number): Vec3 {
  const o = ORBITS[i % ORBITS.length]!;
  return ringPoint(o.radius, o.angle, o.height);
}

function Marker({ marker, index }: { marker: OriginMarker; index: number }) {
  const boost = useMemo<IUniform<number>>(() => ({ value: 1 }), []);
  const id = markerId.origin(marker.id);
  useMarkerHighlight(id, boost, HIGHLIGHT_BOOST);
  const position = useMemo(() => markerPosition(index), [index]);
  const points = useMemo(
    () => [{ position, color: MARKER_COLOR[marker.targetSceneId] ?? stellar.G, size: 2.6, pulse: [0.2, index] as const }],
    [position, marker.targetSceneId, index],
  );
  return (
    <>
      <GlowPoints points={points} boost={boost} />
      <MarkerProxy id={id} position={position} scale={3} onSelect={() => scrollToScene(marker.targetSceneId)} />
    </>
  );
}

/**
 * The Origin (§B Scene 2): a small home planet with a thin atmosphere, circled by four markers, each an orienting fact
 * (lib/content/ids.ts `markerId.origin`). Hovering or focusing a marker's link in the panel lights it; selecting a
 * marker goes to its scene, as the link does.
 */
export default function OriginRegion() {
  useDomMarkers();
  const reducedMotion = useEnvStore((s) => s.reducedMotion);
  const markers = useRef<Group>(null);
  const orbits = useMemo(() => {
    const rings = ORBITS.slice(0, originMarkers.length).map((o) => circleSegments(o.radius, 96, o.height));
    const out = new Float32Array(rings.reduce((n, r) => n + r.length, 0));
    let offset = 0;
    for (const r of rings) {
      out.set(r, offset);
      offset += r.length;
    }
    return out;
  }, []);

  useFrame((_, delta) => {
    if (markers.current && !reducedMotion) markers.current.rotation.y += ORBIT_SPEED * delta;
  });

  return (
    <Region id="origin">
      <group position={tuple(ANCHOR)}>
        <PlanetBody
          position={[0, 0, 0]}
          radius={PLANET_RADIUS}
          palette={["#1a2430", "#34495a", "#8796a0"]}
          atmosphere={stellar.B}
          lightDir={LIGHT}
          surface={{ noiseScale: 2.6, octaves: 5, seed: 11 }}
          atmosphereScale={1.07}
          atmosphereIntensity={0.9}
          spin={0.03}
          tilt={0.32}
        />
        <LineSet positions={orbits} opacity={0.16} />
        <group ref={markers}>
          {originMarkers.map((m, i) => (
            <Marker key={m.id} marker={m} index={i} />
          ))}
        </group>
      </group>
    </Region>
  );
}
