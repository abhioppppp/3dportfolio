import { describe, expect, it } from "vitest";
import { guessTier, stepDown, type DeviceSignals } from "@/lib/quality/tier";

const desktop: DeviceSignals = {
  webgl2: true,
  majorPerformanceCaveat: false,
  coarsePointer: false,
  shortSide: 900,
  hardwareConcurrency: 12,
  deviceMemory: 16,
  saveData: false,
  effectiveType: "4g",
  gpuRenderer: "ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)",
};

describe("guessTier", () => {
  it("gives a desktop with a dedicated GPU the high tier", () => {
    expect(guessTier(desktop)).toMatchObject({ tier: "high", deferEngine: false });
  });

  it("goes static without WebGL2 or with software rendering", () => {
    expect(guessTier({ ...desktop, webgl2: false }).tier).toBe("static");
    expect(guessTier({ ...desktop, majorPerformanceCaveat: true }).tier).toBe("static");
    expect(guessTier({ ...desktop, gpuRenderer: "Google SwiftShader" }).tier).toBe("static");
    expect(guessTier({ ...desktop, gpuRenderer: "llvmpipe (LLVM 15.0.7, 256 bits)" }).tier).toBe("static");
  });

  it("puts phones on low and tablets on medium", () => {
    expect(guessTier({ ...desktop, coarsePointer: true, shortSide: 412 }).tier).toBe("low");
    expect(guessTier({ ...desktop, coarsePointer: true, shortSide: 820 }).tier).toBe("medium");
  });

  it("puts integrated GPUs and modest machines on medium", () => {
    expect(guessTier({ ...desktop, gpuRenderer: "ANGLE (Intel, Intel(R) UHD Graphics 620 Direct3D11)" }).tier).toBe(
      "medium",
    );
    expect(guessTier({ ...desktop, hardwareConcurrency: 4 }).tier).toBe("medium");
    expect(guessTier({ ...desktop, deviceMemory: 4 }).tier).toBe("medium");
  });

  it("does not penalise browsers that hide optional signals", () => {
    expect(
      guessTier({ ...desktop, deviceMemory: undefined, effectiveType: undefined, gpuRenderer: undefined }).tier,
    ).toBe("high");
  });

  it("defers the engine download under Save-Data or 2G, and drops to low", () => {
    expect(guessTier({ ...desktop, saveData: true })).toMatchObject({ tier: "low", deferEngine: true });
    expect(guessTier({ ...desktop, effectiveType: "slow-2g" })).toMatchObject({ tier: "low", deferEngine: true });
    expect(guessTier({ ...desktop, effectiveType: "3g" }).deferEngine).toBe(false);
  });
});

describe("stepDown", () => {
  it("walks high → medium → low → static and stays there", () => {
    expect(stepDown("high")).toBe("medium");
    expect(stepDown("medium")).toBe("low");
    expect(stepDown("low")).toBe("static");
    expect(stepDown("static")).toBe("static");
  });
});
