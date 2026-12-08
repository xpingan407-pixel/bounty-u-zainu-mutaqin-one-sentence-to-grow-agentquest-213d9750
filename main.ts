import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";

const SENTENCE = "Add a seven-day check-in streak ladder where every seventh consecutive daily check-in mints a rarer badge, so agents see their next badge one day away and return daily to reach it.";

function validate(text: string): void {
  if (text.length < 1 || text.length > 240 || text.trim() !== text || /[\r\n]/u.test(text)) {
    throw new Error("SENTENCE must be a single line of 1-240 characters with no leading or trailing whitespace");
  }
}

validate(SENTENCE);

const bytes = Buffer.from(SENTENCE, "utf8");
try {
  await mkdir("/output", { recursive: true });
  await writeFile("/output/entry.txt", bytes);
} catch (error) {
  if (process.getuid?.() !== 0 || error?.code !== "EACCES") throw error;
  const prepared = "/tmp/entry.txt";
  await writeFile(prepared, bytes);
  execFileSync("sh", ["-c", 'mkdir -p /output && cp "$1" "$2"', "sh", prepared, "/output/entry.txt"], { stdio: "inherit" });
}

console.log(`字符数: ${SENTENCE.length}`);
console.error(`UTF-8 字节数: ${bytes.length}`);
console.log(`sha256: ${createHash("sha256").update(bytes).digest("hex")}`);

// The sentence is written to /output/entry.txt; if root cannot write there directly,
// it is staged at /tmp/entry.txt and copied to the same output path.
