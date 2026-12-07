# Gate 3 — Vertical slice QA

**Waktu:** 8 Des 2026 ~01:35 WIB (target ~07:00 — jauh lebih cepat dari jadwal)
**Verdict:** PASS

## Yang diuji

1. **Play mode live di headless Chrome** — `http://localhost:8080/` dimuat dengan
   `--virtual-time-budget=5000 --screenshot`:
   - Game jalan: scoreboard 0–0, jam 02:30, label KICK-OFF, formasi awal,
     pemain aktif (cincin emas + stamina bar) di tengah bersama bola.
   - Console: 0 error (`--enable-logging=stderr`, grep Uncaught/CONSOLE = kosong).
   - Bukti: `/tmp/play-live.png` (90.606 byte).
2. **4 screenshot final** (dari replay deterministik `?shot=...&seed=1`, JPEG q0.85):
   - `1-play.jpg` 82.785 byte — COVER: 1–1, 01:14, bank pass usai pantul dinding
     (garis emas putus-putus passer → bounce → receiver), defender pressing
     45 u dari passer, bola ber-halo emas tepat usai bounce.
   - `2-shot.jpg` 81.864 byte — tembakan melambung: bola pitch (881,223) z 33,4,
     kecepatan 823 u/s, terpisah dari bayangan (garis penghubung emas), kiper
     SAVE + diving (elips hijau horizontal) ke sudut atas.
   - `3-goal.jpg` 85.591 byte — 2–1, 00:42, banner GOAL! + RIVET FC, bola di
     jaring, confetti, kiper diving di dalam gawang, scorer (#4 cincin emas)
     di dekat gawang.
   - `4-end.jpg` 86.880 byte — 00:00, panel FULL TIME 3–1 RIVET FC WINS +
     statistik nyata (PASSES 43/44, BANK 25/15, SHOTS 12/6, SAVES 5/11,
     INTERCEPTIONS 10/6) + "Press R — REMATCH" tanpa tumpang-tindih.
   - Semua 1280×720, semua ≤220 KiB target (keras ≤256 KiB).
3. **Contact sheet 768×480** (cover besar di atas, 3 kecil di bawah, PIL):
   - Terbaca dalam 1 detik tanpa zoom: lapangan, 2 gawang, 2 tim, bola +
     jalur bank pass, scoreboard 1–1 01:14. Thumbnail goal (banner GOAL!)
     dan end (panel FULL TIME) terbaca.
   - Bukti: `/tmp/contact-sheet.jpg` (57.615 byte).
4. **Test suite:** 100/100 lolos (`node tests/run-tests.mjs`).

## Perbaikan yang masuk di gate ini

- Crowd dots: radius 3,2 → 2,2, palet salmon terang → 8 warna gelap redup,
  jumlah 660 → 450. (Sebelumnya mendominasi stands seperti noise.)
- Bola: radius 8 → 9 + halo emas saat kecepatan > 400 u/s.
- Kiper diving: lingkaran berputar (tak terbaca) → elips memanjang sepanjang
  vektor dive (terbaca jelas sebagai dive).
- `composePlay`: tangkapan bank pass emergen (sering scrum di tengah) → layout
  blocking FASE-1 deterministik (passer 300,180; presser 345,180; blocker
  500,170; receiver 680,160) dieksekusi solver + fungsi pass asli.
- `composeShot`: geometri baru (shooter 620,330 → sudut atas 960,190, power
  0,95, step 0,30 dtk) — sebelumnya bola tertutup kiper.
- Panel FULL TIME: baris statistik rapat 24 px + REMATCH tumpang-tindih →
  spasi 22 px, REMATCH di cy+138. Hints bawah disembunyikan saat fulltime.
- `shots.js`: fungsi `findCarrierWithMate` tak terpakai dihapus; import
  `decideCarrierAction` tak terpakai dihapus.

## Yang dipotong / ditunda

- Tidak ada. 4 screenshot (bukan fallback 3) — 2-shot bersih setelah perbaikan.
- Pengukuran FPS ≥58 di browser nyata: tidak bisa diukur dari headless secara
  langsung; biaya render trivial (satu canvas, ~500 draw call, tanpa gambar) —
  verifikasi FPS diserahkan ke koordinator di browser nyata (Gate 4B).

## Keputusan

- **P1 (4 vs 3 screenshot): GO 4 screenshot** — semua bersih, semua ≤220 KiB.
- README.md + LICENSE MIT ditulis (3 badge live, tanpa tempel brief verbatim).
