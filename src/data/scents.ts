/*
  Scent stories for the fragrance case studies.

  These are the studio's own reading of each design: the notes, colour and
  mood the bottle suggests, written as a brief to a perfumer would be. They
  are not published formulas, so the section on the page is titled
  "The scent, as we imagined it". Edit freely.

  · color  – the scent's colour. Tints the cursor line on the page and the
             glow behind the notes.
  · root   – the key the soft soundtrack plays in (Hz of the low note).
  · minor  – darker, minor-key harmony for night/oud/smoke scents.
*/

export interface Scent {
  color: string;
  mood: string;
  top: string[];
  heart: string[];
  base: string[];
  root: number;
  minor?: boolean;
}

// Pitches, so the soundtrack keys read clearly.
const A = 55, B = 61.74, C = 65.41, D = 73.42, E = 82.41, F = 87.31, G = 98;

export const scents: Record<string, Scent> = {
  lumora: { color: '#C9A25A', mood: 'Dark glass, warm gold. Two moods, one family.', top: ['Black pepper', 'Bergamot'], heart: ['Iris', 'Saffron'], base: ['Amber', 'Smoked woods'], root: D, minor: true },
  'mclaren-w1': { color: '#FF8A1F', mood: 'Heat off the track. Carbon, then a flash of papaya.', top: ['Blood orange', 'Ginger'], heart: ['Hot metal accord', 'Cardamom'], base: ['Leather', 'Carbon musk'], root: E },
  'mayfair-amber': { color: '#B8742A', mood: 'A London evening wrapped in old gold.', top: ['Saffron', 'Pink pepper'], heart: ['Rose absolute', 'Labdanum'], base: ['Agarwood', 'Amber', 'Onyx musk'], root: C, minor: true },
  solaris: { color: '#F2C14E', mood: 'Gold leaf caught in morning light.', top: ['Neroli', 'Mandarin'], heart: ['Orange blossom', 'Jasmine'], base: ['Golden amber', 'Pearl musk'], root: G },
  'lumiere-de-paris': { color: '#E7D3A4', mood: 'The Seine at dusk, lamps coming on.', top: ['Pear', 'Bergamot'], heart: ['Iris', 'Peony'], base: ['Cashmere woods', 'Vanilla'], root: F },
  'dawn-kiss': { color: '#C2408C', mood: 'The first light on a violet sky.', top: ['Raspberry', 'Pink grapefruit'], heart: ['Violet', 'Rose'], base: ['White musk', 'Sandalwood'], root: A },
  'veiled-muse': { color: '#D4A64A', mood: 'A secret kept behind a veil of gold.', top: ['Champagne accord', 'Plum'], heart: ['Tuberose', 'Myrrh'], base: ['Vetiver', 'Benzoin'], root: B, minor: true },
  lumera: { color: '#E8A3A8', mood: 'Soft rose, warm skin, a bronze glow.', top: ['Lychee', 'Pink pepper'], heart: ['Damask rose', 'Magnolia'], base: ['Suede', 'Ambrette'], root: F },
  sculptura: { color: '#D9A35F', mood: 'Marble warmed by the sun.', top: ['Fig leaf', 'Cardamom'], heart: ['Orris', 'Immortelle'], base: ['Tonka', 'Ambergris'], root: E, minor: true },
  'nuit-de-paris': { color: '#A3233A', mood: 'Midnight, red velvet and silver.', top: ['Blackcurrant', 'Rum'], heart: ['Red rose', 'Patchouli'], base: ['Vanilla', 'Black leather'], root: A, minor: true },
  arche: { color: '#EDE6D6', mood: 'Quiet stone, clean light, nothing extra.', top: ['Aldehydes', 'Lemon'], heart: ['Iris', 'Mineral accord'], base: ['White cedar', 'Clean musk'], root: G },
  layali: { color: '#7A1A2C', mood: 'A desert night under a crescent moon.', top: ['Saffron', 'Pomegranate'], heart: ['Taif rose', 'Incense'], base: ['Oud', 'Amber'], root: D, minor: true },
  'layali-ii': { color: '#C9708A', mood: 'Rose glass, plum velvet, a softer night.', top: ['Plum', 'Pink pepper'], heart: ['Rose', 'Violet'], base: ['Musk', 'Soft oud'], root: F, minor: true },
  'sirr-al-noor': { color: '#D9A440', mood: 'A secret of light, filtered through filigree.', top: ['Saffron', 'Mandarin'], heart: ['Jasmine sambac', 'Honey'], base: ['Amber', 'Sandalwood'], root: C },
  'noor-al-oud': { color: '#5A3A22', mood: 'Black lacquer and slow smoke.', top: ['Cardamom', 'Bergamot'], heart: ['Rose', 'Frankincense'], base: ['Oud', 'Leather', 'Smoked woods'], root: A, minor: true },
  salsabil: { color: '#1FA6A0', mood: 'A spring in the desert, gold turning to water.', top: ['Lime', 'Mint'], heart: ['Water lily', 'Neroli'], base: ['Ambergris', 'Driftwood'], root: G },
  ufuq: { color: '#22305E', mood: 'The horizon after sunset, a line of gold.', top: ['Grapefruit', 'Elemi'], heart: ['Lavender', 'Orris'], base: ['Vetiver', 'Amber', 'Musk'], root: E, minor: true },
  athar: { color: '#C27B2C', mood: 'A falcon over warm amber dunes.', top: ['Saffron', 'Cinnamon'], heart: ['Rose', 'Cistus'], base: ['Oud', 'Amber'], root: D, minor: true },
  'nags-head': { color: '#B5653A', mood: 'Saddle leather and an open field.', top: ['Bergamot', 'Hay'], heart: ['Tobacco leaf', 'Iris'], base: ['Leather', 'Chestnut wood'], root: C },
  stag: { color: '#6B5A2E', mood: 'A forest at first frost.', top: ['Juniper', 'Pine'], heart: ['Moss', 'Birch'], base: ['Cedar', 'Smoke', 'Musk'], root: B, minor: true },
  'dawn-concept': { color: '#E0338F', mood: 'Dawn Kiss, made for the open road.', top: ['Raspberry', 'Yuzu'], heart: ['Violet', 'Rose'], base: ['Carbon musk', 'Sandalwood'], root: A },
};

export const getScent = (slug: string): Scent | undefined => scents[slug];
