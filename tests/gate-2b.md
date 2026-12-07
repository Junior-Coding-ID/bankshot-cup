# GATE 2B — Match Loop + 20 Simulasi Headless — 8 Des 2026 01:26 WIB

## Verdict: PASS

## Bukti
- tests/match.test.js: 20 simulasi headless (seed 1–20, AI vs AI) semua mencapai full-time, tanpa NaN, tanpa deadlock, bola tetap di arena.
- Agregat 100 match (2 varian kickoff): gol R 219 vs E 181 (RIVET kickoff) dan R 202 vs E 211 (EMBER kickoff) — simetris dalam noise; tembakan R 1134 vs E 1061 dan R 1056 vs E 1211 — seimbang.
- Rata-rata 4,0 gol/match gabungan, ~22 tembakan/match, konversi ~19%, bank pass ~38% umpan, intersepsi ~21/match, completion umpan ~86%.
- Rematch: skor 0–0, jam 150 dtk, fase kickoff — terverifikasi.
- Stamina memengaruhi gameplay (tes unit stepPlayers) + first-touch knock-on pada penerima lelah.

## TITIK KEPUTUSAN P2 — 5v5: DIPOTONG (DEFAULT)
- 4v4 DIKUNCI permanen sampai submit. Alasan: 4v4 sudah seimbang (agregat 100 match simetris), padat di 768×480, dan semua gate hijau; 5v5 butuh 1–1,5 jam tuning AI tambahan tanpa bukti akan menaikkan skor juri. Tidak ada cabang eksperimen 5v5 yang dibuka.
