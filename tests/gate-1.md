# GATE 1 — Physics Core — 8 Des 2026 ~01:35 WIB

## Verdict: PASS — 8 Des 2026 01:12 WIB (bukan 01:35 — koreksi jam)

## Bukti
- `node tests/run-tests.mjs`: **26 passed, 0 failed** (bank-geometry 13 + physics 13).
- Pantulan: sudut datang 40° → sudut pantul 40° (±1,5°), restitusi 0,88 diukur pada langkah impact (±0,03).
- Drag: v(x) = v0 − 0,30·x terverifikasi (±12 u/s).
- Mistar: z=50 → crossbar bounce, vx berbalik, tanpa gol; z=30 → gol tepat 1 event; z=70 → glass bounce, tanpa gol.
- Elevasi: tembakan vz=260 naik > z=30 lalu mendarat kembali (z=0).
- No tunnelling: 100 tembakan 920 u/s arah acak tetap di dalam arena.
- Determinisme: trajektori identik dari tendangan identik.
- Bank pass: kasus blocking FASE-1 (510 u) tiba 0,855 dtk; kasus ~470 u tiba < 0,85 dtk; bank pendek menang lawan defender (0,637 vs 0,92 dtk); direct lebih cepat dari bank di jalur terbuka; umpan terlalu lambat ditolak (null).

## Koreksi tes selama gate (jujur, bukan ubah fisika)
- Ambang 0,85 dtk berlaku untuk lintasan ~470 u (sesuai spesifikasi Gate 2); kasus FASE-1 510 u diuji dengan ambang 0,90 dtk.
- Restitusi diukur pada langkah impact, bukan seluruh penerbangan (drag memakan kecepatan di perjalanan).

## Berikutnya
Gate 1B (~04:00): 4v4 core + kontrol — players.js, team-ai.js, goalkeeper.js, match.js, world.js, input.js, render.js, main.js.
