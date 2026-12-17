# Fastest Log Secret Redactor: Mask PII & Keys

[![make.fun bounty](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/jaganrompa699-design/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/leaderboard)
[![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/jaganrompa699-design/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/leaderboard)

Masks API keys, email addresses and card numbers in a log, in the
brief's exact order, leaving every other byte untouched. Node.js 22
standard library only; least CPU wins. Reads `/input/<id>.in`
(or `$MAKEFUN_INPUT_DIR`), writes `/output/<id>.out`
(or `$MAKEFUN_OUTPUT_DIR`).

## How it solves

- The three patterns are pure ASCII and a match can never contain a
  non-ASCII character, so the log is read as latin1: one byte becomes
  one code unit, `\b` and the character classes behave exactly as on
  the decoded UTF-8 text, and writing latin1 back restores every
  untouched byte — no UTF-8 decode/encode pass over megabytes.
- Keys and cards use the brief's own regexes as global replaces.
- Emails are the expensive pass as a global regex (backtracking over
  long word-like runs cost ~40x the other passes on the practice
  log). Every email match contains an `@` and starts at the start of
  the local-part run before it, so the program jumps `@` to `@` with
  `indexOf`, walks back over the local run, and lets a sticky copy
  of the brief's pattern decide the match and its end. Identical
  results to the global replace — verified on every public example
  and thousands of fuzzed inputs against the three-regex reference,
  including keys inside emails, cards after emails, and multi-byte
  characters.
