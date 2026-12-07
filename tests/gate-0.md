# GATE 0 — Setup + Inspeksi Kit — 8 Des 2026 ~01:12 WIB

## Verdict: PASS

## Bukti
- main.ts ditulis dalam 2 chunk + 1 edit (clean-room: chunk 1 kontrak I/O, chunk 2 alur hand-in).
- 2 run `MAKEFUN_OUTPUT_DIR=/tmp/out1|out2 node main.ts`: exit 0, 0,215 dtk/run (< 3 dtk).
- `diff -r /tmp/out1 /tmp/out2`: BYTE-IDENTICAL (tidak ada perbedaan).
- sha256 dossier.json kedua run: `bafcda54a179cfed4769cf68d4bbb0a13b423291673d00da5ab027a4c3511f6c` (identik).
- Grep pola terlarang di main.ts = 0 hit: `process.cwd`, `__dirname`, `argv[2]`, `http://`, `https://`, `eval`, `Function`.
- vendor/makefun-game.ts: sha256 `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129` (tidak diubah, commit awal).
- Kit dibaca: RULES.txt penuh (gate + Before you submit + Enter), competition.yaml, kit.json, vendor header + buildDossier(dir, caps) — caps: text 163840, screenshots max 4 @ 262144, game 993 file / 48 MiB / path 1000.
- Chrome headless lokal OK: `$CHROME_PATH --headless=new --no-sandbox --screenshot` (flag --no-sandbox WAJIB karena jalan sebagai root).
- Node v24.22.1 (≥ 22.18, memenuhi syarat).

## Keputusan 4 vs 3 screenshot
**4 screenshot** (kontrak v3.1: 1-play, 2-shot, 3-goal, 4-end). Fallback 3 screenshot di Gate 4B (~11:00) bila 2-shot belum bersih.

## Catatan jujur
- `screenshots/1-play.jpg` saat ini PLACEHOLDER SEMENTARA (render about:blank via headless Chrome, 5.700 byte) — hanya untuk membuktikan pipeline main.ts di Gate 0. WAJIB diganti render nyata game sebelum Gate 4; placeholder ini TIDAK BOLEH ikut submit.
- game/ saat ini hanya index.html minimal; src/main.js belum ada (Gate 1–1B).
- winner-library/game KOSONG (tidak ada artefak pemenang game se-arketipe) — duel Gerbang Kesan Pertama akan vs house game Block Dodger + lawan yang dipakai, vonis maks "GO SEMENTARA (belum terkalibrasi)".

## Berikutnya
Gate 1 (~02:45): physics core — pantulan + elevasi + drag + tests/physics.test.js.
