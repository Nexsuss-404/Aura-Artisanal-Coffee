import React from 'react';

// Travertine-matched SVG fallback for resilient image rendering
export const COFFEE_FALLBACK_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 450' width='100%25' height='100%25'%3E%3Crect width='100%25' height='100%25' fill='%23EFECE5'/%3E%3Cpath d='M250 205c0 38 28 66 66 66s66-28 66-66h-132zm132 10h18c14 0 24-10 24-24s-10-24-24-24h-18v48z' fill='none' stroke='%238C6D46' stroke-width='4' stroke-linecap='round' stroke-linejoin='round'/%3E%3Ctext x='50%25' y='325' text-anchor='middle' font-family='Georgia, serif' font-size='18' fill='%231C1917' opacity='0.55'%3EAura Roastery%3C/text%3E%3C/svg%3E";

export const handleImageError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
  const target = e.currentTarget;
  if (target.src !== COFFEE_FALLBACK_IMAGE) {
    target.src = COFFEE_FALLBACK_IMAGE;
  }
};
