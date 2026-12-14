// Moonwake Angler data: species, spots and shop gear.
// Every species looks like itself: body colour, belly, fin, pattern and shape
// are all drawn from these fields, and its habits decide where it bites.

export const SPECIES = [
  { id: 'minnow', name: 'Reed Minnow', rarity: 'common', value: 4, kg: [0.05, 0.2],
    body: '#b8c9a3', belly: '#eef3d8', fin: '#7d9b6a', pattern: 'stripe', shape: 'slim',
    spots: [0, 1], depth: [0.1, 0.45], fight: 0.25, bite: 1.0, note: 'Bold little thief of worms.' },
  { id: 'perch', name: 'Copper Perch', rarity: 'common', value: 9, kg: [0.3, 0.9],
    body: '#d98a4b', belly: '#f7ddae', fin: '#a85a2a', pattern: 'bars', shape: 'deep',
    spots: [0, 1], depth: [0.25, 0.6], fight: 0.45, bite: 0.9, note: 'Copper flanks, spiny temper.' },
  { id: 'dace', name: 'Silver Dace', rarity: 'common', value: 12, kg: [0.2, 0.7],
    body: '#c7d6dd', belly: '#ffffff', fin: '#8fb2c4', pattern: 'shine', shape: 'slim',
    spots: [1, 2], depth: [0.15, 0.5], fight: 0.5, bite: 0.85, note: 'Flashes like a dropped coin.' },
  { id: 'trout', name: 'Ember Trout', rarity: 'uncommon', value: 24, kg: [0.6, 1.8],
    body: '#7fae8e', belly: '#f2c48d', fin: '#c96f3f', pattern: 'spots', shape: 'trout',
    spots: [0, 2], depth: [0.35, 0.7], fight: 0.75, bite: 0.62, note: 'Speckled with hearth-fire.' },
  { id: 'pike', name: 'Reed Pike', rarity: 'uncommon', value: 34, kg: [1.2, 3.4],
    body: '#5d7d4a', belly: '#d9e2b8', fin: '#405c33', pattern: 'dapple', shape: 'long',
    spots: [0], depth: [0.3, 0.65], fight: 0.95, bite: 0.5, note: 'A green spear among the reeds.' },
  { id: 'koi', name: 'Moon Koi', rarity: 'rare', value: 58, kg: [1.0, 2.6],
    body: '#f3ead8', belly: '#ffffff', fin: '#e07840', pattern: 'patches', shape: 'deep',
    spots: [1, 2], depth: [0.2, 0.55], fight: 0.8, bite: 0.34, note: 'Wears the moon in patches.' },
  { id: 'catfish', name: 'Lantern Catfish', rarity: 'rare', value: 72, kg: [2.0, 5.5],
    body: '#4c5a73', belly: '#aebdd2', fin: '#33415c', pattern: 'whiskers', shape: 'broad',
    spots: [2], depth: [0.65, 0.95], fight: 1.15, bite: 0.3, note: 'Whiskers first, questions later.' },
  { id: 'eel', name: 'Glass Eel', rarity: 'rare', value: 90, kg: [0.4, 1.1],
    body: '#bfe6e2', belly: '#eafffb', fin: '#7fc4bd', pattern: 'glow', shape: 'eel',
    spots: [2], depth: [0.55, 0.9], fight: 1.0, bite: 0.24, note: 'Half river, half windowpane.' },
  { id: 'sturgeon', name: 'Old Sturgeon', rarity: 'epic', value: 150, kg: [6, 14],
    body: '#6b7280', belly: '#cfd6dd', fin: '#4b5563', pattern: 'plates', shape: 'broad',
    spots: [2], depth: [0.7, 1.0], fight: 1.45, bite: 0.14, note: 'Older than the pier. Nearly.' },
  { id: 'leviathan', name: 'Lantern Leviathan', rarity: 'legendary', value: 320, kg: [9, 18],
    body: '#2e6f73', belly: '#ffe9a8', fin: '#f2b95e', pattern: 'lantern', shape: 'long',
    spots: [2], depth: [0.45, 0.85], fight: 1.7, bite: 0.07, note: 'It carries its own harbour light.' },
];

export const RARITY_COLOUR = {
  common: '#cfe3d8', uncommon: '#8fd6a0', rare: '#7fc7ff', epic: '#c99aff', legendary: '#ffd166',
};

// Three places to stand. Each changes depth, species and how far a cast lands.
export const SPOTS = [
  { name: 'Reed Shallows', x: 150, cast: [0.15, 0.55], blurb: 'Warm shallows. Pike hide in the reeds.' },
  { name: 'Pier End', x: 255, cast: [0.3, 0.85], blurb: 'Open water either side of the posts.' },
  { name: 'Lantern Deep', x: 360, cast: [0.5, 1.0], blurb: 'Deep and dark. Big things keep the light.' },
];

// Shop gear. Levels are bought with the day's earnings and change the cast,
// the tension you can hold, and what comes to look at the bait.
export const UPGRADES = [
  { id: 'rod', name: 'Willow Rod', max: 3, cost: [40, 90, 180],
    blurb: 'Longer, steadier casts.' },
  { id: 'line', name: 'Braided Line', max: 3, cost: [35, 80, 160],
    blurb: 'Wider safe tension, slower snap.' },
  { id: 'lure', name: 'Ember Lure', max: 3, cost: [50, 110, 220],
    blurb: 'Rare fish come to look sooner.' },
  { id: 'lantern', name: 'Harbour Lantern', max: 2, cost: [60, 140],
    blurb: 'Dusk fish bite like it is noon.' },
];

export const DAY_SECONDS = 180;      // one dawn-to-dusk day
export const DAY_GOAL = 340;         // coins of fish to call the day won
export const SURFACE_Y = 352;        // waterline in the 1280x800 scene
