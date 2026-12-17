// Mask API keys, emails and card numbers in a log, in the brief's exact
// order, leaving every other byte untouched; least CPU wins.
//
// The three patterns are pure ASCII and a match can never contain a
// non-ASCII character, so the log is read as latin1: one byte becomes
// one code unit, the regexes see exactly the same ASCII word boundaries
// (\b is ASCII-only without the u flag) and character classes as on the
// decoded UTF-8 text, and writing latin1 back restores every untouched
// byte exactly -- no UTF-8 decode/encode pass over megabytes of log.
import { readdirSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const inDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const name = readdirSync(inDir)[0];

const text = readFileSync(join(inDir, name), "latin1");
const keyed = text.replace(/(?:sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, "[KEY]");

// The email pass is the expensive one as a global regex: on a megabyte
// log its backtracking over long word-like runs costs ~40x the other two
// passes. Every email match contains an "@", and its start is the start
// of the run of local-part characters just before that "@" (or the end
// of the previous match, if that cuts the run): a match cannot start
// earlier, since the character before the run is not a local-part
// character, and starting later with the same "@" faces the same domain,
// so it matches exactly when the run-start attempt does. So jump from
// "@" to "@" with indexOf, walk back over the local run, and let a
// sticky copy of the brief's own pattern decide the match and its end --
// identical results to the global replace, verified against it.
const LOCAL = new Uint8Array(256);
for (const c of "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789._%+-")
  LOCAL[c.charCodeAt(0)] = 1;
const emailRe = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/y;
const parts = [];
let pos = 0;
let search = 0;
let at;
while ((at = keyed.indexOf("@", search)) !== -1) {
  let start = at;
  while (start > pos && LOCAL[keyed.charCodeAt(start - 1)]) start--;
  if (start === at) {
    search = at + 1;
    continue;
  }
  emailRe.lastIndex = start;
  const m = emailRe.exec(keyed);
  if (m) {
    parts.push(keyed.slice(pos, start), "[EMAIL]");
    pos = search = start + m[0].length;
  } else {
    search = at + 1;
  }
}
parts.push(keyed.slice(pos));
const out = parts.join("").replace(/\b(?:\d{4}[- ]?){3}\d{4}\b/g, "[CARD]");

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, name.replace(/\.[^.]*$/, ".out")), out, "latin1");
