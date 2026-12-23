/* =========================================================
   IDEADOCK — ANIMATION ACTIVITY VERIFICATION
========================================================= */

import assert from "node:assert/strict";

import { resolveAnimationActivity } from "../src/hooks/animation/useAnimationActivity.js";

const tests = [
  {
    name: "Default activity",
    input: {},
    active: true,
    reason: "active",
  },

  {
    name: "Visible animation",
    input: {
      enabled: true,
      pageVisible: true,
      inViewport: true,
      reducedMotion: false,
    },
    active: true,
    reason: "active",
  },

  {
    name: "Disabled animation",
    input: {
      enabled: false,
    },
    active: false,
    reason: "disabled",
  },

  {
    name: "Hidden browser tab",
    input: {
      pageVisible: false,
    },
    active: false,
    reason: "page-hidden",
  },

  {
    name: "Offscreen animation",
    input: {
      inViewport: false,
    },
    active: false,
    reason: "offscreen",
  },

  {
    name: "Reduced motion",
    input: {
      reducedMotion: true,
    },
    active: false,
    reason: "reduced-motion",
  },

  {
    name: "Reduced motion policy override",
    input: {
      reducedMotion: true,
      respectReducedMotion: false,
    },
    active: true,
    reason: "active",
  },

  {
    name: "Hidden tab with reduced motion override",
    input: {
      reducedMotion: true,
      respectReducedMotion: false,
      pageVisible: false,
    },
    active: false,
    reason: "page-hidden",
  },

  {
    name: "Disabled policy priority",
    input: {
      enabled: false,
      pageVisible: false,
      reducedMotion: true,
      inViewport: false,
    },
    active: false,
    reason: "disabled",
  },

  {
    name: "Reduced motion policy priority",
    input: {
      reducedMotion: true,
      pageVisible: false,
      inViewport: false,
    },
    active: false,
    reason: "reduced-motion",
  },

  {
    name: "Page visibility policy priority",
    input: {
      pageVisible: false,
      inViewport: false,
    },
    active: false,
    reason: "page-hidden",
  },

  {
    name: "Animation resumes when eligible",
    input: {
      enabled: true,
      pageVisible: true,
      inViewport: true,
      reducedMotion: false,
      respectReducedMotion: true,
    },
    active: true,
    reason: "active",
  },
];

let passed = 0;

console.log("\nIDEADOCK ANIMATION ACTIVITY VERIFICATION\n");

for (const test of tests) {
  const result = resolveAnimationActivity(test.input);

  assert.equal(
    result.active,
    test.active,
    `${test.name}: incorrect active state`,
  );

  assert.equal(result.reason, test.reason, `${test.name}: incorrect reason`);

  passed += 1;

  console.log(`PASS: ${test.name}`);
}

console.log(`\n${passed}/${tests.length} animation activity tests passed.`);
