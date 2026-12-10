"use client";

import dynamic from "next/dynamic";
import { features } from "@/config/features";

/**
 * The sound toggle needs JavaScript to do anything, so it loads as its own chunk after hydration and adds nothing to
 * the route's initial JS. It appears beside Settings without moving it. The engine itself loads only on opt-in.
 */
const SoundToggle = dynamic(() => import("./SoundToggle").then((m) => m.SoundToggle), { ssr: false });

export function SoundIsland() {
  return features.audio ? <SoundToggle /> : null;
}
