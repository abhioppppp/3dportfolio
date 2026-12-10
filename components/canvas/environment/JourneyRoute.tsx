"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { AdditiveBlending, BufferAttribute, BufferGeometry, Line, MathUtils, ShaderMaterial, type Group } from "three";
import { colors } from "@/config/tokens";
import { ENDING, REGION_ANCHORS, type RegionId } from "@/config/world";
import { cameraRig } from "@/lib/animation/cameraRig";
import { journeyScenes } from "@/lib/content/journey";
import { generateRoute } from "@/lib/procedural/route";
import {
  routeLineFragmentShader,
  routeLineVertexShader,
  routeNodeFragmentShader,
  routeNodeVertexShader,
  type RouteUniforms,
} from "@/shaders/route";
import type { Vec3 } from "@/types/content";
import { linearColor } from "../objects/common";

/** The line starts lighting a little after the pull-back begins and finishes just before it ends. */
const REVEAL_WINDOW = { from: 0.12, to: 0.88 } as const;

const isRegion = (id: string): id is RegionId => id in REGION_ANCHORS;

/** One route per page, so its uniforms are module-level, like `frameUniforms`: the line and nodes share them. */
const lineUniforms: RouteUniforms = {
  uReveal: { value: 0 },
  uOpacity: { value: 0 },
  uColor: { value: linearColor(colors.blueGiant) },
  uHead: { value: linearColor(colors.corona) },
  uSize: { value: 0 },
};
/** Same reveal, opacity and colours; its own size. */
const nodeUniforms: RouteUniforms = { ...lineUniforms, uSize: { value: 0 } };

/**
 * The route-reveal ending (Phase 9, §A): as the camera pulls back over the last stretch of scroll, a faint line
 * through every scene lights from Arrival to Contact, with a node at each scene, the 3D twin of the route map.
 * Hidden (not drawn) during the journey, so no scene's composition changes. Two draw calls; the reveal is scrubbed
 * by scroll through `cameraRig.ending`, and under reduced motion it appears whole.
 */
export function JourneyRoute() {
  const group = useRef<Group>(null);

  const { route, nodes } = useMemo(() => {
    const anchors: Vec3[] = journeyScenes.map((s) => s.id).filter(isRegion).map((id) => REGION_ANCHORS[id]);
    const r = generateRoute(anchors, ENDING.route.samplesPerSegment);
    return {
      route: r,
      nodes: { positions: new Float32Array(anchors.flat()), along: new Float32Array(r.nodeAlong) },
    };
  }, []);

  // Built here because `<line>` in JSX is the SVG element; disposed explicitly (CLAUDE.md).
  const line = useMemo(() => {
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(route.positions, 3));
    geometry.setAttribute("aAlong", new BufferAttribute(route.along, 1));
    const material = new ShaderMaterial({
      uniforms: lineUniforms,
      vertexShader: routeLineVertexShader,
      fragmentShader: routeLineFragmentShader,
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
    });
    const l = new Line(geometry, material);
    l.frustumCulled = false;
    return l;
  }, [route]);
  useEffect(
    () => () => {
      line.geometry.dispose();
      line.material.dispose();
    },
    [line],
  );

  useFrame(({ viewport }) => {
    const g = group.current;
    if (!g) return;
    const t = cameraRig.ending;
    g.visible = t > 0.001;
    if (!g.visible) return;
    lineUniforms.uReveal.value = MathUtils.clamp(
      (t - REVEAL_WINDOW.from) / (REVEAL_WINDOW.to - REVEAL_WINDOW.from),
      0,
      1,
    );
    lineUniforms.uOpacity.value = ENDING.route.opacity * MathUtils.smoothstep(t, 0, REVEAL_WINDOW.from * 2);
    nodeUniforms.uSize.value = ENDING.route.nodeSize * viewport.dpr;
  });

  return (
    <group ref={group} visible={false}>
      <primitive object={line} />
      <points frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[nodes.positions, 3]} />
          <bufferAttribute attach="attributes-aAlong" args={[nodes.along, 1]} />
        </bufferGeometry>
        <shaderMaterial
          vertexShader={routeNodeVertexShader}
          fragmentShader={routeNodeFragmentShader}
          args={[{ uniforms: nodeUniforms }]}
          transparent
          depthWrite={false}
          blending={AdditiveBlending}
        />
      </points>
    </group>
  );
}
