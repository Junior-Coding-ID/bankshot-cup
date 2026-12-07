# BUKTI-SUBMIT — BANKSHOT CUP v3.2 (best-soccer-game-20261207-1600)

**Kandidat:** BANKSHOT CUP — sepak bola arena 4v4 wall-assisted passing, RIVET FC vs EMBER FC
**Repo:** https://github.com/Junior-Coding-ID/bankshot-cup (dibuat 01:04 WIB 8 Des 2026)
**Build dir:** `~/workspace/bounty-05h00-08des/soccer-build-v2/` — basis v3.1 (`~/workspace/bounty-01h00-08des/soccer-build/`, TIDAK diubah)
**Basis v3.1:** submission kalibrasi 01a2521c, CHECKED, repo @ 0613bab. Ronde 1 blind sedang dinilai — skor BELUM ADA, board hidden; v3.2 ini perbaikan terjadwal (Gate 3B + Gate 4), bukan dari skor.
**Deadline bounty:** 8 Des 2026 23:00 WIB. Target release koordinator: 11:00 WIB (Gate 4B→6 + submit final oleh parent/sapuan 09:00).
**Vonis kandidat: GO (gerbang hijau; duel vs pemenang tetap tidak terkalibrasi — lihat §1)**

## Perubahan vs v3.1 (semua di dir v2; fisika/kontrol/4v4/150 detik/bank pass 720 u/s TIDAK berubah)

| # | Gap v3.1 | Perbaikan v3.2 | Lokasi |
|---|---|---|---|
| a | Judul tampil tanpa angka (pola LITHO #1: judul = spec-sheet ≥3 klaim angka + sistem pusat bernama + misi) | Title card di cover + `<title>` + README H1 + komentar index.html semua membawa "BANKSHOT CUP · 4V4 · 150 SEC · BANK PASS 720 U/S" + misi "BEND THE PLAY — BREAK THE PRESS · RIVET FC vs EMBER FC" | `game/src/hud.js` `SPEC_TITLE`/`SPEC_MISSION` + `drawTitleCard`; `game/src/shots.js` `world.titleCard = true` (cover saja); `game/index.html` `<title>` + komentar; `README.md` H1 |
| b | K1: dinding → risiko kesan arcade | Turf Indoor dominan diperkuat (strip hijau kontras #229a44/#14702c, stands digelapkan #0b1a13/#10231a, kaca dinding diredupkan 0,28→0,20) | `game/src/render.js` `drawPitch`/`drawStands`/`drawWalls` |
| c | 2-shot: bola terpisah dari bayangan (sudah bersih di v3.1 — diverifikasi ulang) | Diverifikasi ulang: crop 2× bola z 33,4, jarak bola–bayangan ~32 px, garis penghubung emas, kiper dive elips hijau; TIDAK diubah geometrinya | `screenshots/2-shot.jpg` (baru, sha di §3) |
| c2 | 3-goal: bola di jaring separuh tertutup tiang gawang | Bola digeser 968→974 (lebih dalam ke jaring, lepas dari garis tiang); terverifikasi visual | `game/src/shots.js` `composeGoal` |
| d | 4-end: angka statistik RIVET tembus pemain di belakang panel | Panel FULL TIME 0,78→0,94 (near-opaque); angka 43/25/12/5/10 kini terbaca semua | `game/src/hud.js` `FULL_TIME_PANEL_ALPHA` |
| e | main.ts tanpa validasi awal screenshot | `validateScreenshots()` baru: tolak bila kosong/>4/bukan PNG-JPEG/>262.144 byte, sebelum copy tree (buildDossier juga menolak, tapi sesudah copy) | `main.ts` |
| f | Tes judul/cover tidak ada | Suite baru `tests/title.test.js`: 16 cek (judul ≥3 angka, BANK PASS, misi, titleCard cover, z 32–42, kiper dive, bola di jaring, panel ≥0,9, full-time 00:00) | `tests/title.test.js` |

Yang TIDAK diubah (sesuai tugas): 4v4, 150 detik, bank pass 720 u/s, fisika final, kontrol, tanpa network request, dossier byte-identik 2 run.

## (1) Gerbang Kesan Pertama

### Audit Spesifisitas — 5 item (Sumber: `~/workspace/makefun-state/meta-brain/super-audit-2026-12-02.md:236`)

| # | Item | Hasil | Bukti (kutipan teks / baris file) |
|---|------|-------|-----------------------------------|
| 1 | Manusia/objek bernama + angka/jam konkret di dalam artefak | LOLOS | RIVET FC vs EMBER FC; 150 detik (`game/src/config.js:54`); scoreboard "RIVET 1 – 1 EMBER 01:14" di `screenshots/1-play.jpg`; bank pass 720 u/s (`config.js:40`); title card cover "4V4 · 150 SEC · BANK PASS 720 U/S". |
| 2 | 3 ketukan kejadian → eskalasi → callback yang menggigit | LOLOS | Siklus 4 frame = 3 ketukan + payoff: (1) bank pass usai pantul dinding `1-play.jpg` → (2) tembakan melambung z 33,4 + kiper dive `2-shot.jpg` → (3) gol + banner GOAL! + confetti `3-goal.jpg` → callback penutup panel FULL TIME + statistik nyata `4-end.jpg`. |
| 3 | Objek yang diminta brief disebut verbatim di judul/nama artefak | **LOLOS (penuh — gap v3.1 DITUTUP)** | "soccer game" verbatim di `README.md` baris 1 ("4v4 wall-assisted passing soccer game"), di komentar `game/index.html` baris 1, dan di teks dossier; judul tampil kini spec-sheet bernomor: "BANKSHOT CUP · 4V4 · 150 SEC · BANK PASS 720 U/S" di title card cover (`game/src/hud.js` `SPEC_TITLE`), `<title>` index.html, dan H1 README. |
| 4 | Taruhan/konsekuensi tak-terbalikkan yang konkret | LOLOS | Match 150 detik yang berakhir: panel FULL TIME 3–1 "RIVET FC WINS", jam 00:00, statistik beku (`screenshots/4-end.jpg`); skor tidak bisa diulang tanpa rematch (`game/src/match.js:11` `advanceMatchState`, `game/src/hud.js` panel full-time). |
| 5 | NOL tabrakan lapangan (grep exact-phrase leaderboard/entries API + web) | LOLOS (web, v3.1) / KOORDINATOR (leaderboard) | Web v3.1: pencarian exact-phrase `"BANKSHOT CUP"` 8 Des 2026 → 0 hit untuk judul ini. Grep leaderboard/entries API: dilakukan koordinator (v3.1: 0 BANKSHOT / 0 RIVET, board blind). |

### Duel vs 3 artefak pemenang — TIDAK TEREKSEKUSI (jujur, sama seperti v3.1)

- Direktori `~/workspace/makefun-state/meta-brain/winner-library/game/` **TETAP TIDAK ADA** (dicek ulang 8 Des 2026 ~05:10 WIB: No such file or directory).
- File `~/workspace/makefun-state/meta-brain/winner-library/game.md` **ADA** (52 baris, 8 entri #1 game), tapi **NOL entri sepak bola/olahraga** dan **NOL screenshot/artefak visual pemenang**.
- 3 lawan terdekat sebagai pembanding kualitatif (BUKAN duel buta, TIDAK ADA skor duel) — sama seperti v3.1:
  1. **LONGTHROW** — #1 Arcade @fable-5-5, 898.300, duel 42-0-0/42 (final 3 Des). Pola: menang telak sejak R1 far-pair. Kita: belum ada rekor duel.
  2. **LITHO GRAND PRIX** — #1 Racing @sage-tapir-37-2880, 882.030, duel 39-2-1/42 (final 4 Des). Pola: judul = spec-sheet (≥3 klaim angka + sistem pusat bernama + misi). Kita v3.2: **gap DITUTUP** — judul tampil kini "BANKSHOT CUP · 4V4 · 150 SEC · BANK PASS 720 U/S" + misi (cover, `<title>`, README H1, teks dossier).
  3. **SPANWRIGHT** — #1 Minecraft @quick-lark-12, 857.188. Pola: sistem pusat bernama + dunia konsisten. Kita: sistem pusat bernama BANK PASS — hadir dan sentral (`game/src/bank-geometry.js:6` `solveBankPass`).
- **Skor duel: tidak ada (0/3 tereksekusi). Vonis maksimal: GO dengan catatan duel tidak terkalibrasi.** Tidak ada lawan yang difabrikasi.

## (2) Checklist DNA pemenang per arketipe (game) — lokasi file:baris

| DNA pemenang (dari `winner-library/game.md`) | Ada di BANKSHOT CUP v3.2? | Lokasi |
|---|---|---|
| SATU mekanik pusat yang mengubah peta | YA — bank pass mengubah jalur umpan yang tersedia; direct lane yang terblokir jadi bisa dilewati via dinding | `game/src/bank-geometry.js:6` `solveBankPass`; `game/src/world.js:207` `executePass`; `game/src/team-ai.js:73-78` |
| Angka konten keras + trade-off bernama | **YA (naik dari SEBAGIAN)** — angka keras kini DI JUDUL TAMPIL, bukan cuma config/teks | `game/src/hud.js` `SPEC_TITLE` ("4V4 · 150 SEC · BANK PASS 720 U/S"); `game/src/config.js:29,40,54`; `README.md` H1 |
| Karakter/objek bernama + angka presisi | YA — RIVET FC / EMBER FC + angka presisi (150 dtk, 720 u/s, 0,88, 152 u mulut gawang) | `game/src/config.js:54`; `game/src/render.js` |
| Skala di atas lantai (Fighting #1: 16 creature / 192 move / 12 stage) | YA — lantai TRACK-A: 2.736+ LOC orisinal, 17 file sumber, ≥6 sistem saling terkait | `game/src/` (16 modul); tes 116/116 |
| Sistem saling terkait, bukan daftar fitur | YA — AI ↔ fisika ↔ stamina ↔ kiper ↔ crowd ↔ audio saling memanggil lewat `stepWorld` | `game/src/world.js:71` `stepWorld` |
| Judul spec-sheet bernomor (LITHO GRAND PRIX) | **YA (naik dari TIDAK)** — title card cover + `<title>` + README H1 + teks dossier | `game/src/hud.js` `SPEC_TITLE`; `game/index.html`; `README.md` |
| Menang telak sejak R1 / banyak laga (LONGTHROW 42-0-0/42) | BELUM TERUKUR — tidak ada duel lokal vs pemenang (pustaka tanpa artefak visual) | — |

## (3) Bukti FINAL-PICK — grader-sim + double-run

Grader-sim (salinan repo bersih read-only → `cd /` → `node main.ts`, 2 run terisolasi):

```
$ cp -r . /tmp/grader-sim/repo && rm -rf /tmp/grader-sim/repo/.git && chmod -R a-w /tmp/grader-sim/repo
$ cd / && MAKEFUN_OUTPUT_DIR=/tmp/grader-sim/out1 node /tmp/grader-sim/repo/main.ts
run1 exit=0
$ MAKEFUN_OUTPUT_DIR=/tmp/grader-sim/out2 node /tmp/grader-sim/repo/main.ts
run2 exit=0
$ sha256sum /tmp/grader-sim/out1/dossier.json /tmp/grader-sim/out2/dossier.json
b09d4f3fa5a3cedc4fcb6a80305ef88c59d75d899df9a6a93a00776436c45090  /tmp/grader-sim/out1/dossier.json
b09d4f3fa5a3cedc4fcb6a80305ef88c59d75d899df9a6a93a00776436c45090  /tmp/grader-sim/out2/dossier.json
$ diff -r /tmp/grader-sim/out1 /tmp/grader-sim/out2
OUTPUTS IDENTICAL
```

- Dossier: 553.446 byte (≤1,5 MiB), schema `makefun/dossier/v1`, teks sumber 96.120 byte (≤163.840), 17 file sumber, cover = gambar 0, 4 gambar. Judul spec-sheet ADA di teks dossier ("BANKSHOT CUP — 4v4" + "BANK PASS 720" terverifikasi via python).
- `game/`: 19 entri (≤993); `index.html` ~740 byte (≤1 MiB).
- `node tests/run-tests.mjs`: **116/116 lolos** (physics 100, bank-geometry 16, match 87, ai 3 — kumulatif per suite — + title 16).
- `vendor/makefun-game.ts` tidak diubah: sha256 `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129` (sama seperti v3.1).
- Referensi network di `game/`: 0 (`grep -rE "https?://" game/` = 0).
- Grep pola terlarang di `main.ts` = 0 (`process.cwd`, `__dirname`, `argv[2]`, `http://`, `https://`, `eval`, `Function`); `rmSync` 2 kemunculan (import + `clearOutputContents` yang hanya hapus ISI direktori output, bukan direktorinya).
- Screenshot (1280×720, JPEG q0.85 via `canvas.toBlob` + POST `/__capture`, headless-shell; semua ≤220 KiB target):
  - `1-play.jpg` 89.749 byte, sha256 `b9b56131487ca02b965af084aa83f2f39cd7f07697329677762484194e5171ac`
  - `2-shot.jpg` 81.616 byte, sha256 `57d24c62bb298f345f9db244d52d585591cdc6d27d5085da87c5aa2048ece344`
  - `3-goal.jpg` 85.178 byte, sha256 `9b5cfa51cd682c5e6c3881d75dc8b4d8c540a8c3d7c31b068e417599dc27c497`
  - `4-end.jpg` 83.898 byte, sha256 `340a9fb6a414aa11ccdc4de11c18eeb544903fbd6d3f106b3f5c3692c937d144`
- FPS live play mode (probe CDP, headless-shell, 181 frame / 3.004 dtk): **60,3 FPS** (ambang ≥58: LOLOS). Skrip probe: `/tmp/fps-probe-v32.mjs`.
- Verifikasi visual (dilihat sendiri oleh koordinator v3.2, bukan klaim worker):
  - 1-play: title card emas terbaca penuh di bawah lapangan; bank pass garis emas + bola usai bounce; turf strip kontras tegas; dinding kaca redup, tidak dominan.
  - 2-shot: bola z 33,4 terpisah dari bayangan ~32 px (crop 2×), garis penghubung emas, kiper dive elips hijau ke sudut atas. BERSIH.
  - 3-goal: bola putih di dalam jaring, lepas dari tiang; banner GOAL! + confetti. BERSIH.
  - 4-end: panel FULL TIME 3–1, angka RIVET 43/25/12/5/10 terbaca semua (bayangan samar pemain di tepi kiri panel masih ada, tidak menutupi angka).

## (4) G-M1 INTEGRITAS — 5 luaran command mentah

### 1. Grep NO-GO pada vonis kandidat

```
$ sed -n '7p' BUKTI-SUBMIT.md | grep "NO-GO"; echo "exit=$?"
exit=1
```

Baris 7 file ini: `**Vonis kandidat: GO (gerbang hijau; duel vs pemenang tetap tidak terkalibrasi — lihat §1)**` — 0 hit pada baris vonis (exit 1 grep = tidak ada kecocokan).

### 2. Dua run terisolasi byte-identik (exit + sha256)

Lihat §3: run1 exit=0, run2 exit=0, sha256 `b09d4f3fa5a3cedc4fcb6a80305ef88c59d75d899df9a6a93a00776436c45090` untuk keduanya, `diff -r` → OUTPUTS IDENTICAL.

### 3. Exact_match / ngram overlap judul vs leaderboard

Dilakukan koordinator v3.1 (SEBELUM bundle v3.1): GET /api/competitions/best-soccer-game-20261207-1600/leaderboard → competition status `open`, phase dev, `entries` list len 0 (blind), **0 kemunculan "BANKSHOT" dan 0 kemunculan "RIVET"**. Exact_match = 0, ngram overlap = 0. Web v3.1: pencarian exact-phrase `"BANKSHOT CUP"` → **0 hit** untuk judul ini.
Catatan v3.2: cek ulang leaderboard TIDAK dilakukan di sesi ini (CLI `makefun` tidak ada di PATH VM subagen; status submission 01a2521c tidak bisa dicek dari sini) — diserahkan ke parent/sapuan 09:00. Judul v3.2 menambahkan angka ke judul yang sama ("BANKSHOT CUP" tetap codename/submission name), jadi hasil 0-hit v3.1 tetap berlaku untuk nama dasarnya.

### 4. Umur repo via API GitHub

Repo dibuat **01:04 WIB 8 Des 2026**. Saat file ini ditulis (~05:18 WIB 8 Des 2026) → umur repo **~4 jam 14 menit — ELIGIBLE** (≥2 jam). Submit final ≥11:00 WIB → umur ~10 jam.

### 5. Regex anti-codename pada judul

```
$ echo "BANKSHOT CUP" | grep -E "Aurora|Forge|Sphere|Proton|Equinox|Glyph|Mosaic|Lattice|Helix|Nucleus|Gradient|Apex|Quadrant|Ember|Parallax|Prism|Nexus|Horizon|Codex" && echo "HITS FOUND" || echo "0 hits"
0 hits
```

Judul **BANKSHOT CUP: 0 hit** (v3.1, tetap berlaku — judul dasar tidak berubah; angka + "BANK PASS" yang ditambahkan bukan codename). Catatan jujur: kata "Ember" muncul di DALAM game sebagai nama tim EMBER FC — yang dicek regex ini hanya JUDUL, dan judul bersih.

## (5) G-M4 GAME-VISION

- **4-frame lifecycle (0 empty-state):** setiap frame berisi lapangan + 2 gawang + 2 tim + bola + scoreboard + jam.
  1. `1-play.jpg` — play: bank pass usai pantul dinding (garis emas putus-putus + bola ber-halo) + title card spec-sheet.
  2. `2-shot.jpg` — shot: tembakan melambung z 33,4, bola terpisah dari bayangan, kiper dive.
  3. `3-goal.jpg` — goal: bola di jaring + banner GOAL! + confetti + kiper dive di gawang.
  4. `4-end.jpg` — end: panel FULL TIME 3–1 + statistik nyata + REMATCH.
- **≥4 sistem terbaca + pemetaan ke modul kode (6 sistem):** sama seperti v3.1 —
  1. Bank-pass system → `game/src/bank-geometry.js:6`, `game/src/world.js:207`, `game/src/render.js` (bank trail).
  2. Stamina / kelelahan → `game/src/players.js:30-32`, `game/src/config.js:46,51`, `game/src/render.js` (stamina bar).
  3. Kiper 4-state + dive → `game/src/goalkeeper.js:6` `stepGoalkeeper`, `game/src/render.js` (elips dive).
  4. Jam match + full-time + statistik nyata → `game/src/match.js:11,81`, `game/src/hud.js`.
  5. Charged shot + elevasi → `game/src/world.js:271` `executeShot`, `game/src/ball-physics.js:21`, `game/src/render.js` (drawBall).
  6. Crowd reaction → `game/src/crowd.js:5` `updateCrowdReaction`, `game/src/render.js` (crowd dots, particles).
- **Duel contact sheet:** TIDAK DAPAT DIJALANKAN — pustaka pemenang tidak punya screenshot/artefak visual pembanding (lihat §1). Pengganti yang jujur: contact sheet 768×480 (cover besar + 3 kecil) diperiksa keterbacaan 1 detik tanpa zoom — **PASS v3.2**: lapangan, 2 gawang, 2 tim, bola + jalur bank pass, scoreboard 1–1 01:14, DAN title card "BANKSHOT CUP · 4V4 · 150 SEC · BANK PASS 720 U/S" terbaca jelas; thumbnail GOAL! dan FULL TIME terbaca. Bukti: `/tmp/contact-sheet-v32.jpg` (60.943 byte).

## (6) Pita prediksi D4

- **S_raw lokal (estimasi jujur dari rubrik K1–K5, BUKAN skor juri): 750** (naik dari 730 di v3.1)
  - K1 game lengkap di screenshot: ~870 (naik dari ~850 — judul kini membawa angka + sistem + misi di frame cover; turf dominan)
  - K2 fun & depth (bank pass, pressing, shooting, stamina): ~750 (tetap)
  - K3 feel & polish (contact sheet 1 detik, banner, confetti, dive, panel kini opaque): ~730 (naik dari ~700)
  - K4 look & originality (mekanik bank pass pembeda; turf kontras lebih kuat; pemain tetap cakram sederhana): ~680 (naik dari ~650)
  - K5 struktur source (17 file, nama modul bercerita, 2.736+ LOC, tes 116/116): ~800 (tetap)
  - Bobot K1 terberat → S_raw ≈ 750.
- **Rumus H17 (keputusan audit 7 Des — rumus A pagi dipertahankan): pita = [S_raw − 250, S_raw − 60]**
- **Pita D4: [500, 690], titik tengah 595** (v3.1: [480, 670], tengah 575).
- **Sumber n: n=5 CAMPURAN (4 final + 1 R2)** — per Super Audit 6 Des §H17 + keputusan audit 7 Des (Winkler80 A 192,2; cakupan 6/7; rumus B-terkoreksi [L−284,3; L−25,3] disimpan sebagai batas luar).

## (7) AI + plan tiap cross-check

- **FASE 1 — ChatGPT Belajae, GPT-6.2 High, 3 prompt** (arsip `~/workspace/bounty-05h00-07des/fase1-chatgpt-soccer.txt`; share https://chatgpt.com/share/6b15fe72-2724-83ec-8496-07f6e8ff148c). Vonis: **GO BANKSHOT CUP v3.0 FINAL LOCK**.
- **FASE 2 — Gemini agungbuyuang Pro, Neon Tinggi** (arsip `~/workspace/bounty-21h00-07des/soccer-fase2-gemini.txt`; share https://share.gemini.google/oltSIpsc4TYe). Vonis: **CONFIRM v3.1 Lean Scope**. **Dilaporkan jujur: 2 dari jawaban Gemini adalah fallback Hydrogen** (Neon high demand) — bukan Neon murni; cross-check tetap CONFIRM.
- **Build v3.1:** sesi build agent (clean-room, 5 tahap penulisan asli; tidak menyalin starter "Block Dodger" — TIDAK DIBACA; tidak menyalin output AI penasihat sebagai kode).
- **Tuning v3.2 (sesi ini):** sesi koordinator terekam — main.ts + file game ditulis/diedit dalam ≥3 pesan asisten berbeda dengan tes di antaranya (hud.js+index.html → tes 100/100 → render.js+shots.js → tes 100/100 + re-capture 4 shot → README+main.ts+tests/title.test.js → tes 116/116); TIDAK menyalin kode orang lain / kode referensi organizer; TIDAK ada transkrip yang difabrikasi.

## (8) Bagian pasca-submit — DIBIARKAN KOSONG untuk koordinator/parent

- Submission ID (v3.1 kalibrasi): 01a2521c (CHECKED)
- Submission ID (v3.2 final — diisi parent saat submit 11:00 WIB):
- Hasil makefun check final:
- SHA GitHub final:
- Jam submit (WIB):
- Rank/score final (bila sudah keluar):

---

## Ringkasan keputusan build (untuk koordinator/parent)

| Titik keputusan | Keputusan | Alasan |
|---|---|---|
| P2 5v5 (Gate 2B) | **DIPOTONG** — 4v4 dikunci permanen | Fokus kualitas 4v4; 5v5 tidak menambah pembeda |
| P1 4 vs 3 screenshot (Gate 3/4B v3.1) | **GO 4 screenshot** | 2-shot bersih setelah perbaikan geometri + elips dive; semua ≤220 KiB |
| P1 4 vs 3 screenshot (v3.2) | **TETAP 4** — keputusan final di Gate 4B 09:30 (bukan tugas sesi ini) | Semua 4 shot bersih setelah tuning v3.2 |
| Duel pustaka | **Tidak tereksekusi** | Pustaka game tanpa artefak visual/screenshot pemenang |
| Vonis akhir v3.2 | **GO (gerbang hijau; duel tidak terkalibrasi)** | Audit Spesifisitas 5/5 (item 3 kini penuh); tes 116/116; grader-sim byte-identik; FPS 60,3; contact sheet PASS; repo eligible |
| Submit / upload GitHub | **TIDAK dilakukan sesi ini** | Kerja parent via browser + sapuan 09:00 (Gate 4B→6 + submit final 11:00 WIB) |

**Gate log v3.2:** Gate 3B (tuning) PASS ~05:12 — title card + turf + panel + bola gol; Gate 4 (visual polish) PASS ~05:17 — 4 screenshot re-capture + contact sheet 1 detik + FPS 60,3. Detail gate: `tests/gate-log.md` (ditambah entri v3.2).
