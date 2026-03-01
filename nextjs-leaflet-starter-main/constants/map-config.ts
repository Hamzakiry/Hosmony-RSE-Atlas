/**
 * Default map configuration constants
 */

import type { MapConfig } from '@/types/map';

/**
 * Default map configuration
 * Center: Indonesia coordinates
 */
export const DEFAULT_MAP_CONFIG = {
  defaultCenter: [31.7917, -7.0926], // Maroc
  defaultZoom: 6,
  minZoom: 4,
  maxZoom: 18,
};


/**
 * Map animation duration in milliseconds
 */
export const MAP_ANIMATION_DURATION = 500;

/**
 * Default map container height
 */
export const DEFAULT_MAP_HEIGHT = '100vh';
