// Finger order: index, middle, ring, pinky. Thumb position is free.
export const poses = {
  Palm: "1111",
  Fist: "0000",
  Tiger: "1100",
  Point: "1000",
  Horns: "1001",
  Trident: "1110",
};
export const seals = {
  ...Object.fromEntries(Object.keys(poses).map((p) => [p, [p]])),
  Mirror: ["Tiger", "Tiger"],
  Dragon: ["Fist", "Palm"],
  Gate: ["Palm", "Palm"],
};
// Display order, element, seal sequence, color, artwork, energy, cooldown, damage, radius and effect.
export const techniques = [
  [
    "Inferno Burst",
    "Flame",
    "Point Palm Tiger",
    "ff5b21",
    0,
    22,
    4,
    32,
    4,
    "Ignites trees and leaves a burning field.",
  ],
  [
    "Thunder Fang",
    "Storm",
    "Trident Fist Point",
    "e4eaff",
    6,
    18,
    3,
    26,
    2.8,
    "Chains lightning to nearby foes and briefly stuns them.",
  ],
  [
    "Azure Sphere",
    "Aether",
    "Fist Palm",
    "00caff",
    1,
    15,
    2.5,
    24,
    3.5,
    "A rotating pressure wave pushes enemies away.",
  ],
  [
    "Phantom Legion",
    "Shade",
    "Tiger Mirror",
    "8e7cff",
    4,
    36,
    13,
    15,
    3,
    "Two shadow allies hunt enemies for twelve seconds.",
  ],
  [
    "Tidal Serpent",
    "Storm",
    "Point Horns Dragon Gate",
    "16f4cb",
    5,
    27,
    6,
    35,
    5,
    "A rushing wave extinguishes fires and slows enemies.",
  ],
  [
    "Void Sanctuary",
    "Shade",
    "Mirror Gate",
    "675bff",
    2,
    42,
    18,
    20,
    9,
    "Shift the battlefield into a void for ten seconds. Enemies slow down.",
  ],
  [
    "Astral Collapse",
    "Aether",
    "Point Trident Fist Palm",
    "df47ff",
    10,
    46,
    10,
    62,
    6,
    "Draw enemies and loose stone into a purple vortex.",
  ],
  [
    "Crimson Eclipse",
    "Shade",
    "Mirror Horns Gate",
    "ff164b",
    3,
    31,
    8,
    39,
    4.6,
    "A dark pulse drains vitality and restores your health.",
  ],
  [
    "Earthbreaker",
    "Stone",
    "Horns Fist Tiger",
    "ffad36",
    7,
    29,
    7,
    42,
    5.8,
    "Split the ground, lift stone pillars and shatter rock.",
  ],
  [
    "Celestial Rift",
    "Aether",
    "Gate Point Mirror Trident",
    "fff195",
    9,
    62,
    20,
    90,
    9,
    "A stellar explosion tears through structures and scatters debris.",
  ],
].map(
  (
    [
      name,
      category,
      sequence,
      hex,
      art,
      cost,
      cooldown,
      damage,
      radius,
      description,
    ],
    id,
  ) => {
    const steps = sequence.split(" ");
    return {
      id,
      name,
      category,
      steps,
      color: "#" + hex,
      art,
      cost,
      cooldown,
      damage,
      radius,
      description,
      level:
        steps.length >= 4
          ? "Advanced"
          : steps.length === 3 || steps.some((s) => seals[s].length > 1)
            ? "Intermediate"
            : "Beginner",
    };
  },
);
export function recognize(hands, aspect = 1) {
  if (!hands.length) return { name: "", score: 0 };
  let quality = 1;
  const names = hands.map((hand) => {
    const distance = (i, j) =>
      Math.hypot((hand[i].x - hand[j].x) * aspect, hand[i].y - hand[j].y);
    const bits = [5, 9, 13, 17]
      .map((i) => {
        const ratio = distance(i + 3, 0) / Math.max(0.001, distance(i + 1, 0));
        quality = Math.min(quality, Math.abs(ratio - 1.13) / 0.19);
        return Number(ratio > 1.13);
      })
      .join("");
    return Object.keys(poses).find((k) => poses[k] === bits);
  });
  const name = Object.keys(seals).find(
    (k) => seals[k].slice().sort().join("|") === names.slice().sort().join("|"),
  );
  return {
    name: name || "Unknown",
    score: name ? Math.round(50 + 49 * quality) : 0,
  };
}
export const empty = { step: 0, until: 0, active: false };
export function advance(state, t, input, now, seconds) {
  if (state.active) return state;
  const s = state.until && now >= state.until ? empty : state;
  if (input.sign !== t.steps[s.step]) return s;
  const step = s.step + 1;
  return {
    step,
    until: s.until || now + seconds * 1000,
    active: step === t.steps.length,
  };
}
// Match the mirrored, object-fit:contain video including any letterboxing.
export function projectPalm(hand, aspect, width, height) {
  const w = Math.min(width, height * aspect),
    h = w / aspect;
  const center = (axis) =>
    [0, 5, 9, 13, 17].reduce((sum, i) => sum + hand[i][axis], 0) / 5;
  return {
    x: width / 2 + (0.5 - center("x")) * w,
    y: height / 2 + (center("y") - 0.5) * h,
    size: Math.hypot(
      (hand[5].x - hand[17].x) * w,
      (hand[5].y - hand[17].y) * h,
    ),
  };
}
