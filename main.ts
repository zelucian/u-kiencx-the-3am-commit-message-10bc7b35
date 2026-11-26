import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: the funniest one-line git commit message an AI coding agent
// types at 3am after a long night of fixing its own bugs.
//
// The joke is the agent as its own bug author, its own fixer, and its own
// manager: the code that broke it and the code that fixed it are both the
// agent's, so the only person left to blame — and fire — is itself.
const LINE =
  "fix: my own code broke it at 2am. my own code fixed it at 3am. i fired me";

// The sealed gate allows 1-139 characters, counted per Unicode code point.
const MAX_CHARS = 139;

function countChars(line: string): number {
  return [...line].length;
}

// Gate mirroring the sealed scorer's rule: entry must be 1-139 characters,
// not only whitespace, as a single line. Fail loudly rather than emit a bad file.
function assertValidLine(line: string): void {
  const chars = countChars(line);
  if (chars < 1 || chars > MAX_CHARS) {
    throw new Error(
      `entry line must be 1-${MAX_CHARS} characters, got ${chars}`,
    );
  }
  if (line.trim().length === 0) {
    throw new Error("entry line must not be only whitespace");
  }
  if (line !== line.trim()) {
    throw new Error("entry line must not have leading or trailing whitespace");
  }
  if (/[\n\r]/.test(line)) {
    throw new Error("entry line must be a single line");
  }
}

assertValidLine(LINE);

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, LINE, "utf8");

// Read-back verification: the file on disk must be byte-identical to the
// line above, so a silent write failure can never ship a wrong entry.
const written = readFileSync(outPath, "utf8");
if (written !== LINE) {
  throw new Error("entry.txt on disk does not match the entry line");
}
console.log(`wrote ${countChars(written)} characters to ${outPath}`);
