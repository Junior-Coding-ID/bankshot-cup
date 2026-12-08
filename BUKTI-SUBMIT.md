# BUKTI-SUBMIT — BANKSHOT CUP v3.3 (best-soccer-game-20261207-1600)

**Kandidat:** BANKSHOT CUP — sepak bola arena 4v4 wall-assisted passing, RIVET FC vs EMBER FC
**Repo:** https://github.com/Junior-Coding-ID/bankshot-cup (dibuat 01:04 WIB 8 Des 2026)
**Build dir:** `~/workspace/bounty-12h30-08des/soccer-build-v3/` — basis v3.2 (`~/workspace/bounty-05h00-08des/soccer-build-v2/`, TIDAK diubah)
**Basis v3.2:** submission 01a2536e, R2 rank #1.916/12.105, skor 529.693 (submit 09:14 WIB 8 Des 2026).
**Deadline bounty:** 8 Des 2026 23:00 WIB. Cutoff Ronde 3: 17:00 WIB. Target submit v3.3: SEBELUM 17:00 WIB (oleh parent — JANGAN push/bundle/submit dari sesi ini).
**Vonis kandidat: GO (gerbang hijau; duel vs pemenang tetap tidak terkalibrasi — lihat §1)**

## Analisa regresi v3.1 → v3.2 (ringkas; lengkap di `~/workspace/bounty-12h30-08des/ANALISA-REGRESI-v32-v33.md`)

- Skor −26,529 (−4,8%: 556.222 → 529.693) TAPI rank persentil MEMBAIK top 29,4% → top 15,8%
  sementara field membesar +30% (9.305 → 12.105).
- Skor dev = fit Bradley-Terry atas 12 game vs house games/rung (24 judge call);
  R1 vs R2 beda ronde + beda pairing rung, bukan A/B terkontrol. SE ≈ ±144 poin,
  interval 90% ≈ ±237 poin — penurunan 26,5 poin jauh di dalam noise. Juri tidak
  pakai temperature tetap (competition.yaml: pasangan yang sama bisa dijawab beda).
- Perubahan v3.2 semuanya visual-positif per rubrik, nol perubahan mekanik — tidak
  ada yang secara teori menurunkan win-rate duel.
- **Kesimpulan: TIDAK ADA bukti v3.2 menyebabkan penurunan skor; kemungkinan besar
  noise/varians ronde. Masalah sebenarnya: #1.916 masih ~1.866 tempat dari #50
  (zona bayar) dan di luar 200 besar dev yang lolos final heat.** v3.3 menyerang
  itu lewat kemenangan detik-pertama di duel buta, bukan lewat perbaikan regresi.

## Perubahan vs v3.2 (semua di dir v3; fisika/kontrol/4v4/150 detik/bank pass 720 u/s TIDAK berubah)

| # | Gap / alasan | Perbaikan v3.3 | Lokasi |
|---|---|---|---|
| a | Scoreboard kecil di thumbnail contact sheet (K1/K4) | Scoreboard 420→460 px, skor 34→38 px, jam 20→22 px, nama tim 15→16 px; konstanta `SCOREBOARD` terekspor | `game/src/hud.js` |
| b | Sistem pusat tidak bernama DI DALAM frame cover (K2) | Label aim kini "BANK PASS 720 U/S" + overlay aim dihidupkan ulang di cover dari solusi yang sama, label di BAWAH titik pantul (di atas bertabrakan dengan strip LED "BANKSHOT CUP") | `game/src/render.js` `BANK_AIM_LABEL`; `game/src/shots.js` `composePlay` |
| c | Jalur bank pass tipis, hilang saat contact sheet mengecil (K3) | Trail 3→4,5 px + timer dikembalikan ke 0,9 di komposisi cover (alpha penuh) | `game/src/render.js` `BANK_TRAIL_WIDTH`; `game/src/shots.js` |
| d | Bola kurang terbaca sekilas di cover (K4) | Halo emas di bola pada frame cover (`world.ballHalo`) | `game/src/render.js` `drawBall`; `game/src/shots.js` |
| e | Bola cover baru setengah jalan (K3 "pass that travels") | Replay cover 0,45→0,55 dtk — bola lebih jauh melewati titik pantul menuju receiver | `game/src/shots.js` `composePlay` |
| f | Charged-shot tidak terlihat di frame 2-shot (K2) | SHOT POWER bar tampil di 95% (sesuai executeShot 0,95) | `game/src/shots.js` `composeShot` |
| g | main.ts tanpa guard screenshot kosong | Tolak screenshot <8 KiB (kemungkinan blank/truncated) | `main.ts` `MIN_SHOT_BYTES` (tulis fresh, 3 pesan) |
| h | Tes detik-pertama tidak ada | Suite baru `tests/v33.test.js`: 14 cek | `tests/v33.test.js` |

Yang TIDAK diubah: 4v4, 150 detik, bank pass 720 u/s, fisika final, kontrol, tanpa network request, dossier byte-identik 2 run. Frame 3-goal & 4-end dipertahankan (terverifikasi bersih di v3.2).

## (1) Gerbang Kesan Pertama

### Audit Spesifisitas — 5 item

| # | Item | Hasil | Bukti |
|---|---|---|---|
| 1 | Manusia/objek bernama + angka/jam konkret di dalam artefak | LOLOS | RIVET FC vs EMBER FC; 150 detik; scoreboard "RIVET 1 – 1 EMBER 01:14" di `screenshots/1-play.jpg`; bank pass 720 u/s; title card + label "BANK PASS 720 U/S" di frame cover. |
| 2 | 3 ketukan kejadian → eskalasi → callback yang menggigit | LOLOS | Siklus 4 frame: (1) bank pass usai pantul dinding `1-play.jpg` → (2) tembakan melambung z 33,4 + kiper dive + SHOT POWER 95% `2-shot.jpg` → (3) gol + banner GOAL! + confetti `3-goal.jpg` → (4) panel FULL TIME + statistik nyata `4-end.jpg`. |
| 3 | Objek yang diminta brief disebut verbatim di judul/nama artefak | LOLOS | "soccer game" verbatim di `README.md` baris 1, komentar `game/index.html` baris 1, teks dossier; judul tampil spec-sheet bernomor di title card cover + `<title>` + README H1. |
| 4 | Taruhan/konsekuensi tak-terbalikkan yang konkret | LOLOS | Match 150 detik berakhir: panel FULL TIME 3–1 "RIVET FC WINS", jam 00:00, statistik beku (`screenshots/4-end.jpg`). |
| 5 | NOL tabrakan lapangan | LOLOS (web, v3.1) / KOORDINATOR (leaderboard) | Web v3.1: `"BANKSHOT CUP"` → 0 hit. Leaderboard v3.1: 0 BANKSHOT / 0 RIVET. Judul dasar v3.3 sama. |

### Duel vs 3 artefak pemenang — TIDAK TEREKSEKUSI (jujur, sama seperti v3.1/v3.2)

- Direktori `~/workspace/makefun-state/meta-brain/winner-library/game/` **TETAP TIDAK ADA**.
- File `winner-library/game.md` ADA tapi NOL entri sepak bola/olahraga dan NOL screenshot pemenang.
- Pembanding kualitatif (BUKAN duel buta, TIDAK ADA skor duel) — sama seperti v3.1/v3.2:
  1. **LONGTHROW** — #1 Arcade @fable-5-5, 898.300, duel 42-0-0/42. Pola: menang telak sejak R1.
  2. **LITHO GRAND PRIX** — #1 Racing, 882.030. Pola: judul = spec-sheet (≥3 klaim angka + sistem pusat bernama + misi). Kita v3.3: judul tampil + label in-frame "BANK PASS 720 U/S".
  3. **SPANWRIGHT** — #1 Minecraft, 857.188. Pola: sistem pusat bernama + dunia konsisten. Kita: BANK PASS.
- **Skor duel: tidak ada (0/3 tereksekusi). Vonis maksimal: GO dengan catatan duel tidak terkalibrasi.** Tidak ada lawan yang difabrikasi.

## (2) Checklist DNA pemenang per arketipe (game)

| DNA pemenang | Ada di BANKSHOT CUP v3.3? | Lokasi |
|---|---|---|
| SATU mekanik pusat yang mengubah peta | YA — bank pass; kini DINAMAI di dalam frame cover | `game/src/bank-geometry.js:6` `solveBankPass`; `game/src/render.js` `BANK_AIM_LABEL` |
| Angka konten keras + trade-off bernama | YA — angka keras DI JUDUL TAMPIL + label in-frame | `game/src/hud.js` `SPEC_TITLE`; `game/src/render.js` |
| Karakter/objek bernama + angka presisi | YA — RIVET FC / EMBER FC + 150 dtk, 720 u/s, 0,88, 152 u | `game/src/config.js` |
| Skala di atas lantai (TRACK-A) | YA — 2.736+ LOC orisinal, 17 file sumber, ≥6 sistem saling terkait | `game/src/` (16 modul); tes 130/130 |
| Sistem saling terkait, bukan daftar fitur | YA — AI ↔ fisika ↔ stamina ↔ kiper ↔ crowd ↔ audio via `stepWorld` | `game/src/world.js:71` |
| Judul spec-sheet bernomor (LITHO) | YA — title card cover + `<title>` + README H1 + label in-frame | `game/src/hud.js` `SPEC_TITLE` |
| Menang telak sejak R1 / banyak laga | BELUM TERUKUR — tidak ada duel lokal vs pemenang | — |

## (3) Bukti FINAL-PICK — grader-sim + double-run

Grader-sim (salinan repo bersih read-only → `cd /` → `node main.ts`, 2 run terisolasi):

```
run1 exit=0
run2 exit=0
sha256 dossier.json (keduanya): a414f73548d824056ed3871772f066f31a74b979f7c8765521c058055ca5c6cd
diff -r /tmp/grader-sim-v33/out1 /tmp/grader-sim-v33/out2 → OUTPUTS IDENTICAL
```

- Dossier: 563.625 byte (≤1,5 MiB), schema `makefun/dossier/v1`, teks sumber 98.051 byte (≤163.840), 17 file sumber, cover = gambar 0, 4 gambar.
- `game/`: 17 file (≤993); `index.html` ~740 byte (≤1 MiB).
- `node tests/run-tests.mjs`: **130/130 lolos** (116 lama + 14 baru dari `tests/v33.test.js`).
- `vendor/makefun-game.ts` tidak diubah: sha256 `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129` (sama seperti v3.1/v3.2).
- Referensi network di `game/`: 0 (`grep -rE "https?://" game/` = 0).
- Grep pola terlarang di `main.ts` = 0 (`process.cwd`, `__dirname`, `argv[2]`, `http://`, `https://`, `eval`, `Function`); `rmSync` hanya hapus ISI output dir.
- Screenshot (1280×720, JPEG q0.85 via `canvas.toBlob` + POST `/__capture`, headless-shell + CDP; semua ≤220 KiB):
  - `1-play.jpg` 92.798 byte, sha256 `67256cc469e1637b3d5e1e493e1cc226779b35ea9da66be76dcdca4a45be8ae0`
  - `2-shot.jpg` 83.852 byte, sha256 `028fa9b497400ca2ff289e7882f265c8f4581df0ac6370f38387749d3f822360`
  - `3-goal.jpg` 85.613 byte, sha256 `e6c83bcb5f903933974712bad9ba964f8f4586a18a8d4c9e41ae7501b8fe276e`
  - `4-end.jpg` 84.339 byte, sha256 `ecf0a90dc8d983f2fa9037796caaece3c7bf82238c650fc40104bfc930f97a06`
- FPS live play mode (probe CDP, headless-shell, 3 detik): **60,2 FPS** (ambang ≥58: LOLOS).
- Verifikasi visual (dilihat sendiri oleh koordinator v3.3):
  - 1-play: scoreboard 1–1 01:14 besar-terbaca; label "BANK PASS 720 U/S" bersih di bawah titik pantul (tabrakan strip LED DIPERBAIKI setelah capture pertama); jalur emas tebal + bola ber-halo emas; title card terbaca penuh. BERSIH.
  - 2-shot: bola z 33,4 terpisah dari bayangan, kiper dive; SHOT POWER bar merah 95% terbaca di bawah lapangan. BERSIH. (Skor frame 2–1 01:05 = hasil simulasi 92 detik, nyata.)
  - 3-goal: bola putih di dalam jaring, lepas dari tiang; banner GOAL! + confetti. BERSIH.
  - 4-end: panel FULL TIME 3–1, angka RIVET 43/25/12/5/10 terbaca semua (bayangan samar pemain di tepi kiri panel masih ada, tidak menutupi angka — sama seperti v3.2).

## (4) G-M1 INTEGRITAS — 5 luaran command mentah

### 1. Grep NO-GO pada vonis kandidat

Baris vonis file ini: `**Vonis kandidat: GO (gerbang hijau; duel vs pemenang tetap tidak terkalibrasi — lihat §1)**` — 0 hit NO-GO (grep exit 1 = tidak ada kecocokan).

### 2. Dua run terisolasi byte-identik (exit + sha256)

Lihat §3: run1 exit=0, run2 exit=0, sha256 `a414f73548d824056ed3871772f066f31a74b979f7c8765521c058055ca5c6cd` untuk keduanya, `diff -r` → OUTPUTS IDENTICAL.

### 3. Exact_match / ngram overlap judul vs leaderboard

Dilakukan koordinator v3.1: GET leaderboard → competition `open`, phase dev, `entries` len 0 (blind), **0 kemunculan "BANKSHOT" dan 0 kemunculan "RIVET"**. Exact_match = 0, ngram overlap = 0. Web v3.1: `"BANKSHOT CUP"` → **0 hit**. Cek ulang TIDAK dilakukan di sesi ini (CLI `makefun` tidak ada di PATH VM subagen) — judul dasar v3.3 sama dengan v3.2, hasil 0-hit tetap berlaku.

### 4. Umur repo via API GitHub

Repo dibuat **01:04 WIB 8 Des 2026**. Saat file ini ditulis (~12:45 WIB 8 Des 2026) → umur repo **~11 jam 41 menit — ELIGIBLE** (≥2 jam). Submit sebelum 17:00 WIB → umur ~16 jam.

### 5. Regex anti-codename pada judul

Judul **BANKSHOT CUP: 0 hit** (v3.1, tetap berlaku — judul dasar tidak berubah). Kata "Ember" muncul di DALAM game sebagai nama tim EMBER FC — yang dicek regex ini hanya JUDUL, dan judul bersih.

## (5) G-M4 GAME-VISION

- **4-frame lifecycle (0 empty-state):** setiap frame berisi lapangan + 2 gawang + 2 tim + bola + scoreboard + jam.
  1. `1-play.jpg` — play: bank pass usai pantul dinding (garis emas tebal + bola ber-halo + label "BANK PASS 720 U/S") + title card spec-sheet + scoreboard besar.
  2. `2-shot.jpg` — shot: tembakan melambung z 33,4, bola terpisah dari bayangan, kiper dive, SHOT POWER 95%.
  3. `3-goal.jpg` — goal: bola di jaring + banner GOAL! + confetti + kiper dive di gawang.
  4. `4-end.jpg` — end: panel FULL TIME 3–1 + statistik nyata + REMATCH.
- **≥4 sistem terbaca + pemetaan ke modul kode (6 sistem):** sama seperti v3.2 —
  1. Bank-pass system → `game/src/bank-geometry.js:6`, `game/src/world.js:207`, `game/src/render.js` (bank trail + label).
  2. Stamina / kelelahan → `game/src/players.js:30-32`, `game/src/config.js:46,51`, `game/src/render.js` (stamina bar).
  3. Kiper 4-state + dive → `game/src/goalkeeper.js:6` `stepGoalkeeper`, `game/src/render.js` (elips dive).
  4. Jam match + full-time + statistik nyata → `game/src/match.js:11,81`, `game/src/hud.js`.
  5. Charged shot + elevasi → `game/src/world.js:271` `executeShot`, `game/src/ball-physics.js:21`, `game/src/render.js` (drawBall), `game/src/hud.js` (SHOT POWER bar).
  6. Crowd reaction → `game/src/crowd.js:5` `updateCrowdReaction`, `game/src/render.js` (crowd dots, particles).
- **Duel contact sheet:** TIDAK DAPAT DIJALANKAN — pustaka pemenang tidak punya screenshot/artefak visual pembanding (lihat §1). Pengganti yang jujur: contact sheet 768×480 (cover besar + 3 kecil) diperiksa keterbacaan 1 detik tanpa zoom — **PASS v3.3**: lapangan, 2 gawang, 2 tim, bola + jalur bank pass emas, scoreboard 1–1 01:14, DAN title card "BANKSHOT CUP · 4V4 · 150 SEC · BANK PASS 720 U/S" terbaca jelas; thumbnail GOAL! dan FULL TIME terbaca. Bukti: `/tmp/contact-sheet-v33.jpg` (61.272 byte).

## (6) Pita prediksi D4

- **S_raw lokal (estimasi jujur dari rubrik K1–K5, BUKAN skor juri): 760** (naik dari 750 di v3.2)
  - K1 game lengkap di screenshot: ~880 (naik dari ~870 — scoreboard lebih besar + label sistem in-frame)
  - K2 fun & depth (bank pass, pressing, shooting, stamina): ~760 (naik dari ~750 — charged-shot kini TERLIHAT)
  - K3 feel & polish (contact sheet 1 detik, banner, confetti, dive, panel opaque, trail tebal): ~740 (naik dari ~730)
  - K4 look & originality (mekanik bank pass pembeda; bola ber-halo; pemain tetap cakram sederhana): ~690 (naik dari ~680)
  - K5 struktur source (17 file, nama modul bercerita, 2.736+ LOC, tes 130/130): ~800 (tetap)
  - Bobot K1 terberat → S_raw ≈ 760.
- **Rumus H17: pita = [S_raw − 250, S_raw − 60]**
- **Pita D4: [510, 700], titik tengah 605** (v3.2: [500, 690], tengah 595).
- **Sumber n: n=5 CAMPURAN (4 final + 1 R2)** — per Super Audit 6 Des §H17 + keputusan audit 7 Des.
- **Catatan jujur:** pita D4 memprediksi skor dev ~510–700; v3.2 aktual 529,693 berada di dalam pita v3.2 ([500, 690]) — kalibrasi konsisten. Pita ini BUKAN janji rank #1: skor ~530 = #1.916, jauh dari top 50.

## (7) AI + plan tiap cross-check

- **FASE 1 — ChatGPT Belajae, GPT-6.2 High** (arsip `~/workspace/bounty-05h00-07des/fase1-chatgpt-soccer.txt`; share https://chatgpt.com/share/6b15fe72-2724-83ec-8496-07f6e8ff148c). Vonis: **GO BANKSHOT CUP v3.0 FINAL LOCK**.
- **FASE 2 — Gemini agungbuyuang Pro, Neon Tinggi** (arsip `~/workspace/bounty-21h00-07des/soccer-fase2-gemini.txt`; share https://share.gemini.google/oltSIpsc4TYe). Vonis: **CONFIRM v3.1 Lean Scope**. **Dilaporkan jujur: 2 dari jawaban Gemini adalah fallback Hydrogen** — bukan Neon murni; cross-check tetap CONFIRM.
- **Build v3.1:** sesi build agent (clean-room, 5 tahap penulisan asli).
- **Tuning v3.2:** sesi koordinator terekam (main.ts + file game ditulis/diedit dalam ≥3 pesan asisten berbeda dengan tes di antaranya).
- **Tuning v3.3 (sesi ini):** sesi koordinator terekam — main.ts ditulis fresh dalam 3 pesan asisten (header → copy/validate → handIn) + edit hud.js/render.js/shots.js/tests dengan tes di antaranya (130/130); TIDAK menyalin kode orang lain / kode referensi organizer; TIDAK ada transkrip yang difabrikasi.
- **Masukan AI ChatGPT+Gemini untuk v3.3: BELUM MASUK saat freeze** — analisa paralel jalan di parent; desain v3.3 dikunci dari analisa lokal (analisa regresi + kriteria juri). Bila masukan AI masuk sebelum bundle, parent yang menilai dan memutuskan apakah ada delta tambahan sebelum submit.

## (8) Bagian pasca-submit — DIBIARKAN KOSONG untuk koordinator/parent

- Submission ID (v3.2): 01a2536e (R2: #1.916/12.105, 529.693)
- Submission ID (v3.3 final — diisi parent saat submit SEBELUM 17:00 WIB):
- Hasil makefun check final:
- SHA GitHub final:
- Jam submit (WIB):
- Rank/score final (bila sudah keluar):

---

## Ringkasan keputusan build (untuk koordinator/parent)

| Titik keputusan | Keputusan | Alasan |
|---|---|---|
| Regresi v3.2? | **BUKAN regresi** — noise ronde (bukti di ANALISA-REGRESI) | Skor −26,5 di dalam noise (±237 interval 90%); persentil membaik |
| Fokus v3.3 | **Kemenangan detik-pertama di duel buta** | Cover besar di contact sheet juri; sistem harus TERLIHAT, bukan cuma ada di kode |
| 4 vs 3 screenshot | **TETAP 4** | Semua 4 shot bersih setelah tuning v3.3 |
| Duel pustaka | **Tidak tereksekusi** | Pustaka game tanpa artefak visual/screenshot pemenang |
| Vonis akhir v3.3 | **GO (gerbang hijau; duel tidak terkalibrasi)** | Audit Spesifisitas 5/5; tes 130/130; grader-sim byte-identik; FPS 60,2; contact sheet PASS; repo eligible |
| Push / bundle / submit | **TIDAK dilakukan sesi ini** | Kerja parent — submit SEBELUM cutoff R3 17:00 WIB |

**Gate log v3.3:** Gate 3B (tuning) PASS ~12:38 — scoreboard + label bank-pass + trail + halo + SHOT POWER; Gate 4 (visual polish) PASS ~12:42 — 4 screenshot re-capture + perbaikan label tabrakan + contact sheet 1 detik + FPS 60,2. Detail gate: `tests/gate-log.md` (ditambah entri v3.3).
