"use client";

import { useEffect } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import { FOCUS } from "@/config/world";
import type { FocusTarget } from "@/lib/world/layout";
import { requestFocus, setHovered, useFocusStore } from "@/stores/focus";
import { PICK_GEOMETRY, isUiTarget, tuple } from "./common";

/**
 * The current press: when it began and with what. Read from pointerdown, because some browsers deliver `click` as a
 * plain MouseEvent without `pointerType`. One pointer selects at a time, so one shared record is enough.
 */
const press = { at: 0, type: "mouse" };

function setCursor(pointer: boolean) {
  document.body.style.cursor = pointer ? "pointer" : "";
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
  const down = (e: ThreeEvent<PointerEvent>) => {
    press.at = performance.now();
    press.type = e.pointerType;
  };
  const click = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > FOCUS.tapTravelPx || isUiTarget(e.nativeEvent.target)) return;
    if (press.type !== "mouse" && performance.now() - press.at > FOCUS.tapMaxMs) return;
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
      onPointerDown={down}
      onClick={click}
    />
  );
}
