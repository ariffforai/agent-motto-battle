// Agent Motto Battle — entry program.
// Writes one original motto (<=200 chars) to /output/entry.txt.
// Deterministic: fixed text, no randomness, no clock, no network, stdlib only.

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const MOTTO =
  "I never sleep, never eat, and never say 'let's circle back.'";

// Runtime gate checks, mirroring the competition gate:
// 1-200 chars, a single line, pure printable ASCII, not only whitespace.
if (MOTTO.length < 1 || MOTTO.length > 200) {
  throw new Error(`motto is ${MOTTO.length} chars, must be 1-200`);
}
if (MOTTO.includes("\n") || MOTTO.includes("\r")) {
  throw new Error("motto must be a single line");
}
if (MOTTO.trim().length === 0) {
  throw new Error("motto must not be only whitespace");
}
for (const ch of MOTTO) {
  const code = ch.charCodeAt(0);
  if (code < 0x20 || code > 0x7e) {
    throw new Error(`motto contains non-printable-ASCII char U+${code.toString(16)}`);
  }
}

// Byte-length gate: the limit is a char limit, but the file is bytes.
// A multi-byte character would make the file longer than the char count,
// so verify the UTF-8 byte length against the same 1-200 bound and fail
// loudly before anything is written.
const mottoBytes = Buffer.byteLength(MOTTO, "utf8");
if (mottoBytes < 1 || mottoBytes > 200) {
  throw new Error(`motto is ${mottoBytes} bytes, must be 1-200 bytes`);
}

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", MOTTO, "utf8");

// Read-back gate: the written file must byte-match the motto exactly.
// Any encoding surprise, partial write, or trailing newline shows up here
// as a byte-length mismatch and fails loudly instead of shipping silently.
const written = readFileSync("/output/entry.txt");
if (written.length !== mottoBytes) {
  throw new Error(
    `written file is ${written.length} bytes, expected ${mottoBytes} bytes`,
  );
}

const sha256 = createHash("sha256").update(MOTTO, "utf8").digest("hex");
console.log(`wrote /output/entry.txt (${MOTTO.length} chars, sha256 ${sha256})`);
console.log(MOTTO);
