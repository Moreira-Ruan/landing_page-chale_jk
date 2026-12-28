/**
 * Configuração centralizada de Motion Design do Chalé JK Pirenópolis.
 * Curva principal: cubic-bezier(0.22, 1, 0.36, 1) — desaceleração editorial suave.
 */
export const MOTION_EASE_CSS = 'cubic-bezier(0.22, 1, 0.36, 1)';
export const MOTION_EASE_TUPLE: [number, number, number, number] = [
  0.22, 1, 0.36, 1,
];

export const MOTION_TIMING = {
  microMs: 240,
  componentMs: 400,
  revealMs: 700,
  mosaicMs: 880,
  mosaicStaggerMs: 80,
  heroBgDesktopMs: 6000,
  heroBgMobileMs: 6000,
} as const;

export const MOTION_VIEWPORT = {
  threshold: 0.15,
  rootMargin: '0px 0px -24px 0px',
} as const;

let hasPlayedInitialHeroSequence = false;

export function shouldPlayInitialHeroSequence(): boolean {
  return !hasPlayedInitialHeroSequence;
}

export function markInitialHeroSequencePlayed(): void {
  hasPlayedInitialHeroSequence = true;
}
