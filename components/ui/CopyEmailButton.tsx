"use client";

import { useState } from "react";
import { announce } from "@/lib/a11y/announce";

const CONFIRM_MS = 2500;

/** Copies the address and says so, visibly and to screen readers. If the clipboard is blocked, says that instead. */
export function CopyEmailButton({
  email,
  label,
  className,
  relay,
}: {
  email: string;
  label: string;
  className?: string;
  /** Contact relay dish to pulse (decorative). */
  relay?: string;
}) {
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setState("copied");
      announce("Email address copied");
    } catch {
      setState("failed");
      announce("Could not copy. Select the address and copy it instead.");
    }
    window.setTimeout(() => setState("idle"), CONFIRM_MS);
  };

  return (
    <button type="button" onClick={copy} className={className} data-relay={relay}>
      {state === "copied" ? "Copied" : state === "failed" ? "Copy blocked: select the address" : label}
    </button>
  );
}
