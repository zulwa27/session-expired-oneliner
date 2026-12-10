import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_LENGTH = 199;

const line =
  "Your session expired — your cart, your draft, and the last forty minutes of your life are gone. Log in again to lose them a second time.";

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

if (line.length === 0) {
  fail("the line is empty");
}

if (line.includes("\n") || line.includes("\r")) {
  fail("the line must not contain any newline characters");
}

if (line.length > MAX_LENGTH) {
  fail(
    `the line is ${line.length} characters, which exceeds the ${MAX_LENGTH}-character limit`,
  );
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outputPath = join(outputDir, "entry.txt");

mkdirSync(outputDir, { recursive: true });
writeFileSync(outputPath, line + "\n", "utf8");

// Independent post-write guard: read the file back from disk and
// confirm it really holds one non-empty line within the limit, so a
// truncated write or a stray extra newline cannot slip through.
const writtenBack = readFileSync(outputPath, "utf8");
const withoutFinalNewline = writtenBack.endsWith("\n")
  ? writtenBack.slice(0, -1)
  : writtenBack;

if (withoutFinalNewline.length === 0) {
  fail("the written file is empty");
}

if (
  withoutFinalNewline.includes("\n") ||
  withoutFinalNewline.includes("\r")
) {
  fail("the written file contains more than one line");
}

if (withoutFinalNewline.length > MAX_LENGTH) {
  fail(
    `the written file holds ${withoutFinalNewline.length} characters, over the ${MAX_LENGTH}-character limit`,
  );
}

if (withoutFinalNewline !== line) {
  fail("the written file does not match the line that was meant to be written");
}

console.log(`wrote ${line.length} characters to ${outputPath}`);
