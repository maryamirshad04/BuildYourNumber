// Run with: npm run narration  (uses Node's built-in TypeScript stripping to import the script data)
import { writeFileSync, mkdirSync } from 'node:fs';
import { SCRIPT } from '../src/services/narrationScript.ts';

const rows = SCRIPT.map((l, i) => `| ${i + 1} | \`${l.key}.mp3\` | ${l.text} | ${l.tone} |`).join('\n');
const md = `# Narration script and recording guide

${SCRIPT.length} short clips. Record each line, save it as the filename shown, and drop the files in
\`game/public/narration/\`. Missing files are simply skipped, so you can add them in any order.

## Audio format

| Setting | Value |
| --- | --- |
| File type | MP3 |
| Channels | Mono |
| Sample rate | 44.1 kHz |
| Bit rate | 128 kbps |
| Loudness | about -16 LUFS, peaks below -1 dB |
| Silence | trim to about 0.2 s at start and end |
| Length | each clip under 8 seconds |
| Filenames | exactly as below, lowercase, no spaces |

Voice direction: warm, playful and encouraging, like talking to a 3 to 6 year old. Smile while you speak.
A wrong answer is never a scolding.

## Lines

| # | File | Say this | Tone |
| --- | --- | --- | --- |
${rows}
`;
mkdirSync(new URL('../docs/', import.meta.url), { recursive: true });
writeFileSync(new URL('../docs/NARRATION_SCRIPT.md', import.meta.url), md);
console.log(`Wrote docs/NARRATION_SCRIPT.md (${SCRIPT.length} lines)`);
