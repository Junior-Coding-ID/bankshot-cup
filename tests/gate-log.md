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
