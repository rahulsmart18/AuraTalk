/**
 * AuraTalk responsive device tiers (mobile-first).
 * Use semantic Tailwind prefixes: tab, laptop, desktop, wide.
 */
export const DEVICE_BREAKPOINTS = {
  mobile: { minPx: 0, maxPx: 767 },
  tablet: { minPx: 768, maxPx: 1023 },
  laptop: { minPx: 1024, maxPx: 1279 },
  desktop: { minPx: 1280, maxPx: 1535 },
  wide: { minPx: 1536 },
} as const;

/** Tailwind class prefix per tier */
export const DEVICE_PREFIX = {
  mobile: "",
  tablet: "tab",
  laptop: "laptop",
  desktop: "desktop",
  wide: "wide",
} as const;

export type DeviceTier = keyof typeof DEVICE_BREAKPOINTS;
