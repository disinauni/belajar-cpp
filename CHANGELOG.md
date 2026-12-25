# Changelog

Semua perubahan penting pada proyek belajar-cpp dicatat di file ini. Format mengikuti [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

## [Unreleased]

### Changed
- Migrasi organisasi GitHub dari akun personal `zedfar` ke org [`disinauni`](https://github.com/disinauni) (`github.com/disinauni/belajar-cpp`), termasuk migrasi domain production dari `varnimyr.my.id` ke `disinauni.my.id`.
- Favicon & og-image diganti dari desain generik `</>` (sebelumnya identik persis dengan belajar-python dan belajar-golang) menjadi desain khas C++: huruf "C" melengkung dengan aksen dua tanda `+`.
- README diseragamkan strukturnya dengan keluarga situs belajar-* lainnya: badge CI/Deploy/Tests/E2E lengkap, paragraf keanggotaan [ekosistem disinauni](https://disinauni.my.id), wording section Deployment & footer konsisten lintas repo.
- Sistem warna `primary` di seluruh UI situs diganti dari biru generik (`#3b82f6`, identik dengan belajar-python/sql/golang) ke scale indigo-biru custom yang dibangun dari dua titik gradient favicon (`#3b5fe2`/`#1e3a9e`) — mencakup `tailwind.config.ts`, `theme-color` meta tag, state tombol snippet aktif di playground, warna inline-code di prosa lesson, dan gradient/grid/pills di og-image. Warna `accent` (ungu) dan diagram SVG di dalam materi lesson sengaja dipertahankan (scope disepakati UI situs dulu).
- README: [Belajar Matematika](https://github.com/disinauni/belajar-matematika) ditambahkan ke daftar situs saudara di paragraf ekosistem disinauni.
- README: [Belajar Fisika](https://github.com/disinauni/belajar-fisika) ditambahkan ke daftar situs saudara di paragraf ekosistem disinauni.
- README: [Belajar Logika](https://github.com/disinauni/belajar-logika) ditambahkan ke daftar situs saudara di paragraf ekosistem disinauni.
- README: [Belajar Algoritma](https://github.com/disinauni/belajar-algoritma) ditambahkan ke daftar situs saudara di paragraf ekosistem disinauni.

### Fixed
- `/api/og-image.ts` (dan dependency `@vercel/og`) dihapus — ternyata dead code, `BaseLayout.astro` tidak pernah memanggilnya sama sekali (og:image selalu fallback ke `og-default.png` statis), padahal CHANGELOG lama repo ini mencatat route ini seharusnya dipakai dinamis. Kasus yang sama seperti yang sudah diperbaiki di belajar-golang. Sisa referensi mati `ssr.noExternal: ['@vercel/og']` di `astro.config.mjs` ikut dibersihkan.
- CI E2E test sering gagal random ("strict mode violation: locator('h1') resolved to 5 elements") — Astro Dev Toolbar (aktif karena CI menjalankan `astro dev`, bukan build production; adapter Vercel tidak mendukung `astro preview`) menyuntik elemen `<h1>` tambahan dari panel Islands/Audit/Settings. Diperbaiki dengan `devToolbar.enabled: !process.env.CI` di `astro.config.mjs` — toolbar tetap aktif untuk dev lokal biasa.
- Judul tab beranda versi Indonesia tergandakan ("Belajar C++ | Belajar C++") karena layout selalu menambahkan nama situs di belakang judul halaman, padahal judul beranda sudah berupa nama situs itu sendiri. Nama situs sekarang hanya ditambahkan bila belum ada di judul.
- Saat layanan eksekusi kode (Judge0) gangguan, playground hanya menampilkan error umum: endpoint `/api/run-code` membalas 502, dan Cloudflare di depan domain mengganti pesannya dengan teks polos `error code: 502`. Sekarang endpoint membalas 503 dengan kode `SERVICE_UNAVAILABLE`, dan playground lesson maupun halaman playground menampilkan pesan dwibahasa bahwa layanannya sedang gangguan dan itu bukan kesalahan kode pelajar. Pesan error playground lesson juga tidak lagi selalu berbahasa Indonesia di halaman `/en/`.

## [2026-08-24] (update 19) — Security & Build Fixes

### Fixed
- `npm audit` (24 vulnerabilities, termasuk 1 critical): `astro` 6.0.4 → 6.4.8 menutup 4 CVE XSS/SSRF nyata di Astro core (`define:vars` script sanitization, unescaped slot name, Host header SSRF di error page prerendered, server-island replay) — masih di major version yang sama, bukan migrasi besar. `@vercel/og` 0.11.1 → 1.0.1 (patch `sharp`/libvips) dan `vitest`/`@vitest/ui` 4.1.0 → 4.1.11 (patch `flatted` prototype pollution). Turun jadi 7 finding, semua build-time/dev-tooling only (Vite dev-server path traversal, `esbuild` Windows-only, `path-to-regexp` lewat `@vercel/routing-utils`, dan advisory ISR `@astrojs/vercel` yang dead code karena `vercel()` di sini tidak mengaktifkan ISR).
- 3 XSS lain (spread attribute name edge case, `transition:*` directive, View Transition animation properties) butuh Astro 7 — migrasi major version sungguhan karena repo ini masih pakai API content collection lama yang sudah ditinggalkan belajar-python/sql/golang. Belum dikerjakan, didokumentasikan sebagai proyek terpisah.
- **Vercel production build berisiko gagal** ("no longer installed by default now that Sätteri is the default Markdown processor") — `@astrojs/markdown-remark` cuma ke-resolve transitif (via `@astrojs/mdx` dan `astro` di versi berbeda, tidak ter-hoist ke top-level) padahal `astro.config.mjs` butuh itu untuk config `markdown.remarkPlugins`. Dipasang sebagai dependency langsung sebelum sempat benar-benar gagal di production (ditemukan proaktif setelah belajar-python mengalaminya).

## [2026-06-30] (update 18)

### Changed
- `package.json`: pin semua dependency `"latest"` ke versi exact yang terinstall — cegah versi berbeda antar environment dan konflik peer deps saat install ulang

## [2026-03-18] (update 17)

### Fixed
- `/api/og-image`: rename dari `og.png.ts` → `og-image.ts` — Vercel routing mengira `/api/og.png` adalah static file karena ekstensi `.png`, tidak diteruskan ke serverless function (500 error)
- `vitest.config.ts`: exclude `e2e/` dari Vitest agar file Playwright tidak dijalankan oleh Vitest (`test.describe() called here` error di CI)
- `vercel.json`: Cache-Control `immutable` 1 tahun untuk `/images/*.svg` agar browser cache diagram SVG

## [2026-03-18] (update 16)

### Added
- `/api/og.png`: endpoint dinamis untuk generate OG image PNG 1200x630 menggunakan `@vercel/og` (Satori) — menerima query params `title`, `description`, `lang`; desain dark dengan branding Belajar C++
- `src/env.d.ts`: referensi `astro/client` dan `.astro/types.d.ts` untuk fix tipe `import.meta.env` dan modul `astro:content` di CI

### Changed
- `BaseLayout.astro`: OG image default sekarang generated dinamis dari `/api/og.png?title=...&description=...` — setiap halaman otomatis punya OG image unik dengan judul dan deskripsinya sendiri
- `astro.config.mjs`: tambah `@vercel/og` ke `vite.ssr.noExternal`

### Fixed (CI)
- `ci.yml`: tambah langkah `astro sync` sebelum typecheck — sebelumnya CI gagal karena tipe `astro:content` belum di-generate

## [2026-03-18] (update 15)

### Added (Security)
- `vercel.json`: security headers untuk semua route
  - `X-Content-Type-Options: nosniff` — cegah MIME sniffing
  - `X-Frame-Options: DENY` — cegah clickjacking
  - `Referrer-Policy: strict-origin-when-cross-origin` — batasi info referrer
  - `Permissions-Policy` — matikan akses kamera, mikrofon, geolokasi, dan FLoC
  - `Content-Security-Policy` — batasi sumber script/style/font ke origin yang dikenal; `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`

## [2026-03-18] (update 14)

### Fixed
- `/api/run-code`: `JUDGE0_API_KEY` kini opsional — jika tidak dikonfigurasi, request tetap dikirim tanpa auth header (kompatibel dengan public instance `ce.judge0.com` yang gratis tanpa key)
- Default `JUDGE0_API_URL` diubah dari `judge0-ce.p.rapidapi.com` ke `ce.judge0.com`
- `.env.example`: diperbarui dengan dokumentasi 3 opsi konfigurasi (public instance, RapidAPI, self-hosted)

## [2026-03-18] (update 13)

### Added
- `.github/workflows/ci.yml`: GitHub Actions CI — typecheck + unit tests (vitest) + build + E2E (Playwright) pada setiap push/PR ke main; upload playwright-report sebagai artifact jika E2E gagal

### Fixed
- TypeScript: 5 error typecheck dibereskan
  - `ErrorBoundary.tsx`: tambah `override` modifier pada `componentDidCatch` dan `render`
  - `glossary.ts`: `term_en` → `termEn` (sesuai interface `GlossaryTerm`)
  - `progress.test.ts`: hapus import `vi` yang tidak dipakai
  - `smoke.test.ts`: hapus variabel `markComplete` yang tidak dipakai
- `playwright.config.ts`: ganti `npm run preview` → `npm run dev` (preview tidak bisa jalan dengan Vercel adapter); `reuseExistingServer` dimatikan di CI; timeout naik ke 120s

## [2026-03-18] (update 12)

### Added
- `ErrorBoundary.tsx`: React class component untuk menangkap render error pada komponen interaktif — menampilkan pesan fallback dengan `role="alert"` alih-alih blank screen
- Playwright E2E test setup: `playwright.config.ts` + `src/__tests__/e2e/smoke.test.ts` — 17 smoke test mencakup Home, Curriculum, Lesson, Glossary, Playground, Progress, Navigation, SEO
- `test-results/` dan `playwright-report/` ditambahkan ke `.gitignore`

### Fixed (Accessibility — WCAG 2.1)
- `Exercise.tsx`: radio `name="mc-option"` → `name="mc-{id}"` (semua Exercise di satu halaman membentuk satu radio group); tambah `role="alert"` pada feedback salah, `role="status"` pada badge Solved, `role="note"` pada penjelasan; wrapped dengan `ErrorBoundary`
- `QuizCard.tsx`: `aria-hidden` pada dot progress (dekoratif), `aria-live="polite"` pada penghitung soal, `role="note"` pada penjelasan; wrapped dengan `ErrorBoundary`

## [2026-03-18] (update 11)

### Fixed (E2E Tests)
- `smoke.test.ts`: perbaiki 5 selector Playwright yang gagal strict mode
  - `[data-unit-toggle]` → `[data-unit-card]` (atribut yang benar di curriculum.astro)
  - Breadcrumb nav: tambah `.first()` — header nav juga mengandung teks "Kurikulum"
  - Lesson `h1`: tambah `.first()` — MDX heading `# Hello, World!` merender `<h1>` kedua
  - Navigation links: scope ke `header` element untuk menghindari duplikat link di footer
- Semua 17 E2E smoke test kini passing (sebelumnya 12/17)

## [2026-03-18] (update 10)

### Fixed
- `manifest.json`: ganti referensi `icon-192.png` / `icon-512.png` yang tidak ada dengan `favicon.svg` yang sudah ada; tambah `start_url`, `scope`, `lang`
- `BaseLayout`: tambah `<link rel="manifest">` yang sebelumnya tidak ada sehingga manifest tidak di-load browser
- `/api/run-code`: return `503` dengan pesan jelas jika `JUDGE0_API_KEY` tidak dikonfigurasi — sebelumnya gagal diam-diam dengan "Submission failed"
- Font fallback: sudah handled via `display=swap` di Google Fonts URL + `system-ui, sans-serif` di `global.css` ✅ (tidak ada perubahan diperlukan)

## [2026-03-18] (update 9)

### Fixed
- `PageLayout`: tambah `id="main-content"` ke `<main>` — skip link "Langsung ke konten" dari BaseLayout sebelumnya tidak berfungsi di halaman non-lesson (curriculum, glossary, about, progress, playground)
- `/api/run-code`: tambah rate limiter 10 request/menit per IP (sliding window) — response `429` dengan header `Retry-After` jika limit terlewat, mencegah accidental loop dan abuse

## [2026-03-18] (update 8)

### Docs
- README diperbarui secara menyeluruh: badge versi + tests, fitur baru (Exercise, Glosarium, WCAG), Vitest di tech stack, struktur project lengkap (src/data/, src/__tests__/, vitest.config.ts, robots.txt), panduan menulis Exercise interaktif

## [2026-03-18] (update 7)

### Changed
- Bump versi ke `v1.0.0-beta.1` di `package.json` dan footer
- Update copyright tahun 2025 → 2026 di footer

## [2026-03-18] (update 6)

### Added
- Halaman Glosarium C++ (`/id/glossary`, `/en/glossary`) — 42 istilah dalam 7 kategori (Kompilasi, Dasar, Tipe Data, Kontrol Alur, Fungsi, Array & Struct, I/O) dengan definisi bilingual, contoh kode, dan tautan "lihat juga" antar istilah
- Link Glosarium di Footer navigation
- `public/robots.txt` — `Allow: /` dengan referensi ke sitemap

### Fixed (SEO)
- Tambah `<link rel="canonical">` ke `BaseLayout.astro` — semua halaman kini punya canonical URL eksplisit (sebelumnya hanya ada di OG meta)

## [2026-03-18] (update 5)

### Fixed (Accessibility — WCAG 2.1)
- Exercise: radio `name="mc-option"` diganti `name="mc-{id}"` — sebelumnya semua Exercise di satu halaman membentuk satu radio group
- Exercise: tambah `role="alert"` pada feedback salah, `role="status"` pada badge "Solved" agar screen reader mengumumkan hasilnya
- QuizCard: `aria-hidden` pada dot progress (dekoratif), `aria-live="polite"` pada penghitung soal, `role="note"` pada penjelasan
- Sidebar: `role="progressbar"` + `aria-valuenow/min/max` pada progress bar unit; `aria-hidden` pada ikon status (kunci, dot)
- ThemeToggle: `aria-hidden` pada SVG ikon; `aria-label` dinamis yang mendeskripsikan aksi ("Switch to dark/light mode")
- LanguageToggle: `aria-hidden` pada separator `|` dan teks ID/EN (redundan karena `aria-label` link sudah lengkap)
- Header: `aria-hidden` + `focusable="false"` pada semua SVG ikon dekoratif (logo, nav, hamburger, X)

## [2026-03-18] (update 4)

### Added
- Vitest setup (`vitest.config.ts`) dengan jsdom environment dan path alias `@/*`
- 63 unit tests: `src/__tests__/lib/progress.test.ts` (40 tests) dan `src/__tests__/lib/i18n.test.ts` (23 tests)
- Coverage: localStorage round-trip, streak logic, badge unlock conditions, unit/overall progress, exercise & quiz results, reset — serta t(), interpolate(), detectLanguage(), getOtherLang(), getLangName()

### Fixed
- Bug di `loadProgress()`: shallow-copy `DEFAULT_PROGRESS` menyebabkan array (`completedLessons`, `unlockedBadges`) menjadi shared reference — diatasi dengan `freshDefault()` yang selalu return array baru sehingga mutasi satu pemanggilan tidak bocor ke pemanggilan berikutnya

## [2026-03-18] (update 3)

### Added
- SVG diagram `loop-comparison.svg` — perbandingan while, for, do-while dalam flowchart (dark/light mode)
- SVG diagram `function-anatomy.svg` — anatomi fungsi C++ + call flow diagram
- SVG diagram `array-memory.svg` — visualisasi memori array dengan index
- Referensi semua gambar (compilation-flow, workflow, variabel-boxes, io-flow, operator, if-else) ke semua lesson EN yang sebelumnya tidak punya gambar

### Changed
- EN content audit: semua lesson EN sudah 97-100% parity dengan ID — tidak ada yang perlu dilengkapi

## [2026-03-18] (update 2)

### Added
- Exercise interaktif ke semua lesson ID unit-3 (Perulangan), unit-4 (Fungsi), unit-5 (Array), unit-6 (Struct & File I/O) — total 48 exercise baru
- Exercise interaktif ke semua lesson EN unit-0 sampai unit-6 — total 78 exercise dalam bahasa Inggris

### Fixed
- Import `{ Exercise }` yang salah posisi di unit-4 ID dipindah ke tepat setelah frontmatter
- Escaped quotes (`\"`) di dalam JSX attribute string EN files diganti single quotes agar tidak error build

## [2026-03-18]

### Added
- SVG diagram workflow programming (`public/images/workflow-diagram.svg`) dengan dark/light mode adaptive
- CHANGELOG.md untuk mencatat riwayat perubahan proyek

### Fixed
- Exercise components sekarang fully interactive — tambah `client:load` directive ke semua 24 Exercise di 12 lesson unit-1 dan unit-2 (sebelumnya tombol tidak bereaksi karena React tidak di-hydrate)
- Hapus teks centang (✓) dari label "Selesai" karena sudah ada SVG icon pada tombol mark complete

### Changed
- File dokumentasi internal (`PLAN.md`, `JUDGE0_SELF_HOSTED.md`, `judge0-portainer.yml`, `laporan_implementasi.md`) dipindahkan ke folder `.docs` dan di-ignore dari git

### Docs
- README diperbarui — hapus referensi ke file yang sudah dipindah ke `.docs`, tambah referensi ke `CHANGELOG.md`

## [2026-03-17] - v1.0.0

### Added
- Komponen Exercise interaktif pada semua lesson di unit-1 dan unit-2
- Scroll position save/restore functionality di lesson page
- Reading time tracker untuk setiap lesson
- SVG diagram workflow programming di lesson setup lingkungan
- Custom modal yang elegan menggantikan browser alert/confirm/prompt
- Medium priority dan nice-to-have features di playground
- Mobile-first UX untuk playground (snippet strip, spinner, auto-scroll, stdin collapsible)
- Syntax highlighting di playground CodeMirror
- Download button di playground
- Stdin input di playground component
- Copy button pada semua code block di halaman lesson
- SVG diagram yang responsive/adaptive
- SVG icons untuk menggantikan emoji features di home page
- Upgrade stats cards dan bottom CTA section di home
- Favicon SVG dengan design code bracket
- Judge0 self-hosted deployment guide (Oracle Cloud + Portainer)
- Judge0 self-hosted Portainer stack dengan API auth handling
- Unit 5 (Array & Data) dan Unit 6 (Struct & File I/O) lessons
- MIT license dan dokumentasi README lengkap
- English translations untuk Unit 1-6 (43 lessons)

### Fixed
- SyntaxError: const currentLink dideklarasikan dua kali di is:inline script
- Lesson page UX improvements (TOC sticky, reading progress, typography, i18n)
- Semua bug kritis di progress tracking
- Resolve all TypeScript errors dan add OG image
- Auto-scroll tidak agresif + cooldown 3s anti-spam run
- Copy button hanya muncul di code block berbahasa, bukan output block
- CodeMirror syntax highlighting di playground (hapus is:inline)
- Syntax highlighting playground — ganti basicSetup lama dengan stable API
- Playground CodeMirror editor tidak muncul + URL fallback
- Update site URL di astro.config.mjs ke domain aktual
- Tampilan scroll pada playground editor
- Playground snippets — konsisten std:: dan tambah 4 contoh baru
- Home page tampilkan semua 7 unit, hapus slice(0,4) dan tanda +
- Replace deprecated unescape/escape dengan Buffer di run-code API
- 404 issues: progress page, home CTA slug, GitHub URL
- Mobile hamburger menu tidak merespons pada non-lesson pages
- Hapus teks centang dari label Selesai (sudah ada SVG icon)

### Changed
- Ganti emoji badge dengan SVG icons di halaman progress
- Ganti browser alert/confirm/prompt dengan custom modal elegan
- Polish UI — hero illustration, nav icons, footer redesign, SVG fixes
- Lesson page UX — TOC sticky, reading progress, typography improvements

### Removed
- Deprecated is:inline script dari CodeMirror implementation
- Slice(0,4) limit dari unit display di home page

## [2026-03-16]

### Added
- MIT license dan dokumentasi README dengan full documentation
- Favicon SVG dengan design code bracket dan theme-color meta
- Judge0 self-hosted deployment guide (Oracle Cloud + Portainer)
- Judge0 self-hosted Portainer stack dengan update API auth handling
- Unit 2-4 lessons dengan redesign CodeBlock UI dan fix remark-directive

### Fixed
- Mobile hamburger menu not responding pada non-lesson pages
- Remark-directive configuration issues

### Changed
- Redesign CodeBlock UI untuk consistency

## [Initial Release - 2026-03-16]

### Added
- Initial repository setup dengan Astro v5 + React + TypeScript + Tailwind v4
- Unit 0 lessons
- Unit 1 lessons
- Basic playground dengan Code Runner functionality
- Progress tracking page
- Navigation dan layout structure

---

## Legacy Notes

Proyek dimulai dengan 3 initial commits untuk setup repositori pada 2026-03-16, kemudian berkembang pesat dengan penambahan:
- Unit 1-4 lessons lengkap
- Unit 5-6 lessons untuk Array, Data structures, Struct, dan File I/O
- English translations untuk 43 lessons
- Judge0 integration untuk code execution
- Comprehensive playground UI dengan syntax highlighting
- Exercise components interaktif
- Reading progress tracking dan UX improvements
