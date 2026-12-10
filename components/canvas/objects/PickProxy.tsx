"use client";

import { useEffect, type Ref } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import type { BufferGeometry, Mesh } from "three";
import { FOCUS } from "@/config/world";
import type { FocusTarget } from "@/lib/world/layout";
import { requestFocus, setHovered, useFocusStore } from "@/stores/focus";
import type { Vec3 } from "@/types/content";
import { PICK_GEOMETRY, isUiTarget, tuple } from "./common";
import { clearMarker, setActiveMarker, useMarkerStore } from "./markers";

/**
 * The current press: when it began and with what. Read from pointerdown, because some browsers deliver `click` as a
 * plain MouseEvent without `pointerType`. One pointer selects at a time, so one shared record is enough.
 */
const press = { at: 0, type: "mouse" };

function setCursor(pointer: boolean) {
  document.body.style.cursor = pointer ? "pointer" : "";
}

function onPress(e: ThreeEvent<PointerEvent>) {
  press.at = performance.now();
  press.type = e.pointerType;
}

/** A click or a short, still tap that did not start on a DOM control or plate (§F.4, §L.5). */
function isSelect(e: ThreeEvent<MouseEvent>): boolean {
  if (e.delta > FOCUS.tapTravelPx || isUiTarget(e.nativeEvent.target)) return false;
  return press.type === "mouse" || performance.now() - press.at <= FOCUS.tapMaxMs;
}

/**
 * An invisible, low-poly sphere that makes an object selectable (docs/BLUEPRINT.md §F.4). Points, lines and
 * decoration are never raycast; only these are. Presses that land on DOM controls or plates are ignored, so clicking
 * a button never also selects the planet behind it. Hover is for mice only; a tap must travel under 10 px and, for
 * touch and pen, last under 300 ms (§L.5), so a finger that rests before scrolling never selects anything.
 */
export function PickProxy({ target, radius }: { target: FocusTarget; radius: number }) {
  useEffect(
    () => () => {
      if (useFocusStore.getState().hoveredId === target.id) {
        setHovered(null);
        setCursor(false);
      }
    },
    [target.id],
  );

  const over = (e: ThreeEvent<PointerEvent>) => {
    if (e.pointerType !== "mouse" || isUiTarget(e.nativeEvent.target)) return;
    e.stopPropagation();
    setHovered(target.id);
    setCursor(true);
  };
  const out = () => {
    if (useFocusStore.getState().hoveredId === target.id) setHovered(null);
    setCursor(false);
  };
  const click = (e: ThreeEvent<MouseEvent>) => {
    if (!isSelect(e)) return;
    e.stopPropagation();
    requestFocus(target.id, "canvas");
  };

  return (
    <mesh
      position={tuple(target.position)}
      scale={radius}
      geometry={PICK_GEOMETRY}
      visible={false}
      onPointerOver={over}
      onPointerOut={out}
      onPointerDown={onPress}
      onClick={click}
    />
  );
}

export interface MarkerProxyProps {
  /** `markerId(…)`: the DOM element with the same `data-marker` lights up with the object. */
  id: string;
  position?: Vec3;
  /** Uniform scale, or per-axis scale for long shapes (strings). */
  scale: number | Vec3;
  geometry?: BufferGeometry;
  /** A click or tap. Default: highlight the marker until something else is chosen. */
  onSelect?: () => void;
  /** The mouse arriving over it (plucking a string). */
  onEnter?: () => void;
  ref?: Ref<Mesh>;
}

/**
 * An invisible pick shape for a decorative marker (lib/content/ids.ts `markerId`): hovering it with a mouse highlights
 * the marker and its DOM element; a click or a short, still tap selects it. Same press rules as `PickProxy`. The DOM
 * element is always the accessible equivalent.
 */
export function MarkerProxy({ id, position = [0, 0, 0], scale, geometry = PICK_GEOMETRY, onSelect, onEnter, ref }: MarkerProxyProps) {
  useEffect(
    () => () => {
      if (useMarkerStore.getState().active === id) {
        clearMarker(id);
        setCursor(false);
      }
    },
    [id],
  );

  const over = (e: ThreeEvent<PointerEvent>) => {
    if (e.pointerType !== "mouse" || isUiTarget(e.nativeEvent.target)) return;
    e.stopPropagation();
    setActiveMarker(id);
    setCursor(true);
    onEnter?.();
  };
  const out = () => {
    clearMarker(id);
    setCursor(false);
  };
  const click = (e: ThreeEvent<MouseEvent>) => {
    if (!isSelect(e)) return;
    e.stopPropagation();
    if (onSelect) onSelect();
    else setActiveMarker(id);
  };

  return (
    <mesh
      ref={ref}
      position={tuple(position)}
      scale={typeof scale === "number" ? scale : tuple(scale)}
      geometry={geometry}
      visible={false}
      onPointerOver={over}
      onPointerOut={out}
      onPointerDown={onPress}
      onClick={click}
    />
  );
}
