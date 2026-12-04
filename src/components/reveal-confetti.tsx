"use client";

import { useEffect } from "react";
import confetti from "canvas-confetti";

/** Fires a festive confetti burst once when the reveal page mounts. */
export function RevealConfetti() {
  useEffect(() => {
    const colors = ["#2F6B46", "#B8863B", "#F6F5F2"];
    confetti({ particleCount: 70, spread: 70, origin: { x: 0.3, y: 0.3 }, colors });
    confetti({ particleCount: 70, spread: 70, origin: { x: 0.7, y: 0.3 }, colors });
  }, []);

  return null;
}
