# GATE 1B — 4v4 Core + Kontrol — 8 Des 2026 01:26 WIB

## Verdict: PASS

## Bukti
- world.js: 8 pemain (3 outfield + 1 kiper per tim), RIVET vs EMBER, kickoff, live, goal-reset 1,5 dtk, full-time, rematch.
- Kontrol manusia di world.js handleHumanInput: WASD gerak, Shift sprint, mouse aim, LMB charge→shoot (power→elevasi vz distance-aware), RMB direct pass (snap ke rekan terdekat arah aim), Space kontekstual (tahan = Bank Aim Preview saat kuasai bola; Press/Tackle saat bertahan), Q ganti pemain, R rematch saat full-time.
- Stamina: drain sprint 22/dtk, pressing 12/dtk, tackle cost 8, recovery 14/dtk (delay 0,6 dtk), ambang lelah 25 — terverifikasi tes unit (sprint non-stop < 40 dalam 30 dtk).
- Kiper 4 state (GUARD/TRACK/SAVE/DISTRIBUTE), reaksi 180 ms, dive 300 u/s (speedBoost 1,9), catch < 420 u/s, parry ≥ 420 u/s.
- Anti-stuck sudut: bola < 45 u dari sudut + ≥2 pemain > 0,6 dtk → bank escape/clearance otomatis (match.js stepAntiStuck).

## Bug ditemukan & diperbaiki dalam gate ini
- Tembakan AI melambung melewati mistar (vz tetap 80–260 tak peduli jarak) → vz kini distance-aware (tiba di garis z ≈ 8+30·power ≤ 42).
- Kiper EMBER tidak pernah menggeser guardY (t negatif karena rumus (ball.x − ownGoalX)/960 tanpa abs) → asimetri gol 3:1 → diperbaiki dengan Math.abs; agregat 100 match kini seimbang (R 219 vs E 181 / R 202 vs E 211).
- Tidak ada yang mengejar bola lepas (FREE 71–85% waktu) → loose-ball chase + receiver tracking tiap step.
- Knockon storm (badai knock-on di tengah karena semua pemain lelah) → first-touch threshold 600 u/s + grace period no-touch 0,25 dtk + presser/receiver sprint hanya bila jauh.
