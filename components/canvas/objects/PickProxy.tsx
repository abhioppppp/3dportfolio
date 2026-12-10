"use client";

import { useEffect } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import { FOCUS } from "@/config/world";
import type { FocusTarget } from "@/lib/world/layout";
import { requestFocus, setHovered, useFocusStore } from "@/stores/focus";
import { PICK_GEOMETRY, isUiTarget, tuple } from "./common";

function setCursor(pointer: boolean) {
  document.body.style.cursor = pointer ? "pointer" : "";
}

/**
 * An invisible, low-poly sphere that makes an object selectable (docs/BLUEPRINT.md §F.4). Points, lines and
 * decoration are never raycast; only these are. Presses that land on DOM controls or plates are ignored, so clicking
 * a button never also selects the planet behind it. Hover is for mice only; a tap must travel under 10 px.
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
    if (e.delta > FOCUS.tapTravelPx || isUiTarget(e.nativeEvent.target)) return;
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
      onClick={click}
    />
  );
}
