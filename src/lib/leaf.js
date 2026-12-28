/** Right half of a maple leaf, tip to stem. y points up, tip at 1. */
const HALF = [
  [0, 1], [0.166, 0.674], [0.212, 0.66], [0.375, 0.755], [0.273, 0.229], [0.329, 0.2], [0.54, 0.428], [0.593, 0.304],
  [0.629, 0.285], [0.9, 0.343], [0.807, 0.057], [0.824, 0.017], [0.93, -0.033], [0.46, -0.414], [0.45, -0.45],
  [0.508, -0.61], [0.078, -0.535], [0.023, -0.583], [0.045, -1.015],
];

export const LEAF_POINTS = [...HALF, ...HALF.slice(1).reverse().map(([x, y]) => [-x, y])];

/** For viewBox="-1 -1.05 2 2.1" */
export const LEAF_PATH = `M${LEAF_POINTS.map(([x, y]) => `${x} ${-y}`).join('L')}Z`;
