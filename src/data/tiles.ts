export type Tile = {
  day: number;
  col: string; // жишээ: "2 / span 2"
  row: string;
  variant: string;
  deco?: string;
};

export const TILES: Tile[] = [
  { day: 1, col: "1", row: "1", variant: "tile-gd" },
  { day: 2, col: "2 / span 2", row: "1", variant: "tile-red", deco: "🎁" },
  { day: 3, col: "4", row: "1", variant: "tile-cream" },
  { day: 4, col: "5", row: "1 / span 2", variant: "tile-gd", deco: "🍪" },
  { day: 5, col: "6", row: "1", variant: "tile-cream" },
  { day: 6, col: "1", row: "2 / span 2", variant: "tile-red-chev", deco: "🎄" },
  { day: 7, col: "2", row: "2", variant: "tile-green" },
  { day: 8, col: "3 / span 2", row: "2", variant: "tile-red", deco: "🍭" },
  { day: 9, col: "6", row: "2", variant: "tile-green" },
  { day: 10, col: "2", row: "3", variant: "tile-red" },
  { day: 11, col: "3", row: "3", variant: "tile-gd-plain" },
  { day: 12, col: "4", row: "3", variant: "tile-cream" },
  { day: 13, col: "5", row: "3", variant: "tile-red" },
  { day: 14, col: "6", row: "3 / span 2", variant: "tile-cream", deco: "🧦" },
  { day: 15, col: "1", row: "4", variant: "tile-cream" },
  { day: 16, col: "2", row: "4", variant: "tile-red-stripe" },
  {
    day: 17,
    col: "3 / span 2",
    row: "4",
    variant: "tile-green-chev",
    deco: "🎁",
  },
  { day: 18, col: "5", row: "4", variant: "tile-green" },
  { day: 19, col: "1", row: "5", variant: "tile-red" },
  { day: 20, col: "2", row: "5", variant: "tile-green" },
  { day: 21, col: "3", row: "5 / span 2", variant: "tile-red", deco: "🎅" },
  { day: 22, col: "4", row: "5 / span 2", variant: "tile-cream", deco: "⛄" },
  {
    day: 23,
    col: "1 / span 2",
    row: "6",
    variant: "tile-red-stripe",
    deco: "🔔",
  },
  {
    day: 24,
    col: "5 / span 2",
    row: "5 / span 2",
    variant: "tile-red-chev",
    deco: "🎁",
  },
];
