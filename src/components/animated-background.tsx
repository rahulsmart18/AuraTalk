"use client";

import { motion } from "framer-motion";

export function AnimatedBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <motion.div
        className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-primary/20 blur-3xl"
        animate={{ x: [0, 40, 0], y: [0, 30, 0], opacity: [0.8, 1, 0.85] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute -right-28 top-14 h-80 w-80 rounded-full bg-accent/20 blur-3xl"
        animate={{ x: [0, -30, 0], y: [0, 20, 0], opacity: [0.7, 1, 0.8] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute left-1/3 top-[55%] h-96 w-96 -translate-x-1/2 rounded-full bg-primary/10 blur-3xl"
        animate={{ x: [-20, 20, -20], y: [0, -25, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Decorative grid glow */}
      <div className="absolute inset-0 opacity-[0.25] [mask-image:radial-gradient(circle_at_50%_40%,black,transparent_60%)]">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(124,58,237,0.35)_1px,transparent_1px),linear-gradient(to_bottom,rgba(34,211,238,0.28)_1px,transparent_1px)] bg-[size:48px_48px]" />
      </div>

      {/* Tiny floating shards */}
      <motion.div
        className="absolute left-8 top-24 h-3 w-3 rounded-full bg-accent blur-[1px]"
        animate={{ y: [0, 18, 0], x: [0, 12, 0], opacity: [0.7, 1, 0.6] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute right-10 bottom-24 h-3 w-3 rounded-full bg-primary blur-[1px]"
        animate={{ y: [0, -16, 0], x: [0, -10, 0], opacity: [0.7, 1, 0.6] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

