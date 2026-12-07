# GATE 2 — Bank Pass + AI — 8 Des 2026 01:26 WIB

## Verdict: PASS

## Bukti
- tests/ai.test.js: 3/3 fixture groups lolos (≥8/10 tiap grup):
  - DIRECT di jalur terbuka: ≥8/10.
  - BANK saat jalur direct diblokir defender di segmen: ≥8/10.
  - Tolak bank pass ke penerima yang dijaga ketat: ≥8/10.
- Utilitas U = 40S + 25P + 15R + 10A − 10T (S biner aman + penalti lane-pressure 0,6 bila defender < 50 u dari segmen direct; P = progres jarak ke gawang; R = ruang relatif terhadap carrier; A = potensi tembak penerima).
- BANK dipilih hanya bila DIRECT tidak aman atau U_bank ≥ U_direct + 8 (diuji di decideCarrierAction).
- Agregat 100 match (aiControlsHome): bank pass 38% dari semua umpan selesai — signature mechanic hidup, bukan gimmick.

## Catatan tuning
- R (room) diubah dari absolut ke relatif terhadap carrier — umpan menyamping yang aman tidak lagi mengalahkan progres.
- A diubah ke potensi tembak penerima (1 − jarak-ke-gawang/380) — umpan mundur tidak lagi dapat nilai A.
- Dribble U dipangkas (maks 20) supaya tidak mengalahkan tembakan.
- Shoot-preference rule: tembakan on-target dari < 340 u dengan keeper terbuka > 0,25 mengalahkan umpan yang tidak progresif (progress < 0,4).
