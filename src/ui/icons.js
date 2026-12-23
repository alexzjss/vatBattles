// Flat one-colour marks for skills and equipment. 48 x 48, drawn with currentColor.
const P = {
  hound: '<path d="M5 30 13 15l3-9 6 7 12 4 9 9-3 5-10 1-3 5-9 1-4 6H9l3-8z"/><path d="m27 21 5 1-3 3z" fill="var(--ink)"/>',
  seed: '<path d="M23 25h2l2 19h-4z"/><g stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M24 24V6M24 24 12 10M24 24 36 10M24 24 6 20M24 24l18-4M24 24 11 31M24 24l13 7"/></g><circle cx="24" cy="5" r="3"/><circle cx="11" cy="9" r="3"/><circle cx="37" cy="9" r="3"/><circle cx="5" cy="20" r="3"/><circle cx="43" cy="20" r="3"/><circle cx="24" cy="24" r="4.5"/>',
  blade: '<path d="M6 41C30 38 42 26 43 5c-6 14-16 22-31 25 5 0 9-1 13-3-5 6-11 10-19 14z"/><path d="M4 26c9-1 16-5 20-13-6 5-12 8-20 9z" opacity=".7"/>',
  orb: '<circle cx="24" cy="24" r="8"/><g fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M24 5a19 19 0 0 1 18 13M43 27a19 19 0 0 1-13 15M22 43A19 19 0 0 1 6 31M5 21A19 19 0 0 1 17 6"/><path d="M36 17a14 14 0 0 1 0 14M12 31a14 14 0 0 1 0-14" stroke-width="2.4"/></g>',
  sword: '<path d="M43 4 40 17 20 36l-8-8L31 8z"/><path d="m7 25 16 16-3 3-6-5-7 6-4-4 6-7-5-6z"/>',
  rifle: '<path d="M46 12 24 24l-2 6-5 1-3 5-9 6-3-6 9-9 6-8L45 9z"/><path d="m22 13 13-6 2 3-13 7z"/>',
  none: '<path d="M14 23h20v2H14z" opacity=".6"/>',
};
export const icon = k => `<svg viewBox="0 0 48 48" fill="currentColor" aria-hidden="true">${P[k] || P.none}</svg>`;
