import { describe, expect, it } from "vitest";
import { RenderGate } from "@/components/canvas/engine/renderGate";

describe("RenderGate (§D.2, §L.7)", () => {
  it("sleeps until something happens", () => {
    const gate = new RenderGate(1000);
    expect(gate.shouldRender(0, true)).toBe(false);
    expect(gate.isAwake()).toBe(false);
  });

  it("draws while the camera moves, even with no input", () => {
    const gate = new RenderGate(1000);
    expect(gate.shouldRender(0, false)).toBe(true);
    expect(gate.isAwake()).toBe(true);
  });

  it("stays awake for idleSleepMs after input, then sleeps", () => {
    const gate = new RenderGate(1000);
    gate.wake(100);
    expect(gate.shouldRender(100, true)).toBe(true);
    expect(gate.shouldRender(1099, true)).toBe(true);
    expect(gate.shouldRender(1100, true)).toBe(false);
    expect(gate.isAwake()).toBe(false);
  });

  it("draws requested frames once each without counting as awake", () => {
    const gate = new RenderGate(0);
    gate.requestFrame(2);
    expect(gate.shouldRender(0, true)).toBe(true);
    expect(gate.isAwake()).toBe(false);
    expect(gate.shouldRender(16, true)).toBe(true);
    expect(gate.shouldRender(32, true)).toBe(false);
  });

  it("with no idle window (reduced motion) still draws one frame per wake", () => {
    const gate = new RenderGate(0);
    gate.wake(0);
    expect(gate.shouldRender(0, true)).toBe(true);
    expect(gate.shouldRender(16, true)).toBe(false);
  });

  it("blocks override everything until unblocked", () => {
    const gate = new RenderGate(1000);
    gate.wake(0);
    gate.block("context-lost");
    expect(gate.shouldRender(10, false)).toBe(false);
    expect(gate.isBlocked()).toBe(true);
    gate.unblock("context-lost");
    expect(gate.shouldRender(20, false)).toBe(true);
  });

  it("notifies subscribers on awake/asleep transitions only", () => {
    const gate = new RenderGate(100);
    let calls = 0;
    const off = gate.subscribe(() => calls++);
    gate.wake(0);
    gate.shouldRender(0, true);
    gate.shouldRender(50, true);
    expect(calls).toBe(1);
    gate.shouldRender(200, true);
    expect(calls).toBe(2);
    off();
    gate.wake(300);
    gate.shouldRender(300, true);
    expect(calls).toBe(2);
  });

  it("reset clears blocks and activity", () => {
    const gate = new RenderGate(1000);
    gate.block("static");
    gate.wake(0);
    gate.reset();
    expect(gate.isBlocked()).toBe(false);
    expect(gate.shouldRender(10, true)).toBe(false);
  });
});
