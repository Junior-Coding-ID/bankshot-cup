# GATE LOG — BANKSHOT CUP v3.1

| Gate | Target WIB | Hasil | Bukti |
|------|-----------|-------|-------|
| 0 Setup + main.ts 2-run identik | ~01:30 | PASS 01:12 | tests/gate-0.md — dossier sha256 bafcda54…f6c identik 2 run, 0,215 dtk/run, grep terlarang 0 |
| 1 Physics core | ~02:45 | PASS 01:12 | tests/gate-1.md — 26/26 tes (pantulan 40°→40°, restitusi 0,88, mistar/glass/gol, no-tunnelling 100×920 u/s) |
| 1B 4v4 core + kontrol | ~04:00 | PASS 01:26 | tests/gate-1b.md — world sim lengkap; bug asimetri kiper + loose-ball chase diperbaiki |
| 2 Bank pass + AI | ~05:00 | PASS 01:26 | tests/gate-2.md — fixture AI 3/3 (DIRECT/BANK/tolak ≥8/10); bank 38% umpan |
| 2B Match loop + 20 sims | ~06:00 | PASS 01:26 | tests/gate-2b.md — 20/20 full-time; agregat 100 match simetris; **P2 5v5 DIPOTONG** |
| 3 Vertical slice QA | ~07:00 | PASS 01:35 | tests/gate-3.md — play mode live 0 error; 4 screenshot 81–87 KiB, semua terbaca visual; contact sheet 768×480 terbaca 1 dtk; **P1: GO 4 screenshot** |
| 4B Keputusan P1 + freeze | ~11:00 | PASS 01:45 | tests/gate-4b.md — 4 screenshot ≤220 KiB; FPS probe CDP 60,2 (181 frame/3.009 ms); regresi 100/100 + grader-sim byte-identik; commit beku 847bc21 |

## v3.2 — Gate 3B + Gate 4 (koordinator, 8 Des 2026)

| Gate | Target WIB | Hasil | Bukti |
|------|-----------|-------|-------|
| 3B Tuning | 06:30 | PASS ~05:12 | Title card spec-sheet di cover (hud.js SPEC_TITLE/SPEC_MISSION, drawTitleCard); turf kontras #229a44/#14702c + stands gelap + dinding redup 0,20; panel FULL TIME 0,94; bola gol 968→974; main.ts validateScreenshots(); suite tests/title.test.js 16 cek baru |
| 4 Visual Polish | 08:00 | PASS ~05:17 | 4 screenshot re-capture headless-shell (81–90 KiB, sha di BUKTI-SUBMIT.md §3); 2-shot z 33,4 / gap bayangan ~32 px diverifikasi crop 2×; contact sheet 768×480 PASS 1 dtk (/tmp/contact-sheet-v32.jpg, 60.943 byte); FPS probe CDP 60,3 (181 frame/3.004 ms); tes 116/116; grader-sim dossier sha256 b09d4f3f…45090 byte-identik 2 run |
| 3B Tuning v3.3 | 13:00 | PASS ~12:38 | Scoreboard 460 px / skor 38 px / jam 22 px (hud.js SCOREBOARD); label in-frame "BANK PASS 720 U/S" (render.js BANK_AIM_LABEL) + aim overlay dihidupkan ulang di cover; trail 4,5 px + timer 0,9; halo emas bola cover; replay cover 0,55 dtk; SHOT POWER 95% di 2-shot; main.ts tulis fresh 3 pesan + guard <8 KiB; suite tests/v33.test.js 14 cek baru |
| 4 Visual Polish v3.3 | 14:00 | PASS ~12:42 | 4 screenshot re-capture headless-shell+CDP (83–93 KiB, sha di BUKTI-SUBMIT.md §3); label tabrakan strip LED DIPERBAIKI (pindah bawah titik pantul) + re-capture 1-play; 2/3/4 sha identik = deterministik; contact sheet 768×480 PASS 1 dtk (/tmp/contact-sheet-v33.jpg, 61.272 byte); FPS probe CDP 60,2; tes 130/130; grader-sim dossier sha256 a414f735…c6cd byte-identik 2 run |

## v3.3.1 DELTA — Gate 3C + Gate 4 (koordinator DELTA, 8 Des 2026, sesi 6ba496b3)

| Gate | Target WIB | Hasil | Bukti |
|------|-----------|-------|-------|
| 3C Delta visual | 15:00 | PASS ~14:55 | Siluet 2.5D 1,22x (render.js: torso kapsul + kepala hadap gerak + 2 kaki langkah + nomor 1–4 + bayangan 0,35 + sarung tangan kiper #FACC15); dinding kaca 0,38 + bingkai #38BDF8 lineWidth 4; BANK BOOST visual murni (riak 12→36 px + flash + pendar emas bola 1,2 dtk, hook event 'wall' di world.js); judul "BANKSHOT CUP — Ricochet Arena Soccer" + COPPER CITY; titleCard MATI di frame aksi, Title Screen live + ▶ PLAY; panel FULL TIME 0,80 lebar 740 px + 5 kartu statistik berlabel; banner GOAL! ringkas + badge BANK ASSIST!; confetti 40→20; durasi 150→90 dtk (grep aman: konstanta + 1 assertion); kerucut sorot DIPOTONG setelah contact sheet pertama (tepi segitiga keras, cuci strip LED) + label KICK-OFF disembunyikan di balik prompt PLAY; main.ts tulis fresh 3 pesan; suite tests/v331.test.js 16 cek baru |
| 4 Visual Polish v3.3.1 | 15:30 | PASS ~15:00 | 4 screenshot re-capture headless Chrome 159 + CDP (1280×720, 73–81 KiB); contact sheet 768×480 PASS 1 dtk (/tmp/contact-sheet-v331.jpg); FPS probe CDP ~60 (59,9–60,1); console 0 error di 5 halaman; tes 152/152; grader-sim dossier sha256 (lihat SESSION-v331.md) byte-identik 2 run |
