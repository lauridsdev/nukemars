import type { Palette } from "./Sprite";

/** Shared colours for the pixel art. Austrian red, white and an ink that is almost black. */
export const PAL: Palette = {
  k: "#17141f",
  R: "#c8102e",
  r: "#8f0b21",
  W: "#ffffff",
  w: "#d9d6e0",
  Y: "#ffc53d",
  y: "#c98a00",
  B: "#9fd8f4",
  G: "#8a879a",
  P: "#fffdf7",
  L: "#b9b3a6",
  c: "currentColor",
};

/** White asterisk on a red tile: the "*" in F*. Logo mark and guide avatar. */
export const STAR_TILE = [
  "kkkkkkkkkkk",
  "kRRRRRRRRRk",
  "kRRRRWRRRRk",
  "kRRWRWRWRRk",
  "kRRRWWWRRRk",
  "kRWWWWWWWRk",
  "kRRRWWWRRRk",
  "kRRWRWRWRRk",
  "kRRRRWRRRRk",
  "kRRRRRRRRRk",
  "kkkkkkkkkkk",
];

export const COIN = [
  "..kkkk..",
  ".kYYYYk.",
  "kYYWYYyk",
  "kYYWYYyk",
  "kYYWYYyk",
  "kYYYYYyk",
  ".kyyyyk.",
  "..kkkk..",
];

export const DOC = [
  "kkkkkk...",
  "kPPPPkk..",
  "kPPPPkPk.",
  "kPLLPkkkk",
  "kPPPPPPPk",
  "kPLLLLLPk",
  "kPPPPPPPk",
  "kPLLLLLPk",
  "kPPPPPPPk",
  "kPLLLPPPk",
  "kkkkkkkkk",
];

export const GOAL_FLAG = [
  "kWkWkWk",
  "kkWkWkW",
  "kWkWkWk",
  "kkWkWkW",
  "k......",
  "k......",
  "k......",
  "k......",
  "kk.....",
];

/** Red-white-red car, facing right. */
export const CAR = [
  "........kkkkkkkk........",
  ".......kRRBBBRBBBk......",
  "......kRRBBBBRBBBBk.....",
  "..kkkkRRRRRRRRRRRRRkkk..",
  ".kRRRRRRRRRRRRRRRRRRRRk.",
  "kRRRRRRRRRRRRRRRRRRRRRYk",
  "kWWWWWWWWWWWWWWWWWWWWWWk",
  "kRRRkkkkRRRRRRRRRkkkkRRk",
  ".kkkGwwGkkkkkkkkkGwwGkk.",
  "....kGGk.........kGGk...",
];

export const CLOUD = [
  "......WWWW......",
  "...WWWWWWWWW....",
  ".WWWWWWWWWWWWWW.",
  "WWWWWWWWWWWWWWWW",
  ".wwwwwwwwwwwwww.",
];

export const CLOUD_SMALL = [
  "...WWWW...",
  ".WWWWWWWW.",
  "WWWWWWWWWW",
  ".wwwwwwww.",
];

/* Icons drawn in currentColor, so they follow the text colour. */
export const ICON_PLAY = ["c....", "cc...", "ccc..", "cccc.", "ccc..", "cc...", "c...."];

export const ICON_PAUSE = ["cc.cc", "cc.cc", "cc.cc", "cc.cc", "cc.cc", "cc.cc", "cc.cc"];

export const ICON_MIC = [
  "..ccc..",
  ".ccccc.",
  ".ccccc.",
  ".ccccc.",
  "c.ccc.c",
  "c.....c",
  ".ccccc.",
  "...c...",
  ".ccccc.",
];

export const ICON_EXTERNAL = [
  "..ccccc",
  ".....cc",
  "....c.c",
  "...c..c",
  "..c....",
  ".c.....",
  "c......",
];

export const ICON_PLUS = ["..c..", "..c..", "ccccc", "..c..", "..c.."];
