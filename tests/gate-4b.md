# Gate 4B — Keputusan P1 + freeze

**Waktu:** 8 Des 2026 ~01:45 WIB (target ~11:00 — jauh lebih cepat dari jadwal)
**Verdict:** PASS — FREEZE

## Keputusan P1: 4 vs 3 screenshot — GO 4

Semua 4 screenshot bersih setelah perbaikan Gate 3 (geometri 2-shot + elips dive
kiper + crowd redup + panel full-time). Tidak ada alasan memakai fallback 3.

| File | Ukuran | Kontrak |
|------|--------|---------|
| `screenshots/1-play.jpg` | 82.785 byte | 1–1, 01:14, bank pass usai pantul dinding, defender pressing 45 u |
| `screenshots/2-shot.jpg` | 81.864 byte | Tembakan melambung z 33,4, kiper dive, bola terpisah dari bayangan |
| `screenshots/3-goal.jpg` | 85.591 byte | 2–1, 00:42, bola di jaring + banner GOAL! + confetti |
| `screenshots/4-end.jpg` | 86.880 byte | 00:00, panel FULL TIME + statistik nyata + REMATCH |

Semua 1280×720, semua ≤220 KiB target (keras ≤256 KiB).

## FPS

Probe CDP headless Chrome pada halaman play mode live: **181 frame / 3.009 ms =
60,2 FPS** (skrip `/tmp/fps-probe.mjs`). Ambang Gate 4B ≥58 FPS: **lolos**.
Render: satu canvas, ~500 draw call, tanpa aset gambar — biaya per frame trivial.

## Freeze + regresi (Gate 5, dimajukan — tidak ada perubahan sejak Gate 3)

- Commit beku: `847bc21` (Gate 3 + BUKTI-SUBMIT.md).
- `node tests/run-tests.mjs`: **100/100 lolos**.
- Grader-sim: 2 run terisolasi dari salinan read-only byte-identik
  (dossier sha256 `f46c72840fb91f560dc429d9728e327b1344c56e7be5e1c29a081cc3c3287e19`).
- Play mode live: 0 console error (Gate 3).
- Tidak ada perubahan kode setelah commit beku kecuali file gate ini.

## Yang diserahkan ke koordinator

- Calibration Submit v1 (Gate 3) — koordinator.
- Grep leaderboard/entries API untuk "BANKSHOT CUP" — koordinator (web: 0 hit).
- Verifikasi `created_at` repo via API GitHub saat push — koordinator
  (repo dibuat 01:04 WIB; eligible ~03:04 WIB; submit ≥11:00 WIB aman).
- Submit final — koordinator (bagian pasca-submit di BUKTI-SUBMIT.md kosong).
- FPS di browser nyata — probe headless 60,2 FPS; verifikasi ulang di browser
  nyata bila sempat.
