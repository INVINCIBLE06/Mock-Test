"use client";

import { useEffect } from "react";
import confetti from "canvas-confetti";

interface ConfettiProps {
  trigger: boolean;
}

// Fires once per mount when `trigger` is true (results pages render once per attempt view, so
// there's no need to re-fire on every re-render) — a short celebratory burst, not a full-screen
// takeover, so it doesn't get in the way of reading the actual results.
export default function Confetti({ trigger }: ConfettiProps) {
  useEffect(() => {
    if (!trigger) return;
    const colors = ["#2f5fd1", "#7c4fe0", "#0ca3a3", "#d2771f"];
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.3 }, colors, startVelocity: 35 });
    confetti({ particleCount: 60, spread: 100, origin: { y: 0.3, x: 0.2 }, colors, startVelocity: 30 });
    confetti({ particleCount: 60, spread: 100, origin: { y: 0.3, x: 0.8 }, colors, startVelocity: 30 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
