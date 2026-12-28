import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Money safety: paid AI/API SDKs may only be used inside lib/guard, so every paid call goes
  // through guardedCall (free tries, sales-based budget, hard ceiling, alerts). See lib/guard/index.ts.
  {
    files: ["**/*.{ts,tsx,js,jsx,mjs}"],
    ignores: ["lib/guard/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@fal-ai/*",
                "replicate",
                "openai",
                "@anthropic-ai/*",
                "@google/genai",
                "@google/generative-ai",
                "elevenlabs",
                "@elevenlabs/*",
                "@runwayml/*",
                "@/lib/guard/*",
                "**/lib/guard/*",
              ],
              message:
                "Paid APIs must go through guardedCall from \"@/lib/guard\" (free tries, budget, ceiling, alerts). Don't import provider SDKs or guard internals directly.",
            },
          ],
        },
      ],
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Copied verbatim from node_modules by scripts/copy-mediapipe.mjs.
    "public/mediapipe/wasm/vision_wasm_internal.js",
  ]),
]);

export default eslintConfig;
