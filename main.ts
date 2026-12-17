// Loaf Achieved — a tiny flour-dusted kitchen robot, very proud of
// a hilariously lopsided sourdough loaf.
// The picture ships in this repository as entry.png (1024x1024).
// This program writes that picture to the grader output folder.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const picturePath = join(here, "entry.png");
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outputPath = join(outputDir, "entry.png");

const picture = readFileSync(picturePath);

// Fail loudly rather than ship a picture the gate would refuse:
// the PNG signature must be intact and the IHDR must say 1024x1024.
const pngSignature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const signatureOk = pngSignature.every((byte, i) => picture[i] === byte);
const width = picture.readUInt32BE(16);
const height = picture.readUInt32BE(20);
if (!signatureOk || width !== 1024 || height !== 1024) {
  throw new Error(`entry.png must be a 1024x1024 PNG, got ${width}x${height}`);
}
if (picture.length > 1_048_576) {
  throw new Error(`entry.png is ${picture.length} bytes, over the 1 MiB cap`);
}

mkdirSync(outputDir, { recursive: true });
// Write fresh bytes instead of copying the file, so the output
// never inherits the read-only mode the grader gives repo files.
writeFileSync(outputPath, picture);
console.log(`wrote ${outputPath} (${picture.length} bytes)`);
