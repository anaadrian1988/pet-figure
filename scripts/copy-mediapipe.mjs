// Copies MediaPipe's in-browser runtime from node_modules into public/, so the photo check
// loads it from our own site (no third-party CDN) and always matches the installed version.
import { copyFileSync, mkdirSync } from "node:fs";

const from = "node_modules/@mediapipe/tasks-vision/wasm";
const to = "public/mediapipe/wasm";
mkdirSync(to, { recursive: true });
for (const file of ["vision_wasm_internal.js", "vision_wasm_internal.wasm"]) copyFileSync(`${from}/${file}`, `${to}/${file}`);
