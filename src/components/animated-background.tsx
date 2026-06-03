"use client";

import { motion, useReducedMotion } from "framer-motion";

export function AnimatedBackground() {
  const reduce = useReducedMotion();

  const float = (path: { x: number[]; y: number[] }, duration: number) =>
    reduce
      ? {}
      : {
          animate: { x: path.x, y: path.y, opacity: [0.7, 1, 0.75] },
          transition: { duration, repeat: Infinity, ease: "easeInOut" as const },
        };

  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <motion.div
        className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-primary/25 blur-3xl"
        {...float({ x: [0, 40, 0], y: [0, 30, 0] }, 12)}
      />
      <motion.div
        className="absolute -right-28 top-10 h-80 w-80 rounded-full bg-accent/28 blur-3xl"
        {...float({ x: [0, -30, 0], y: [0, 24, 0] }, 14)}
      />
      <motion.div
        className="absolute bottom-0 left-1/4 h-64 w-64 rounded-full bg-success/10 blur-3xl"
        {...float({ x: [0, 20, 0], y: [0, -16, 0] }, 18)}
      />
      <motion.div
        className="absolute left-1/3 top-[55%] h-96 w-96 -translate-x-1/2 rounded-full bg-primary/10 blur-3xl"
        {...float({ x: [-20, 20, -20], y: [0, -24, 0] }, 16)}
      />

      <div
        className="absolute inset-0 opacity-[0.18] [mask-image:radial-gradient(circle_at_50%_35%,black,transparent_62%)]"
        style={{
          backgroundImage:
            "linear-gradient(to right, color-mix(in oklab, var(--primary) 35%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklab, var(--accent) 28%, transparent) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />
    </div>
  );
}
