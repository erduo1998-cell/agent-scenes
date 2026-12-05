const esbuild = require("esbuild");

esbuild.buildSync({
  entryPoints: ["src/app.js"],
  bundle: true,
  minify: true,
  legalComments: "inline",
  format: "iife",
  loader: { ".mp3": "dataurl", ".png": "dataurl" },
  alias: { three: "./src/vendor/three.module.js" },
  outfile: process.argv[2],
});
