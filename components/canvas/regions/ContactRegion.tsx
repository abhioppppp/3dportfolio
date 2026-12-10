"use client";

import { useEffect, useMemo, useRef } from "react";
import { CylinderGeometry, Euler, Quaternion, SphereGeometry, Vector3, type Group } from "three";
import { colors, stellar } from "@/config/tokens";
import { REGION_ANCHORS } from "@/config/world";
import { gsap } from "@/lib/animation/gsap";
import { keyLightDirection } from "@/lib/world/layout";
import type { Vec3 } from "@/types/content";
import { useEnvStore } from "@/stores/env";
import { wakeEngine } from "../engine/TickerBridge";
import { GlowPoints, type GlowPoint } from "../objects/Bodies";
import { mergeParts, Structure, type Part } from "../objects/Structure";
import { Region } from "./Region";

const ANCHOR = REGION_ANCHORS.contact;
const LIGHT = keyLightDirection("contact");
const MAST_HEIGHT = 36;

/** One dish per way to get in touch (§B Scene 9), keyed like the DOM links' `data-relay`. */
const DISHES = [
  { id: "email", height: 12, yaw: 0.2, pitch: 0.35 },
  { id: "linkedin", height: 4, yaw: 1.9, pitch: 0.25 },
  { id: "github", height: -4, yaw: -1.2, pitch: 0.3 },
  { id: "leetcode", height: -12, yaw: 2.9, pitch: 0.2 },
] as const;

const DISH_RADIUS = 4.2;
const ARM = 5.5;
/** How far a transmitted pulse travels before it fades, and how long it takes. */
const PULSE = { distance: 140, seconds: 2.4 };

/** Dish axis (where it points) for a yaw and an upward pitch. */
function dishAxis(yaw: number, pitch: number): Vector3 {
  return new Vector3(0, 0, 1).applyEuler(new Euler(-pitch, yaw, 0, "YXZ"));
}

const Y_AXIS = new Vector3(0, 1, 0);

/** Euler angles that turn +y onto a unit vector. */
function turnYTo(dir: Vector3): [number, number, number] {
  const e = new Euler().setFromQuaternion(new Quaternion().setFromUnitVectors(Y_AXIS, dir));
  return [e.x, e.y, e.z];
}

function dishCenter(d: (typeof DISHES)[number]): Vec3 {
  const axis = dishAxis(d.yaw, 0);
  return [axis.x * ARM, d.height, axis.z * ARM];
}

/** A light pulse that leaves a dish along its axis when its link is used. */
function Pulse({ dish }: { dish: (typeof DISHES)[number] }) {
  const group = useRef<Group>(null);
  const boost = useMemo(() => ({ value: 0 }), []);
  const points = useMemo<GlowPoint[]>(() => [{ position: [0, 0, 0], color: colors.corona, size: 5 }], []);

  useEffect(() => {
    const g = group.current;
    if (!g) return;
    const onClick = (e: MouseEvent) => {
      const el = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-relay]") : null;
      if (!el || el.dataset.relay !== dish.id) return;
      if (useEnvStore.getState().reducedMotion) return;
      const start = new Vector3(...dishCenter(dish));
      const axis = dishAxis(dish.yaw, dish.pitch);
      g.position.copy(start);
      gsap.killTweensOf([g.position, boost]);
      boost.value = 1;
      gsap.to(g.position, {
        x: start.x + axis.x * PULSE.distance,
        y: start.y + axis.y * PULSE.distance,
        z: start.z + axis.z * PULSE.distance,
        duration: PULSE.seconds,
        ease: "power2.out",
        onUpdate: wakeEngine,
      });
      gsap.to(boost, { value: 0, duration: PULSE.seconds, ease: "power1.in" });
    };
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      gsap.killTweensOf([g.position, boost]);
    };
  }, [dish, boost]);

  return (
    <group ref={group}>
      <GlowPoints points={points} boost={boost} />
    </group>
  );
}

/**
 * Contact (§B Scene 9): a slim relay station with four dishes, one for each way to get in touch. Using a contact
 * link sends a light pulse from its dish into space. The DOM links are the real controls.
 */
export default function ContactRegion() {
  const { structure, feeds } = useMemo(() => {
    const parts: Part[] = [
      { geometry: new CylinderGeometry(0.45, 0.7, MAST_HEIGHT, 10) },
      { geometry: new CylinderGeometry(2.4, 2.4, 0.8, 16), position: [0, -MAST_HEIGHT / 2, 0] },
    ];
    const feedPoints: GlowPoint[] = [];
    for (const d of DISHES) {
      const c = dishCenter(d);
      const axis = dishAxis(d.yaw, d.pitch);
      const out = new Vector3(c[0], 0, c[2]).normalize();
      // Arm from the mast to the dish (cylinders run along +y).
      parts.push({ geometry: new CylinderGeometry(0.16, 0.16, ARM, 6), position: [c[0] / 2, c[1], c[2] / 2], rotation: turnYTo(out) });
      // Bowl: a spherical cap around +y, turned so its pole points away from the axis and its hollow faces along it.
      // The mesh origin is the cap's sphere centre, one radius ahead of the bowl.
      parts.push({
        geometry: new SphereGeometry(DISH_RADIUS, 20, 6, 0, Math.PI * 2, 0, 0.75),
        position: [c[0] + axis.x * DISH_RADIUS, c[1] + axis.y * DISH_RADIUS, c[2] + axis.z * DISH_RADIUS],
        rotation: turnYTo(axis.clone().negate()),
      });
      feedPoints.push({ position: [c[0] + axis.x * 1.6, c[1] + axis.y * 1.6, c[2] + axis.z * 1.6], color: stellar.F, size: 1.6, pulse: [0.25, d.height] });
    }
    feedPoints.push({ position: [0, MAST_HEIGHT / 2 + 1.2, 0], color: colors.corona, size: 3, pulse: [0.2, 0] });
    return { structure: mergeParts(parts), feeds: feedPoints };
  }, []);

  return (
    <Region id="contact">
      <group position={[ANCHOR[0], ANCHOR[1], ANCHOR[2]]}>
        <Structure geometry={structure} position={[0, 0, 0]} color="#8e97a8" lightDir={LIGHT} />
        <GlowPoints points={feeds} />
        {DISHES.map((d) => (
          <Pulse key={d.id} dish={d} />
        ))}
      </group>
    </Region>
  );
}
