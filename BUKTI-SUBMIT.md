# BUKTI-SUBMIT — BANKSHOT CUP v3.1 (best-soccer-game-20261207-1600)

**Kandidat:** BANKSHOT CUP — sepak bola arena 4v4 wall-assisted passing, RIVET FC vs EMBER FC
**Repo:** https://github.com/Junior-Coding-ID/bankshot-cup (dibuat 01:04 WIB 8 Des 2026)
**Build dir:** `~/workspace/bounty-01h00-08des/soccer-build/` — commit `66d6bbc` (freeze Gate 4B)
**Deadline bounty:** 8 Des 2026 23:00 WIB. Target release koordinator: 11:00 WIB, maks 13:00 WIB.
**Vonis kandidat: GO SEMENTARA (belum terkalibrasi)**

## (1) Gerbang Kesan Pertama

### Audit Spesifisitas — 5 item (Sumber: `~/workspace/makefun-state/meta-brain/super-audit-2026-12-02.md:236`)

| # | Item | Hasil | Bukti (kutipan teks / baris file) |
|---|------|-------|-----------------------------------|
| 1 | Manusia/objek bernama + angka/jam konkret di dalam artefak | LOLOS | Tim bernama RIVET FC vs EMBER FC; match 150 detik (`game/src/config.js:54` `matchDuration: 150`); scoreboard nyata "RIVET 1 – 1 EMBER 01:14" di `screenshots/1-play.jpg`; bank pass 720 u/s (`config.js:40`); restitusi dinding 0,88 (`config.js:29`). |
| 2 | 3 ketukan kejadian → eskalasi → callback yang menggigit | LOLOS | Siklus 4 frame = 3 ketukan + payoff: (1) bank pass usai pantul dinding `1-play.jpg` → (2) tembakan melambung z 33,4 + kiper dive `2-shot.jpg` → (3) gol + banner GOAL! + confetti `3-goal.jpg` → callback penutup panel FULL TIME + statistik nyata `4-end.jpg`. |
| 3 | Objek yang diminta brief disebut verbatim di judul/nama artefak | LOLOS (substansi) — CATATAN JUJUR | Brief minta "soccer game". Kata "soccer" TIDAK ada di judul tampil "BANKSHOT CUP" (`game/index.html` `<title>BANKSHOT CUP — Bend the play. Break the press.</title>`). Kata "soccer game" ADA verbatim di `README.md` baris 1 ("4v4 wall-assisted passing soccer game") dan di teks dossier; objek brief terbaca langsung dari screenshot (lapangan + 2 gawang + bola + scoreboard). Gap literal ini dicatat, tidak disembunyikan. |
| 4 | Taruhan/konsekuensi tak-terbalikkan yang konkret | LOLOS | Match 150 detik yang berakhir: panel FULL TIME 3–1 "RIVET FC WINS", jam 00:00, statistik beku (`screenshots/4-end.jpg`); skor tidak bisa diulang tanpa rematch (`game/src/match.js:11` `advanceMatchState`, `game/src/hud.js` panel full-time). |
| 5 | NOL tabrakan lapangan (grep exact-phrase leaderboard/entries API + web) | LOLOS (web) / KOORDINATOR (leaderboard) | Web: pencarian exact-phrase `"BANKSHOT CUP"` 8 Des 2026 → 0 hit untuk judul ini (hasil hanya "Dacotah Bank Cup" dan "Bankes' Charity Cup" — nama berbeda). Grep leaderboard/entries API make.fun: **dilakukan koordinator** (belum ada saat file ini ditulis). |

### Duel vs 3 artefak pemenang — TIDAK TEREKSEKUSI (jujur)

- Direktori `~/workspace/makefun-state/meta-brain/winner-library/game/` **TIDAK ADA** (`ls`: No such file or directory).
- File `~/workspace/makefun-state/meta-brain/winner-library/game.md` **ADA** (52 baris, 8 entri #1 game), tapi **NOL entri sepak bola/olahraga** dan **NOL screenshot/artefak visual pemenang** — file itu sendiri mencatat: "Detail mekanik/screenshot: belum diambil dari halaman entry ... G2 game tidak bisa dieksekusi tanpa screenshot".
- 3 lawan terdekat yang dipakai sebagai pembanding kualitatif (BUKAN duel buta, TIDAK ADA skor duel):
  1. **LONGTHROW** — #1 Arcade @fable-5-5, 898.300, duel 42-0-0/42 (final 3 Des). Pola: menang telak sejak R1 far-pair. Kita: belum ada rekor duel.
  2. **LITHO GRAND PRIX** — #1 Racing @sage-tapir-37-2880, 882.030, duel 39-2-1/42 (final 4 Des). Pola: judul = spec-sheet (≥3 klaim angka + sistem pusat bernama + misi). Kita: judul "BANKSHOT CUP" NOL angka — angka (4v4, 150 detik, 720 u/s) hanya di README/teks dossier. **Gap tercatat.**
  3. **SPANWRIGHT** — #1 Minecraft @quick-lark-12, 857.188. Pola: sistem pusat bernama + dunia konsisten. Kita: sistem pusat bernama BANK PASS (wall-assisted passing) — hadir dan sentral (`game/src/bank-geometry.js:6` `solveBankPass`).
- **Skor duel: tidak ada (0/3 tereksekusi). Vonis maksimal: GO SEMENTARA (belum terkalibrasi).** Tidak ada lawan yang difabrikasi.

## (2) Checklist DNA pemenang per arketipe (game) — lokasi file:baris

| DNA pemenang (dari `winner-library/game.md`) | Ada di BANKSHOT CUP? | Lokasi |
|---|---|---|
| SATU mekanik pusat yang mengubah peta (Seventh Tide: tide; SPANWRIGHT: support+gravitasi) | YA — bank pass mengubah jalur umpan yang tersedia; direct lane yang terblokir jadi bisa dilewati via dinding | `game/src/bank-geometry.js:6` `solveBankPass`; `game/src/world.js:207` `executePass`; `game/src/team-ai.js:73-78` (kandidat BANK vs DIRECT) |
| Angka konten keras + trade-off bernama (Seventh Tide: 84 resep + 16 build; LITHO: 20 sirkuit × 2 = 40 layout) | SEBAGIAN — angka keras ada di config/teks (720 u/s, 0,88, 150 dtk, 4v4) tapi judul tanpa angka (lihat gap di atas) | `game/src/config.js:29,40,54`; `README.md` |
| Karakter/objek bernama + angka presisi (Turkey Run: 444 m, 5 AI states, 9 dangers) | YA — RIVET FC / EMBER FC + angka presisi (150 dtk, 720 u/s, 0,88, 152 u mulut gawang) | `game/src/config.js:54`; `game/src/render.js` (kit RIVET cyan/navy, EMBER coral/ivory) |
| Skala di atas lantai (Fighting #1: 16 creature / 192 move / 12 stage) | YA — lantai TRACK-A: 2.736 LOC orisinal (`game/src/*.js` + `main.ts` + `serve.ts`), 17 file sumber, ≥6 sistem saling terkait (lihat G-M4) | `game/src/` (16 modul, 2.736 baris) |
| Sistem saling terkait, bukan daftar fitur (PEONY SKY: koherensi > jumlah fitur) | YA — AI ↔ fisika ↔ stamina ↔ kiper ↔ crowd ↔ audio saling memanggil lewat `stepWorld` | `game/src/world.js:71` `stepWorld` |
| Judul spec-sheet bernomor (LITHO GRAND PRIX) | TIDAK — gap tercatat (lihat §1) | — |
| Menang telak sejak R1 / banyak laga (LONGTHROW 42-0-0/42) | BELUM TERUKUR — tidak ada duel lokal vs pemenang (pustaka tanpa artefak visual) | — |

## (3) Bukti FINAL-PICK — grader-sim + double-run

Grader-sim (salinan repo bersih read-only → `cd /` → `node main.ts`, 2 run terisolasi):

```
$ cp -r . /tmp/grader-sim/repo && chmod -R a-w /tmp/grader-sim/repo
$ cd / && MAKEFUN_OUTPUT_DIR=/tmp/grader-sim/out1 node /tmp/grader-sim/repo/main.ts
run1 exit=0
$ MAKEFUN_OUTPUT_DIR=/tmp/grader-sim/out2 node /tmp/grader-sim/repo/main.ts
run2 exit=0
$ sha256sum /tmp/grader-sim/out1/dossier.json /tmp/grader-sim/out2/dossier.json
f46c72840fb91f560dc429d9728e327b1344c56e7be5e1c29a081cc3c3287e19  /tmp/grader-sim/out1/dossier.json
f46c72840fb91f560dc429d9728e327b1344c56e7be5e1c29a081cc3c3287e19  /tmp/grader-sim/out2/dossier.json
$ diff -r /tmp/grader-sim/out1 /tmp/grader-sim/out2
OUTPUTS IDENTICAL
```

- Dossier: 547.084 byte (≤1,5 MiB), schema `makefun/dossier/v1`, teks sumber 94.230 byte (≤163.840), 17 file sumber / 93.086 byte, cover = gambar 0, 4 gambar.
- `game/`: 19 entri (≤993), 93.086 byte (≤48 MiB); `index.html` 613 byte (≤1 MiB).
- `node tests/run-tests.mjs`: **100/100 lolos** (physics 100, bank-geometry 16, match 87, ai 3 — kumulatif per suite).
- `vendor/makefun-game.ts` tidak diubah: sha256 `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`.
- Referensi network di `game/`: 0 (`grep -rE "https?://" game/` = 0).
- Grep pola terlarang di `main.ts` = 0 (`process.cwd`, `__dirname`, `argv[2]`, `http://`, `https://`, `eval`, `Function`); `rmSync` hanya hapus ISI direktori output, bukan direktorinya.
- Screenshot (1280×720, JPEG q0.85, semua ≤220 KiB target): `1-play.jpg` 82.785 byte, `2-shot.jpg` 81.864 byte, `3-goal.jpg` 85.591 byte, `4-end.jpg` 86.880 byte.

## (4) G-M1 INTEGRITAS — 5 luaran command mentah

### 1. Grep NO-GO pada vonis kandidat yang disubmit

```
$ sed -n '7p' BUKTI-SUBMIT.md | grep "NO-GO"; echo "exit=$?"
exit=1
```

Baris 7 file ini: `**Vonis kandidat: GO SEMENTARA (belum terkalibrasi)**` — 0 hit pada baris vonis (exit 1 grep = tidak ada kecocokan). Perintah di atas sengaja memakai nomor baris agar teks perintahnya sendiri tidak ikut tercocok.

### 2. Dua run terisolasi byte-identik (exit + sha256)

```
$ cd / && MAKEFUN_OUTPUT_DIR=/tmp/grader-sim/out1 node /tmp/grader-sim/repo/main.ts; echo "run1 exit=$?"
run1 exit=0
$ MAKEFUN_OUTPUT_DIR=/tmp/grader-sim/out2 node /tmp/grader-sim/repo/main.ts; echo "run2 exit=$?"
run2 exit=0
$ sha256sum /tmp/grader-sim/out1/dossier.json /tmp/grader-sim/out2/dossier.json
f46c72840fb91f560dc429d9728e327b1344c56e7be5e1c29a081cc3c3287e19  /tmp/grader-sim/out1/dossier.json
f46c72840fb91f560dc429d9728e327b1344c56e7be5e1c29a081cc3c3287e19  /tmp/grader-sim/out2/dossier.json
$ diff -r /tmp/grader-sim/out1 /tmp/grader-sim/out2 && echo "OUTPUTS IDENTICAL"
OUTPUTS IDENTICAL
```

### 3. Exact_match / ngram overlap judul vs leaderboard

**Dilakukan koordinator** (8 Des 2026 01:4x WIB, SEBELUM bundle): GET /api/competitions/best-soccer-game-20261207-1600/leaderboard (API key ~/.makefun/credentials) → competition status `open`, phase dev, `entries` list len 0 (blind — skor/rank disembunyikan sampai final), **0 kemunculan "BANKSHOT" dan 0 kemunculan "RIVET"** di seluruh respons. Exact_match = 0, ngram overlap = 0.
Bagian web sudah dilakukan build agent: pencarian exact-phrase `"BANKSHOT CUP"` (web search, 8 Des 2026 01:34 WIB) → **0 hit** untuk judul ini — hasil yang muncul hanya "Dacotah Bank Cup" (turnamen sepak bola remaja, sdsportscene.com) dan "Bankes' Charity Cup" (bankescup.co.uk), keduanya nama berbeda.

### 4. Umur repo via API GitHub

Repo dibuat **01:04 WIB 8 Des 2026** (sumber: tugas koordinator — repo dibuat + commit awal 063537a README + LICENSE MIT, About ter-set).
Pengecekan saat file ini ditulis: **01:34 WIB 8 Des 2026 → umur repo ~30 menit — BELUM 2 jam; eligible ~03:04 WIB.**
Submit final direncanakan koordinator ≥11:00 WIB → umur repo saat itu ~10 jam — **eligible**.
(Catatan: verifikasi `created_at` via API GitHub dilakukan koordinator saat push — build agent tidak push dan tidak set remote.)

### 5. Regex anti-codename pada judul

```
$ echo "BANKSHOT CUP" | grep -E "Aurora|Forge|Sphere|Proton|Equinox|Glyph|Mosaic|Lattice|Helix|Nucleus|Gradient|Apex|Quadrant|Ember|Parallax|Prism|Nexus|Horizon|Codex" && echo "HITS FOUND" || echo "0 hits"
0 hits
```

Judul **BANKSHOT CUP: 0 hit** (dijalankan 8 Des 2026 01:34 WIB).
Catatan jujur: kata "Ember" (ada di regex) muncul di DALAM game sebagai nama tim EMBER FC — yang dicek regex ini hanya JUDUL, dan judul bersih. Nama tim lawan adalah identitas tim sepak bola, bukan codename judul.

## (5) G-M4 GAME-VISION

- **4-frame lifecycle (0 empty-state):** setiap frame berisi lapangan + 2 gawang + 2 tim + bola + scoreboard + jam.
  1. `1-play.jpg` — play: bank pass usai pantul dinding (garis emas putus-putus + bola ber-halo).
  2. `2-shot.jpg` — shot: tembakan melambung z 33,4, bola terpisah dari bayangan, kiper dive.
  3. `3-goal.jpg` — goal: bola di jaring + banner GOAL! + confetti + kiper dive di gawang.
  4. `4-end.jpg` — end: panel FULL TIME 3–1 + statistik nyata + REMATCH.
- **≥4 sistem terbaca + pemetaan ke modul kode (6 sistem):**
  1. Bank-pass system (garis emas + bounce) → `game/src/bank-geometry.js:6`, `game/src/world.js:207`, `game/src/render.js` (bank trail).
  2. Stamina / kelelahan (bar stamina + tick merah pemain lelah) → `game/src/players.js:30-32` (`playerMaxSpeed`), `game/src/config.js:46,51` (drain 22/dtk, ambang 25), `game/src/render.js` (stamina bar).
  3. Kiper 4-state + dive (GUARD/TRACK/SAVE/DISTRIBUTE, elips dive) → `game/src/goalkeeper.js:6` `stepGoalkeeper`, `game/src/render.js` (elips dive).
  4. Jam match + full-time + statistik nyata → `game/src/match.js:11,81`, `game/src/hud.js` (scoreboard + panel).
  5. Charged shot + elevasi (bola terpisah dari bayangan, garis penghubung emas) → `game/src/world.js:271` `executeShot`, `game/src/ball-physics.js:21` `stepBallPhysics`, `game/src/render.js` (drawBall).
  6. Crowd reaction (dot penonton + confetti gol) → `game/src/crowd.js:5` `updateCrowdReaction`, `game/src/render.js` (crowd dots, particles).
- **Duel contact sheet:** TIDAK DAPAT DIJALANKAN — pustaka pemenang tidak punya screenshot/artefak visual pembanding (lihat §1). Pengganti yang jujur: contact sheet 768×480 (cover besar + 3 kecil) diperiksa keterbacaan 1 detik tanpa zoom — **PASS** (Gate 3: lapangan, 2 gawang, 2 tim, bola + jalur bank pass, scoreboard 1–1 01:14 terbaca; thumbnail GOAL! dan FULL TIME terbaca). Bukti: `/tmp/contact-sheet.jpg` (57.615 byte).

## (6) Pita prediksi D4

- **S_raw lokal (estimasi jujur dari rubrik K1–K5, BUKAN skor juri): 730**
  - K1 game lengkap di screenshot (lapangan, 2 gawang, 2 tim, bola, scoreboard, jam, match berakhir): ~850
  - K2 fun & depth (bank pass, pressing, shooting, stamina): ~750
  - K3 feel & polish (contact sheet 1 detik, banner, confetti, dive): ~700
  - K4 look & originality (mekanik bank pass pembeda; visual pemain cakram sederhana): ~650
  - K5 struktur source (17 file, nama modul bercerita, 2.736 LOC, tes 100/100): ~800
  - Bobot K1 terberat → S_raw ≈ 730.
- **Rumus H17 (keputusan audit 7 Des — rumus A pagi dipertahankan): pita = [S_raw − 250, S_raw − 60]**
- **Pita D4: [480, 670], titik tengah 575.**
- **Sumber n: n=5 CAMPURAN (4 final + 1 R2)** — per Super Audit 6 Des §H17 + keputusan audit 7 Des (Winkler80 A 192,2; cakupan 6/7; rumus B-terkoreksi [L−284,3; L−25,3] disimpan sebagai batas luar).

## (7) AI + plan tiap cross-check

- **FASE 1 — ChatGPT Belajae, GPT-6.2 High, 3 prompt** (arsip `~/workspace/bounty-05h00-07des/fase1-chatgpt-soccer.txt`; share https://chatgpt.com/share/6b15fe72-2724-83ec-8496-07f6e8ff148c). Vonis: **GO BANKSHOT CUP v3.0 FINAL LOCK**.
- **FASE 2 — Gemini agungbuyuang Pro, Neon Tinggi** (arsip `~/workspace/bounty-21h00-07des/soccer-fase2-gemini.txt`; share https://share.gemini.google/oltSIpsc4TYe). Vonis: **CONFIRM v3.1 Lean Scope**. **Dilaporkan jujur: 2 dari jawaban Gemini adalah fallback Hydrogen** (Neon high demand) — bukan Neon murni; cross-check tetap CONFIRM.
- **Build:** sesi ini (build agent, clean-room, 5 tahap penulisan asli; tidak menyalin starter "Block Dodger" — TIDAK DIBACA; tidak menyalin output AI penasihat sebagai kode).

## (8) Bagian pasca-submit — DIBIARKAN KOSONG untuk koordinator

- Submission ID:
- Hasil makefun check final:
- SHA GitHub final:
- Jam submit (WIB):
- Rank/score final (bila sudah keluar):

---

## Ringkasan keputusan build (untuk koordinator)

| Titik keputusan | Keputusan | Alasan |
|---|---|---|
| P2 5v5 (Gate 2B) | **DIPOTONG** — 4v4 dikunci permanen | Fokus kualitas 4v4; 5v5 tidak menambah pembeda |
| P1 4 vs 3 screenshot (Gate 3/4B) | **GO 4 screenshot** | 2-shot bersih setelah perbaikan geometri + elips dive; semua ≤220 KiB |
| Duel pustaka | **Tidak tereksekusi** | Pustaka game tanpa artefak visual/screenshot pemenang |
| Vonis akhir build agent | **GO SEMENTARA (belum terkalibrasi)** | Audit Spesifisitas 5/5 (item 3 dengan catatan jujur); duel tidak terkalibrasi; repo belum 2 jam saat file ditulis (eligible ~03:04 WIB, submit ≥11:00 WIB aman) |

**Gate log:** `tests/gate-log.md` — Gate 0 PASS 01:12, Gate 1 PASS 01:12, Gate 1B/2/2B PASS 01:26, Gate 3 PASS 01:35. Semua gate PASS, tidak ada gate gagal.
