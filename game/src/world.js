// world.js — the shared facts of "Nara and the Starlight Garden".
// One painted night-garden scene (logical size 1280 x 800), its hotspots,
// its two inventory objects and its dialogue. No imports: every other
// module reads the world from here so the scene, the hit-testing and the
// painting can never disagree about where anything is.

export const W = 1280;
export const H = 800;

// A hotspot is a thing in the scene Nara can walk to and use. x/y is the
// centre of its glow, r its click radius, stand is where Nara stops to
// use it, and glyph is the little mark that floats above it so it reads
// as usable even before the mouse finds it.
export const HOTSPOTS = [
  {
    id: 'bush',
    label: 'Firefly Bush',
    hint: 'Something glitters in the leaves…',
    x: 300, y: 600, r: 78,
    stand: { x: 380, y: 668 },
    glyph: '✦',
  },
  {
    id: 'lantern-west',
    label: 'Stone Lantern',
    hint: 'A cold stone lantern, waiting for light.',
    x: 150, y: 545, r: 62,
    stand: { x: 235, y: 640 },
    glyph: '🏮',
  },
  {
    id: 'gate',
    label: 'Garden Gate',
    hint: 'Locked. A star lantern hangs above it — my Brass Key should open it.',
    x: 560, y: 470, r: 72,
    stand: { x: 560, y: 640 },
    glyph: '🚪',
  },
  {
    id: 'lantern-east',
    label: 'Hanging Lantern',
    hint: 'A paper lantern, swaying from the branch.',
    x: 1035, y: 385, r: 58,
    stand: { x: 1000, y: 660 },
    glyph: '🏮',
  },
  {
    id: 'tree',
    label: 'Spirit Tree',
    hint: 'The old tree breathes… very… slowly…',
    x: 880, y: 420, r: 110,
    stand: { x: 800, y: 665 },
    glyph: '🌳',
  },
  {
    // Only clickable once the gate stands open: the Star Lantern hangs
    // in the walled garden beyond it.
    id: 'lantern-star',
    label: 'Star Lantern',
    hint: 'The Star Lantern, bright as a caught comet.',
    x: 560, y: 360, r: 56,
    stand: { x: 560, y: 640 },
    glyph: '⭐',
    gated: true,
  },
];

// The two objects in Nara's inventory strip, in slot order.
export const ITEMS = [
  { id: 'key', name: 'Brass Key', glyph: '🗝', blurb: 'Warm from Nara’s pocket. It opens the garden gate.' },
  { id: 'jar', name: 'Empty Jar', glyph: '🫙', blurb: 'A jam jar, clean and empty. Fireflies would love it.' },
];

// The moon pond, bottom right: not a hotspot, but Nara answers when it is
// clicked, so the scenery feels listened-to. Ellipse centre and radii.
export const POND = { x: 1150, y: 668, rx: 118, ry: 36 };

// Every line anybody says, keyed so the logic can ask for one by name.
export const LINES = {
  intro: ['Nara', 'Three lanterns to light before dawn, or the garden sleeps forever. Where do I start?'],
  bushFirst: ['Nara', 'Got you, little lights! The jar glows like a tiny moon. Now — the lanterns!'],
  bushAgain: ['Nara', 'The jar is already full of light. Plenty for three lanterns.'],
  lanternLit: ['Nara', 'There! Warm light, spilling over the path. It feels like the garden is listening.'],
  lanternDark: ['Nara', 'Dark and cold. It needs a little light of its own — my jar is empty.'],
  lanternDone: ['Nara', 'This one already burns bright. Two more to go… no — let me count.'],
  gateLocked: ['Nara', 'Locked tight. I should pick up my Brass Key first — press 1, or click it in my satchel.'],
  gateOpen: ['Nara', 'Click! The Brass Key turns, the gate swings open — and there hangs the Star Lantern!'],
  gateOpenAgain: ['Nara', 'The gate stands open. The Star Lantern waits just beyond it.'],
  starLit: ['Nara', 'The Star Lantern! Its light runs like water over the whole garden!'],
  treeSleepy: ['Spirit Tree', '…three… lights… little keeper… zzz…'],
  treeOne: ['Spirit Tree', '…one light… already? …two more… and the dark… lifts…'],
  treeAlmost: ['Spirit Tree', '…so close… one more light… and I can… wake…'],
  treeWake: ['Spirit Tree', 'Oh! Oh, the dawn! Little keeper — you did it. The garden wakes!'],
  win: ['Nara', 'We did it! Petals, birdsong, morning light — the garden is awake again!'],
  hintStart: ['Nara', 'The fireflies in that bush would fit nicely in my empty jar.'],
  hintJar: ['Nara', 'My jar is full of fireflies. Time to wake the stone lantern and the paper one.'],
  hintGate: ['Nara', 'Two lanterns lit! The Star Lantern hides behind the locked gate — my Brass Key opens it.'],
  hintTree: ['Nara', 'All three lanterns burn! The Spirit Tree is waiting for me.'],
  keyUsed: ['Nara', 'The Brass Key turns with a satisfying click.'],
  keyPicked: ['Nara', 'Brass Key in hand. Now that gate will have to listen to me.'],
  pond: ['Nara', 'The pond keeps the moon safe while the garden sleeps.'],
  clickedGround: ['Nara', 'Soft grass underfoot. The night smells of jasmine.'],
};
