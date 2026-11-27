/**
 * Tiny seeded PRNG (mulberry32).
 * Same seed → same sequence every time, so fake energy history
 * looks identical on every page load / interview demo.
 */
export function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;

  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
