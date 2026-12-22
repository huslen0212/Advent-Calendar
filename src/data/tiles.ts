export type Tile = {
  day: number;
  col: string;
  row: string;
  variant: string;
  deco?: string;
};

export const TILES: Tile[] = [
  { day: 1, col: "1", row: "1", variant: "tile-gd" },
  { day: 2, col: "2 / span 2", row: "1", variant: "tile-red", deco: "🎁" },
  { day: 3, col: "4", row: "1 / span 2", variant: "tile-green", deco: "🍪" },
  {
    day: 4,
    col: "1 / span 2",
    row: "2 / span 2",
    variant: "tile-red-chev",
    deco: "🎄",
  },
  { day: 5, col: "3", row: "2", variant: "tile-cream" },
  {
    day: 6,
    col: "3 / span 2",
    row: "3",
    variant: "tile-red-stripe",
    deco: "🍭",
  },
  {
    day: 7,
    col: "1 / span 4",
    row: "4",
    variant: "tile-green-chev",
    deco: "🔔",
  },
];
