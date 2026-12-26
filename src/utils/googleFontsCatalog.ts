export type FontCategory = 'Sans Serif' | 'Serif' | 'Display' | 'Handwriting' | 'Monospace';

export interface GoogleFontEntry {
  family: string;
  displayLabel?: string;
  category: FontCategory;
  weights: readonly number[];
  fallback: string;
}

const SANS = 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
const SERIF = 'Georgia, "Times New Roman", serif';
const DISPLAY = '"Plus Jakarta Sans", system-ui, sans-serif';
const SCRIPT = 'Georgia, cursive, serif';
const MONO = 'ui-monospace, SFMono-Regular, Menlo, monospace';

/**
 * Curated catalog of exactly 100 Google Font families.
 * The first 5 match the approved reference order:
 * Poppins, Montserrat, Roboto, Open Sans, Playfair Display.
 */
export const GOOGLE_FONTS_CATALOG: readonly GoogleFontEntry[] = [
  // Primary initial visible fonts (matches reference)
  {family: 'Poppins', category: 'Sans Serif', weights: [400, 500, 600, 700, 800], fallback: SANS},
  {family: 'Montserrat', category: 'Sans Serif', weights: [400, 500, 600, 700, 800], fallback: SANS},
  {family: 'Roboto', category: 'Sans Serif', weights: [400, 500, 700], fallback: SANS},
  {family: 'Open Sans', category: 'Sans Serif', weights: [400, 600, 700], fallback: SANS},
  {family: 'Playfair Display', displayLabel: 'Playfair', category: 'Serif', weights: [400, 600, 700], fallback: SERIF},

  // Sans Serif (25 more -> 29 total)
  {family: 'Plus Jakarta Sans', category: 'Sans Serif', weights: [400, 500, 600, 700, 800], fallback: SANS},
  {family: 'Lato', category: 'Sans Serif', weights: [400, 700], fallback: SANS},
  {family: 'Inter', category: 'Sans Serif', weights: [400, 500, 600, 700, 800], fallback: SANS},
  {family: 'Nunito', category: 'Sans Serif', weights: [400, 600, 700, 800], fallback: SANS},
  {family: 'Raleway', category: 'Sans Serif', weights: [400, 600, 700], fallback: SANS},
  {family: 'Work Sans', category: 'Sans Serif', weights: [400, 600, 700], fallback: SANS},
  {family: 'DM Sans', category: 'Sans Serif', weights: [400, 500, 700], fallback: SANS},
  {family: 'Quicksand', category: 'Sans Serif', weights: [400, 600, 700], fallback: SANS},
  {family: 'Source Sans 3', category: 'Sans Serif', weights: [400, 600, 700], fallback: SANS},
  {family: 'Mulish', category: 'Sans Serif', weights: [400, 600, 700], fallback: SANS},
  {family: 'Rubik', category: 'Sans Serif', weights: [400, 500, 700], fallback: SANS},
  {family: 'Ubuntu', category: 'Sans Serif', weights: [400, 500, 700], fallback: SANS},
  {family: 'Josefin Sans', category: 'Sans Serif', weights: [400, 600, 700], fallback: SANS},
  {family: 'Karla', category: 'Sans Serif', weights: [400, 600, 700], fallback: SANS},
  {family: 'Manrope', category: 'Sans Serif', weights: [400, 600, 700, 800], fallback: SANS},
  {family: 'Outfit', category: 'Sans Serif', weights: [400, 600, 700], fallback: SANS},
  {family: 'Sora', category: 'Sans Serif', weights: [400, 600, 700], fallback: SANS},
  {family: 'Barlow', category: 'Sans Serif', weights: [400, 600, 700], fallback: SANS},
  {family: 'Barlow Condensed', category: 'Sans Serif', weights: [400, 600, 700], fallback: SANS},
  {family: 'Fira Sans', category: 'Sans Serif', weights: [400, 600, 700], fallback: SANS},
  {family: 'Noto Sans', category: 'Sans Serif', weights: [400, 600, 700], fallback: SANS},
  {family: 'Cabin', category: 'Sans Serif', weights: [400, 600, 700], fallback: SANS},
  {family: 'Dosis', category: 'Sans Serif', weights: [400, 600, 700], fallback: SANS},
  {family: 'Comfortaa', category: 'Sans Serif', weights: [400, 600, 700], fallback: SANS},
  {family: 'Figtree', category: 'Sans Serif', weights: [400, 600, 700], fallback: SANS},

  // Serif (20 more -> 21 total)
  {family: 'Merriweather', category: 'Serif', weights: [400, 700], fallback: SERIF},
  {family: 'Lora', category: 'Serif', weights: [400, 600, 700], fallback: SERIF},
  {family: 'PT Serif', category: 'Serif', weights: [400, 700], fallback: SERIF},
  {family: 'Libre Baskerville', category: 'Serif', weights: [400, 700], fallback: SERIF},
  {family: 'Cormorant Garamond', category: 'Serif', weights: [400, 600, 700], fallback: SERIF},
  {family: 'EB Garamond', category: 'Serif', weights: [400, 600, 700], fallback: SERIF},
  {family: 'Crimson Pro', category: 'Serif', weights: [400, 600, 700], fallback: SERIF},
  {family: 'Cinzel', category: 'Serif', weights: [400, 600, 700], fallback: SERIF},
  {family: 'Bodoni Moda', category: 'Serif', weights: [400, 600, 700], fallback: SERIF},
  {family: 'Fraunces', category: 'Serif', weights: [400, 600, 700], fallback: SERIF},
  {family: 'DM Serif Display', category: 'Serif', weights: [400], fallback: SERIF},
  {family: 'Prata', category: 'Serif', weights: [400], fallback: SERIF},
  {family: 'Abril Fatface', category: 'Serif', weights: [400], fallback: SERIF},
  {family: 'Bitter', category: 'Serif', weights: [400, 600, 700], fallback: SERIF},
  {family: 'Spectral', category: 'Serif', weights: [400, 600, 700], fallback: SERIF},
  {family: 'Arvo', category: 'Serif', weights: [400, 700], fallback: SERIF},
  {family: 'Roboto Slab', category: 'Serif', weights: [400, 600, 700], fallback: SERIF},
  {family: 'Noto Serif', category: 'Serif', weights: [400, 700], fallback: SERIF},
  {family: 'Alegreya', category: 'Serif', weights: [400, 700], fallback: SERIF},
  {family: 'Vollkorn', category: 'Serif', weights: [400, 600, 700], fallback: SERIF},

  // Display (20 total)
  {family: 'Oswald', category: 'Display', weights: [400, 600, 700], fallback: DISPLAY},
  {family: 'Bebas Neue', category: 'Display', weights: [400], fallback: DISPLAY},
  {family: 'Anton', category: 'Display', weights: [400], fallback: DISPLAY},
  {family: 'Archivo Black', category: 'Display', weights: [400], fallback: DISPLAY},
  {family: 'Righteous', category: 'Display', weights: [400], fallback: DISPLAY},
  {family: 'Fredoka', category: 'Display', weights: [400, 600, 700], fallback: DISPLAY},
  {family: 'Lobster', category: 'Display', weights: [400], fallback: DISPLAY},
  {family: 'Lobster Two', category: 'Display', weights: [400, 700], fallback: DISPLAY},
  {family: 'Bungee', category: 'Display', weights: [400], fallback: DISPLAY},
  {family: 'Permanent Marker', category: 'Display', weights: [400], fallback: DISPLAY},
  {family: 'Syne', category: 'Display', weights: [400, 600, 700, 800], fallback: DISPLAY},
  {family: 'Unbounded', category: 'Display', weights: [400, 600, 700], fallback: DISPLAY},
  {family: 'Lilita One', category: 'Display', weights: [400], fallback: DISPLAY},
  {family: 'Titan One', category: 'Display', weights: [400], fallback: DISPLAY},
  {family: 'Baloo 2', category: 'Display', weights: [400, 600, 700, 800], fallback: DISPLAY},
  {family: 'Chewy', category: 'Display', weights: [400], fallback: DISPLAY},
  {family: 'Alfa Slab One', category: 'Display', weights: [400], fallback: DISPLAY},
  {family: 'Staatliches', category: 'Display', weights: [400], fallback: DISPLAY},
  {family: 'Teko', category: 'Display', weights: [400, 600, 700], fallback: DISPLAY},
  {family: 'Yeseva One', category: 'Display', weights: [400], fallback: DISPLAY},

  // Handwriting & Script (20 total)
  {family: 'Pacifico', category: 'Handwriting', weights: [400], fallback: SCRIPT},
  {family: 'Dancing Script', category: 'Handwriting', weights: [400, 600, 700], fallback: SCRIPT},
  {family: 'Great Vibes', category: 'Handwriting', weights: [400], fallback: SCRIPT},
  {family: 'Sacramento', category: 'Handwriting', weights: [400], fallback: SCRIPT},
  {family: 'Satisfy', category: 'Handwriting', weights: [400], fallback: SCRIPT},
  {family: 'Allura', category: 'Handwriting', weights: [400], fallback: SCRIPT},
  {family: 'Caveat', category: 'Handwriting', weights: [400, 600, 700], fallback: SCRIPT},
  {family: 'Indie Flower', category: 'Handwriting', weights: [400], fallback: SCRIPT},
  {family: 'Shadows Into Light', category: 'Handwriting', weights: [400], fallback: SCRIPT},
  {family: 'Kalam', category: 'Handwriting', weights: [400, 700], fallback: SCRIPT},
  {family: 'Amatic SC', category: 'Handwriting', weights: [400, 700], fallback: SCRIPT},
  {family: 'Patrick Hand', category: 'Handwriting', weights: [400], fallback: SCRIPT},
  {family: 'Handlee', category: 'Handwriting', weights: [400], fallback: SCRIPT},
  {family: 'Yellowtail', category: 'Handwriting', weights: [400], fallback: SCRIPT},
  {family: 'Alex Brush', category: 'Handwriting', weights: [400], fallback: SCRIPT},
  {family: 'Parisienne', category: 'Handwriting', weights: [400], fallback: SCRIPT},
  {family: 'Pinyon Script', category: 'Handwriting', weights: [400], fallback: SCRIPT},
  {family: 'Cookie', category: 'Handwriting', weights: [400], fallback: SCRIPT},
  {family: 'Courgette', category: 'Handwriting', weights: [400], fallback: SCRIPT},
  {family: 'Kaushan Script', category: 'Handwriting', weights: [400], fallback: SCRIPT},

  // Monospace (10 total)
  {family: 'JetBrains Mono', category: 'Monospace', weights: [400, 600, 700], fallback: MONO},
  {family: 'Fira Code', category: 'Monospace', weights: [400, 600, 700], fallback: MONO},
  {family: 'Source Code Pro', category: 'Monospace', weights: [400, 600, 700], fallback: MONO},
  {family: 'Roboto Mono', category: 'Monospace', weights: [400, 600, 700], fallback: MONO},
  {family: 'Space Mono', category: 'Monospace', weights: [400, 700], fallback: MONO},
  {family: 'IBM Plex Mono', category: 'Monospace', weights: [400, 600, 700], fallback: MONO},
  {family: 'Inconsolata', category: 'Monospace', weights: [400, 600, 700], fallback: MONO},
  {family: 'DM Mono', category: 'Monospace', weights: [400, 500], fallback: MONO},
  {family: 'Courier Prime', category: 'Monospace', weights: [400, 700], fallback: MONO},
  {family: 'Overpass Mono', category: 'Monospace', weights: [400, 600, 700], fallback: MONO},
] as const;

export const FONT_CATEGORIES: readonly ('All' | FontCategory)[] = [
  'All',
  'Sans Serif',
  'Serif',
  'Display',
  'Handwriting',
  'Monospace',
];

const USED_FONTS_STORAGE_KEY = 'ic_editor_used_fonts_v1';
const loadedFamilies = new Set<string>();

export function findGoogleFontEntry(family: string): GoogleFontEntry | undefined {
  return GOOGLE_FONTS_CATALOG.find(
    (entry) => entry.family.toLowerCase() === family.toLowerCase(),
  );
}

export function getFontCssStack(family: string): string {
  const entry = findGoogleFontEntry(family);
  const fallback = entry?.fallback ?? SANS;
  const quoted = family.includes(' ') ? `"${family}"` : family;
  return `${quoted}, ${fallback}`;
}

export function filterGoogleFonts(
  query: string,
  category: 'All' | FontCategory = 'All',
): GoogleFontEntry[] {
  const normalized = query.trim().toLowerCase();
  return GOOGLE_FONTS_CATALOG.filter((entry) => {
    const matchesCat = category === 'All' || entry.category === category;
    if (!matchesCat) return false;
    if (!normalized) return true;
    return (
      entry.family.toLowerCase().includes(normalized) ||
      (entry.displayLabel?.toLowerCase().includes(normalized) ?? false) ||
      entry.category.toLowerCase().includes(normalized)
    );
  });
}

function recordUsedFont(family: string): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const raw = window.localStorage.getItem(USED_FONTS_STORAGE_KEY);
    const list: string[] = raw ? (JSON.parse(raw) as string[]) : [];
    const next = [family, ...list.filter((item) => item !== family)].slice(0, 24);
    window.localStorage.setItem(USED_FONTS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore localStorage quota issues
  }
}

export function getCachedUsedFonts(): string[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(USED_FONTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((item): item is string => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

export function buildGoogleFontUrl(family: string): string {
  const entry = findGoogleFontEntry(family);
  const weights = entry?.weights ?? [400, 700];
  const encodedFamily = encodeURIComponent(family).replace(/%20/g, '+');
  const weightsParam = weights.join(';');
  return `https://fonts.googleapis.com/css2?family=${encodedFamily}:wght@${weightsParam}&display=swap`;
}

/**
 * Loads a Google Font stylesheet on demand into document.head.
 * Safe in SSR/Node tests (no-op when document is unavailable).
 */
export function loadGoogleFont(family: string): Promise<void> {
  if (typeof document === 'undefined') return Promise.resolve();
  if (loadedFamilies.has(family)) return Promise.resolve();

  const existingLink = document.querySelector<HTMLLinkElement>(
    `link[data-ic-font="${CSS.escape(family)}"]`,
  );
  if (existingLink) {
    loadedFamilies.add(family);
    return Promise.resolve();
  }

  return new Promise((resolve) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = buildGoogleFontUrl(family);
    link.dataset.icFont = family;
    link.crossOrigin = 'anonymous';
    link.onload = () => {
      loadedFamilies.add(family);
      recordUsedFont(family);
      resolve();
    };
    link.onerror = () => {
      // Fail gracefully with fallback font stack
      resolve();
    };
    document.head.appendChild(link);
  });
}

export function preloadFontsBatch(families: readonly string[]): void {
  for (const family of families) {
    void loadGoogleFont(family);
  }
}
