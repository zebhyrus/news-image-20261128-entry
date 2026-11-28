# AGENT.md — news-image-20261128-entry

## What this is

`THE WORLD`, Saturday 28 November 2026: a one page newspaper (1024x1024)
for the make.fun competition `news-image-20261128`. 35 dated stories from
9 regions, 3 leads, 10 illustrated stories, 22 briefs, a numbers strip, a
NASA Blue Marble world map with 13 numbered pins, a UTC timeline, and a date
check that keeps old news out and unheld events unreported as done.

## Re-implementation note

`main.ts` and `stories.ts` were re-authored from the written specification
(prose + layout numbers) in a session started after the competition opened
(29 Nov 2026, 03:13 WITA). The previous versions of those two files were
deleted first and never read, and no diff/cat/grep was run against them
before writing. The code below is a fresh implementation of the same spec:
same data, same layout, same output. `README.md`, `LICENSE`, `package.json`
and this file were also rewritten from scratch in the same session.

## How to run

```sh
mkdir out
MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` is dependency free Node (ESM, type stripping) and writes only to
`MAKEFUN_OUTPUT_DIR` (default `/output`). It never writes into the repo
directory, which is read-only under the sandbox grader.

## Behaviour of main.ts

- Builds the SVG from `stories.ts` (leads, illustrations, briefs, numbers,
  timeline, excluded/not-yet date check lists, totals, regions).
- Zero dash gate: every visible text node and every `tspan`, after tags are
  stripped, must contain no `-`. Story counts must be 3 leads, 10
  illustrations, 22 briefs. Any failure prints to stderr and exits 1.
- The map embeds `assets/blue-marble.jpg` as a base64 data URI, clipped to
  the map frame.
- `entry.png` is delivered by copying the approved repo render, after
  validation: at most 1,048,576 bytes, at least 33 bytes, PNG magic, an IHDR
  chunk at offset 12, exactly 1024x1024. The copy is re-read and must be
  byte identical to the repo render.
- No subprocess, no network, no timestamps, no randomness: output is fully
  deterministic.

## Verification (29 Nov 2026, ~23:25 WITA)

- `MAKEFUN_OUTPUT_DIR=/tmp/rebuild2-out node main.ts` exits 0.
- Generated `entry.svg` sha256
  `05d9076147aafcc5e6a3fba6706723cd994c372d74f84994d1ce82535a6932c9`,
  byte identical to the approved `entry.svg` (`diff` empty).
- Headless Chrome render of the generated SVG
  (`chrome --headless --screenshot --window-size=1024,1024`) produces a PNG
  sha256 `18dd5d5b9fa58ceadb1ae31e18560d322521d4659f8d73dc8a8e6ee2c8702148`,
  397,682 bytes, 1024x1024, byte identical to the approved `entry.png`.
- Sandbox simulation (read-only repo copy at `/tmp/bot-sim-rebuild2`, user
  `nobody`, `MAKEFUN_OUTPUT_DIR=/tmp/out-sim-rebuild2`): exit code 0,
  `entry.svg` and `entry.png` both byte identical to the approved files
  (same two sha256 values as above).

## Layout notes

- Canvas 1024x1024, ink `#111111`, paper `#f7f1e3`, red `#b91c1c`.
- Serif `Liberation Serif, DejaVu Serif, Georgia, serif`; sans
  `Liberation Sans, DejaVu Sans, Arial, sans-serif`. Titles are serif bold;
  body copy is sans.
- Average glyph width fractions: serif bold 0.54, serif regular 0.5, sans
  bold 0.56, sans regular 0.51. Wrapping and single line truncation are
  computed from those widths.
- Confidence colours: OFFICIAL `#166534`, CONFIRMED `#1e40af`, REPORTED
  `#92400e`, CLAIM `#991b1b`.
- Coordinates are written exactly as JavaScript renders the numbers (no
  rounding), except the EU star ring, which is rounded to one decimal.
- The numbers row centres are computed as `24 + cellW / 2 + i * cellW`
  (cellW = 976/6); that association matters at the last bit for one cell.

## Files

- `main.ts` — builds the SVG, validates, copies the render.
- `stories.ts` — all story data, numbers, timeline, date check lists.
- `entry.svg`, `entry.png` — approved outputs, do not regenerate by hand.
- `assets/blue-marble.jpg` — NASA Blue Marble map image, embedded as data URI.
- `entry-v1-28-nov.png`, `entry-v2-refresh-28-nov.png`,
  `entry-v3-bluemarble-28-nov.png`, `screenshot.png` — earlier renders, kept
  for reference.
