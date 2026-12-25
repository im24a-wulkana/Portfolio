// Builds public/minis/rampaws.js from the real game's code plus mini.js.
// Only needed after changing mini.js or the game. The site itself just serves the finished file.
//
//   npm install --no-save esbuild three@0.158
//   node tools/rampaws-mini/build.mjs <folder of the game, the one with js/ in it>
import { build } from "esbuild";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";

const game = process.argv[2];
if (!game) throw new Error("Pass the folder of the Rampaws game");

const root = fileURLToPath(new URL("../..", import.meta.url));

await build({
  stdin: {
    contents: 'import * as mini from "./mini.js"; window.RampawsMini = mini;',
    resolveDir: fileURLToPath(new URL(".", import.meta.url)),
  },
  bundle: true,
  minify: true,
  format: "iife",
  charset: "utf8",
  legalComments: "inline",
  alias: { rampaws: resolve(game), three: process.env.THREE_FILE ?? resolve(root, "node_modules/three/build/three.module.min.js") },
  outfile: resolve(root, "public/minis/rampaws.js"),
});
