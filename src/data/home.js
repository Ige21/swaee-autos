// Content for the home page sections.

// Hero scroll sequence. Positions use image coordinates (0–1, from top-left).
// `flares` = headlight positions that light up when the engine starts.
export const HERO_FRAMES = [
  { src: '/images/g-tunnel.jpg', focus: [0.6, 0.52], flares: [[0.552, 0.5215], [0.824, 0.5265]] },
  { src: '/images/int-merc2.jpg', focus: [0.5, 0.5] },
  { src: '/images/g-night.jpg', focus: [0.55, 0.55] },
];

// "Pick your drip" — real G-Wagon photos per colour
export const PAINTS = [
  { name: 'Midnight Black', hex: '#0b0c10', src: '/images/g-black.jpg', focus: [0.5, 0.55] },
  { name: 'Polar White', hex: '#e9eaee', src: '/images/g-row.jpg', focus: [0.6, 0.5] },
  { name: 'Candy Red', hex: '#b3121f', src: '/images/g-red.jpg', focus: [0.5, 0.5] },
  { name: 'Ocean Blue', hex: '#1f6fd1', src: '/images/g-blue.jpg', focus: [0.5, 0.5] },
  { name: 'Lime Green', hex: '#3fbf2a', src: '/images/g-green.jpg', focus: [0.5, 0.5] },
  { name: 'Teal', hex: '#1b8a8f', src: '/images/g-teal.jpg', focus: [0.45, 0.55] },
  { name: 'Desert Gold', hex: '#a08455', src: '/images/g-gold.jpg', focus: [0.55, 0.5] },
];

export const SERVICES = [
  {
    num: '01',
    title: 'Buy',
    text: 'Clean brand new & foreign used cars, ready to drive. Benz, Lexus, Toyota, BMW & more. Check am, love am, drive am.',
    photo: '/images/merc-sedan.jpg',
  },
  {
    num: '02',
    title: 'Trade-in',
    text: 'Your current car + small top-up = upgrade. Bring your ride, we value am sharp-sharp and put you in something new.',
    photo: '/images/g-row.jpg',
  },
  {
    num: '03',
    title: 'Import',
    text: "Can't find it locally? We source it globally and handle the whole journey until the keys land in your hand.",
    photo: '/images/g-wet.jpg',
  },
];

// "Fresh drops" — references showroom model ids, with a cover photo for each card
export const LOT = [
  { id: 'g-class', photo: '/images/g-black.jpg' },
  { id: 'gle', photo: '/images/merc-suv.jpg' },
  { id: 'lx', photo: '/images/lexus-lx-black.jpg' },
  { id: 'm4', photo: '/images/bmw-m4-red.jpg' },
  { id: 'range-rover', photo: '/images/rr-black.jpg' },
  { id: 'land-cruiser', photo: '/images/lc-black.jpg' },
  { id: 's-class', photo: '/images/merc-sedan.jpg' },
  { id: 'rav4', photo: '/images/rav4-black.jpg' },
  { id: 'camry', photo: '/images/camry-white.jpg' },
  { id: 'amg-gt', photo: '/images/amg-gt.jpg' },
];

export const LIFESTYLE = [
  { src: '/images/life-merc.jpg', tag: '#SwaaeSquad', speed: 1.2, size: 'tall' },
  { src: '/images/g-red.jpg', tag: 'Pull up loud', speed: 0.6, size: 'wide' },
  { src: '/images/life-red.jpg', tag: 'Pose', speed: 1.6, size: 'tall' },
  { src: '/images/steering.jpg', tag: 'Hands on the star', speed: 0.9, size: 'square' },
  { src: '/images/life-black.jpg', tag: 'Post', speed: 1.3, size: 'tall' },
  { src: '/images/int-merc.jpg', tag: 'Soft life interior', speed: 0.7, size: 'wide' },
  { src: '/images/life-suv.jpg', tag: 'Keys in hand', speed: 1.1, size: 'square' },
];

export const MARQUEE_1 = ['Brand new', 'Foreign used', 'Buy', 'Trade-in', 'Import', 'Global sourcing 🌍'];
export const MARQUEE_2 = ['Omo, to buy car no hard again', 'Patronize Swaae Autos', 'Source your dream ride', 'Clean cars only'];

// Images the loader waits for before showing the start button
export const PRELOAD = [...HERO_FRAMES.map((f) => f.src), PAINTS[0].src];
