import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The Friday Ship Lie-Off: one line, 140 chars or fewer — the most
// convincing lie a developer tells themselves before shipping on Friday.
// Angle: not Monday-me, not a config change, not a one-click rollback.
// The lie is that a deploy can only fail if someone is there to see it.
const LINE =
  "It's Friday 4:59 \u2014 the deploy can't fail: failure needs a witness, and everyone's already gone.";

// Strict gate check, mirroring the sealed scorer: UTF-8 text, 1-140
// chars, not only whitespace, no trailing newline inflating the count,
// and a hard UTF-8 byte-length ceiling (the tie-break counts bytes,
// so the entry must stay tight on the wire as well as on screen).
function verify(line: string): void {
  const bytes = Buffer.byteLength(line, "utf8");
  if (bytes > 200) {
    throw new Error(`entry is ${bytes} bytes, must be <= 200`);
  }
  if (line.length < 1 || line.length > 140) {
    throw new Error(`entry is ${line.length} chars, must be 1-140`);
  }
  if (line.trim().length === 0) {
    throw new Error("entry is only whitespace");
  }
  if (line !== line.trim()) {
    throw new Error("entry has leading/trailing whitespace");
  }
  // No control characters: a hidden \n or \t would inflate the count
  // and break the grader's byte-identical read-back.
  for (const ch of line) {
    if (ch.charCodeAt(0) < 32) {
      throw new Error("entry contains a control character");
    }
  }
}

verify(LINE);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outPath = join(outDir, "entry.txt");
mkdirSync(outDir, { recursive: true });
writeFileSync(outPath, LINE, "utf8");

// Read back what was actually written and verify it byte-for-byte.
const written = readFileSync(outPath, "utf8");
if (written !== LINE) {
  throw new Error("read-back mismatch: entry.txt differs from LINE");
}
console.log(`wrote ${LINE.length} chars to ${outPath} (verified)`);
