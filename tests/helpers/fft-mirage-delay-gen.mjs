import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

export const TAP_INPUTS = ["time_ms", "reverse", "vector_size", "fftsize"];

const sources = Object.fromEntries(["taps", "mix", "repeat-time"].map((name) => [name,
  readFileSync(new URL(`../../code/fft.mirage.delay.${name}.genexpr`, import.meta.url), "utf8"),
]));

// Execute the shipped scalar GenExpr, including its History updates. This
// checks sample equations and timing, not Gen compilation or MSP scheduling.
export function processor(name, sampleRate = 48000, initial = {}) {
  const defaults = {}, histories = [];
  let code = sources[name].replace(/\/\/[^\n]*/g, "");
  code = code.replace(/Param (\w+)\(([-\d.]+), min=([-\d.]+), max=([-\d.]+)\);/g,
    (_, key, value) => { defaults[key] = Number(value); return ""; });
  code = code.replace(/History (\w+)\(([-\d.]+)\);/g,
    (_, key, value) => { histories.push([key, Number(value)]); return ""; });
  assert(!/\b(Param|History|Data)\b/.test(code), "unsupported declaration");
  const helpers = {
    ...Object.fromEntries(["abs", "min", "max", "floor", "cos", "exp", "tanh"].map((key) => [key, Math[key]])),
    clamp: (value, low, high) => Math.max(low, Math.min(high, value)),
  };
  for (const [, called] of code.matchAll(/\b(\w+)\s*\(/g)) {
    assert(called === "if" || called in helpers, `unsupported Gen operation ${called}`);
  }
  const historyNames = new Set(histories.map(([key]) => key));
  const assignments = [...code.matchAll(/\b(\w+)\s*=(?!=)/g)].map(([, key]) => key);
  const locals = [...new Set(assignments)].filter((key) => !historyNames.has(key));
  const outputCount = Math.max(...[...code.matchAll(/\bout(\d+)\b/g)].map(([, index]) => Number(index)));
  // Named changes are test shorthand for the explicit tap signal inputs.
  // Supplying an input array bypasses that shorthand and exercises the actual
  // Gen port contract used by the parent-patch integration tests.
  const tapDefaults = { time_ms: 250, reverse: 0, vector_size: 64, fftsize: 2048 };
  const current = { ...(name === "taps" ? tapDefaults : defaults), ...initial };
  const execution = new Function("helpers", "samplerate", `
    "use strict";
    const { ${Object.keys(helpers).join(", ")} } = helpers;
    ${histories.map(([key, value]) => `let ${key} = ${value};`).join("\n")}
    return {
      sample: ([in1=0, in2=0, in3=0, in4=0, in5=0, in6=0, in7=0, in8=0, in9=0, in10=0, in11=0, in12=0],
               { ${Object.keys(defaults).join(", ")} }) => {
        let ${locals.join(", ")};
        ${code}
        return [${Array.from({ length: outputCount }, (_, index) => `out${index + 1}`).join(", ")}];
      },
      reset: () => {
        ${histories.map(([key, value]) => `${key} = ${value};`).join("\n")}
      },
    };
  `)(helpers, sampleRate);
  return {
    sample: (inputs = [], changes = {}) => {
      Object.assign(current, changes);
      if (name === "taps") {
        if (inputs.length) assert.equal(inputs.length, 4, "tap controller needs all four signal inputs");
        else inputs = TAP_INPUTS.map((key) => current[key]);
      }
      return execution.sample(inputs, current);
    },
    reset: (restored = {}) => {
      execution.reset();
      Object.assign(current, name === "taps" ? tapDefaults : defaults, initial, restored);
    },
  };
}
