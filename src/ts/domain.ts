import type { Genre, LoyaltyTier, Platform } from './types.js';

/** Constantes de dominio compartidas: no contienen datos de negocio ni mocks. */
export const CATEGORIES = ['Novedades', 'Acción', 'RPG', 'Aventura', 'Clásicos', 'Indie'] as const;

export const PLATFORMS: readonly Platform[] = ['Switch', 'PC', 'PS5', 'Xbox', 'SNES', 'Genesis', 'Arcade'];

export const GENRES: readonly Genre[] = ['Acción', 'RPG', 'Aventura', 'Clásicos', 'Indie'];

export const LOYALTY_TIERS: readonly LoyaltyTier[] = ['Bronze', 'Silver', 'Gold', 'Platinum'];

export const COVER_THEMES = [
  'space',
  'knight',
  'dungeon',
  'shooter',
  'adventure',
  'platform',
  'clock',
  'castle',
  'fighter',
  'speed',
  'crystal',
  'robot',
  'forest',
  'racing'
] as const;
