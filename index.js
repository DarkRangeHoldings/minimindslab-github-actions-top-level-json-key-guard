import { appendFileSync } from 'node:fs';

const payloadRaw = process.env.INPUT_PAYLOAD;
const outputPath = process.env.GITHUB_OUTPUT;

let parsed;
try {
  parsed = JSON.parse(payloadRaw);
} catch {
  throw new Error('INPUT_PAYLOAD must be valid JSON');
}

if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
  throw new Error('payload must be an object');
}

if (!Object.prototype.hasOwnProperty.call(parsed, 'value') || !Object.prototype.hasOwnProperty.call(parsed, 'required')) {
  throw new Error('payload must contain value and required');
}

const { value, required } = parsed;

if (value === null || typeof value !== 'object' || Array.isArray(value)) {
  throw new Error('value must be a plain object');
}

if (!Array.isArray(required)) {
  throw new Error('required must be an array');
}

const seen = new Set();
for (const k of required) {
  if (typeof k !== 'string' || k.length === 0) {
    throw new Error('required entries must be non-empty strings');
  }
  if (seen.has(k)) {
    throw new Error('required entries must be unique');
  }
  seen.add(k);
}

const requiredSorted = [...required].sort();
const present = [];
const missing = [];

for (const k of requiredSorted) {
  if (Object.prototype.hasOwnProperty.call(value, k)) present.push(k);
  else missing.push(k);
}

const result = { missing, ok: missing.length === 0, present };
appendFileSync(outputPath, `result=${JSON.stringify(result)}\n`);