import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

export type Language = 'en' | 'id';

const STORAGE_KEY = 'mdlwrap:lang:v1';

/**
 * Indonesian translations keyed by the English source string.
 * Keys may contain `{name}` placeholders that are filled by t()/tp().
 */
const id: Record<string, string> = {
  // ── Common UI ──────────────────────────────────────────────────────────
  'All-Time': 'Sepanjang Masa',
  'Sample': 'Contoh',
  'Story': 'Cerita',
  'Overview': 'Ringkasan',
  'Posters': 'Poster',
  'New file': 'File baru',
  'Share card': 'Kartu bagikan',
  'Language': 'Bahasa',
  'Switch language': 'Ganti bahasa',
  'Close': 'Tutup',
  'Back': 'Kembali',
  'Next': 'Lanjut',
  'Share': 'Bagikan',
  'Share PNG': 'Bagikan PNG',
  'Unrated': 'Belum dinilai',
  'Movie': 'Film',
  'Series': 'Serial',
  'Movies': 'Film',
  'Drama': 'Drama',
  'Title': 'Judul',
  'Dropped': 'Berhenti',
  'Completed': 'Selesai',
  'Watching': 'Sedang nonton',
  'On hold': 'Ditunda',
  'Plan to watch': 'Rencana nonton',
  'Not interested': 'Tidak tertarik',
  'Watching now': 'Sedang nonton',
  'Credits': 'Kredit',
  'MDLWrap source': 'Sumber MDLWrap',
  '(poster enrichment)': '(pengayaan poster)',
  'Built with React, Vite & Tailwind CSS': 'Dibangun dengan React, Vite & Tailwind CSS',
  'title': 'judul',
  'titles': 'judul',
  'title watched': 'judul ditonton',
  'titles watched': 'judul ditonton',
  'finished title': 'judul selesai',
  'finished titles': 'judul selesai',
  'story': 'cerita',
  'stories': 'cerita',
  'poster': 'poster',
  'posters': 'poster',
  'hours': 'jam',
  'eps': 'eps',
  'rewatches': 'tonton ulang',

  // ── Top bar ────────────────────────────────────────────────────────────
  'Back to MDLWrap landing': 'Kembali ke beranda MDLWrap',
  'Select recap timeframe': 'Pilih rentang waktu rekap',
  'View mode': 'Mode tampilan',
  'Open poster studio': 'Buka studio poster',
  'Open poster studio — {n} missing poster': 'Buka studio poster — {n} poster hilang',
  'Open poster studio — {n} missing posters': 'Buka studio poster — {n} poster hilang',
  'Upload a new export': 'Unggah ekspor baru',
  'Share summary card': 'Bagikan kartu ringkasan',

  // ── App notices & footer ───────────────────────────────────────────────
  '{n} title has': '{n} judul',
  '{n} titles have': '{n} judul',
  'no finish date and is excluded from the {period} view.':
    'tidak punya tanggal selesai dan tidak dihitung di tampilan {period}.',
  'no finish date and are excluded from the {period} view.':
    'tidak punya tanggal selesai dan tidak dihitung di tampilan {period}.',
  '{n} undated title': '{n} judul tanpa tanggal',
  '{n} undated titles': '{n} judul tanpa tanggal',
  'excluded from {period}.': 'tidak dihitung di {period}.',
  'View all-time': 'Lihat sepanjang masa',
  'Switch to All-Time': 'Beralih ke Sepanjang Masa',
  '{n} item failed': '{n} item gagal',
  '{n} items failed': '{n} item gagal',
  'to fetch during export and may have missing metadata or dates. Your stats are computed from what was saved.':
    'diambil saat ekspor dan mungkin kehilangan metadata atau tanggal. Statistikmu dihitung dari data yang tersimpan.',
  'MDLWrap · computed 100% in your browser. Nothing was uploaded.':
    'MDLWrap · dihitung 100% di browser-mu. Tidak ada yang diunggah.',
  'Not affiliated with MyDramaList. Data from your MDL Exporter JSON.':
    'Tidak berafiliasi dengan MyDramaList. Data dari JSON MDL Exporter milikmu.',
  'Browser storage is full, so this poster only lasts for this session. Export a poster pack to keep your changes.':
    'Penyimpanan browser penuh, jadi poster ini hanya bertahan selama sesi ini. Ekspor pak poster untuk menyimpan perubahanmu.',

  // ── Landing header & hero ──────────────────────────────────────────────
  'MDLWrap home': 'Beranda MDLWrap',
  '100% local': '100% lokal',
  'The yearly recap for your drama list': 'Rekap tahunan untuk daftar dramamu',
  'Your drama year,': 'Tahun dramamu,',
  'unwrapped.': 'terungkap.',
  'Turn an export from': 'Ubah ekspor dari',
  'into a cinematic story of your watching year — the hours, the obsessions, the hottest takes, and the title that owned your heart.':
    'menjadi cerita sinematik tentang tahun nontonmu — jam-jamnya, obsesinya, opini paling panas, dan judul yang menguasai hatimu.',
  'core stats': 'statistik inti',
  'bonus obsessions': 'obsesi bonus',
  'ways to view': 'cara melihat',
  'Upload your JSON': 'Unggah JSON-mu',
  'Try with sample data': 'Coba dengan data contoh',
  'Resume last recap': 'Lanjutkan rekap terakhir',
  'Your list stays yours.': 'Daftarmu tetap milikmu.',
  'Everything is parsed and calculated right here in your browser. No uploads, no accounts, no tracking.':
    'Semua diurai dan dihitung langsung di browser-mu. Tanpa unggah, tanpa akun, tanpa pelacakan.',
  'Now showing': 'Sedang tayang',
  'Reading your list…': 'Membaca daftarmu…',
  'Drop your export here': 'Letakkan ekspormu di sini',
  'Release to unwrap your year.': 'Lepaskan untuk membuka tahunmu.',
  'Use the .json file downloaded from MDL Exporter (schema v1.0.0).':
    'Gunakan file .json yang diunduh dari MDL Exporter (skema v1.0.0).',
  'Choose JSON file': 'Pilih file JSON',
  'Upload MDL Exporter JSON': 'Unggah JSON MDL Exporter',
  'That file is over 80 MB. Double-check that you picked the right export.':
    'File itu lebih dari 80 MB. Pastikan kamu memilih ekspor yang benar.',
  'Could not read that file. Make sure it is an MDL Exporter JSON export.':
    'Tidak bisa membaca file itu. Pastikan itu ekspor JSON MDL Exporter.',
  'No export handy yet?': 'Belum punya ekspor?',
  'Preview with sample data': 'Pratinjau dengan data contoh',

  // ── Landing tutorial ───────────────────────────────────────────────────
  'Export tutorial': 'Tutorial ekspor',
  'From MyDramaList to recap in four steps.': 'Dari MyDramaList ke rekap dalam empat langkah.',
  'MDLWrap reads a JSON file made by the free MDL Exporter userscript. Install it once, then export your list whenever you want a fresh recap.':
    'MDLWrap membaca file JSON dari userscript gratis MDL Exporter. Pasang sekali, lalu ekspor daftarmu kapan pun kamu ingin rekap baru.',
  'Install from Greasy Fork': 'Pasang dari Greasy Fork',
  'Install a userscript manager': 'Pasang pengelola userscript',
  'Add Tampermonkey or Violentmonkey to your browser — it lets userscripts run on MyDramaList.':
    'Tambahkan Tampermonkey atau Violentmonkey ke browser-mu — keduanya menjalankan userscript di MyDramaList.',
  'Install MDL Exporter': 'Pasang MDL Exporter',
  'Open the script page on Greasy Fork and click “Install this script”. Confirm the install in your userscript manager if it asks.':
    'Buka halaman skrip di Greasy Fork lalu klik “Install this script”. Konfirmasi pemasangan di pengelola userscript jika diminta.',
  'Raw userscript': 'Userscript mentah',
  'Export your dramalist': 'Ekspor dramalist-mu',
  'Open your MyDramaList dramalist page and click the MDL Exporter button on the page. Choose what to include (watch dates, metadata, full cast), start the export and wait for the JSON download to finish.':
    'Buka halaman dramalist MyDramaList-mu dan klik tombol MDL Exporter di halaman itu. Pilih isinya (tanggal nonton, metadata, cast lengkap), mulai ekspor, lalu tunggu unduhan JSON selesai.',
  'Keep the tab open while metadata is fetched.': 'Biarkan tab tetap terbuka selama metadata diambil.',
  'Upload the JSON here': 'Unggah JSON di sini',
  'Drop the downloaded .json file into the upload box above. MDLWrap instantly builds your story slides and full stats dashboard in your browser.':
    'Letakkan file .json yang sudah diunduh ke kotak unggah di atas. MDLWrap langsung menyusun slide cerita dan dasbor statistik lengkap di browser-mu.',
  'Missing posters? Open Poster studio after loading to add them by URL, upload an image, or fetch them via Kuryana.':
    'Poster hilang? Buka studio Poster setelah memuat data untuk menambah lewat URL, mengunggah gambar, atau mengambilnya via Kuryana.',
  'Good to know before you export': 'Perlu diketahui sebelum ekspor',
  "Don't see the export button?": 'Tidak melihat tombol ekspor?',
  'Make sure your userscript manager is enabled and MDL Exporter is switched on, then refresh your dramalist page.':
    'Pastikan pengelola userscript aktif dan MDL Exporter menyala, lalu muat ulang halaman dramalist-mu.',
  'Export taking a while?': 'Ekspor lama?',
  'Metadata fetching visits each title page. Use the safe speed preset if MyDramaList rate-limits you, and keep the tab open until the JSON downloads.':
    'Pengambilan metadata mengunjungi tiap halaman judul. Gunakan preset kecepatan aman jika MyDramaList membatasi laju, dan biarkan tab terbuka sampai JSON terunduh.',
  'Where did the file go?': 'Ke mana file-nya pergi?',
  "Check your browser's Downloads folder for a file named like":
    'Periksa folder Unduhan browser-mu untuk file bernama seperti',
  'Exported without metadata?': 'Ekspor tanpa metadata?',
  'You can still upload it — titles just show fewer details, and you can add missing posters in Poster studio. The':
    'Kamu tetap bisa mengunggahnya — detail judul lebih sedikit, dan poster yang hilang bisa ditambah di studio Poster.',
  'MDL Exporter GitHub repo': 'Repo GitHub MDL Exporter',
  'has the full options guide.': 'punya panduan opsi lengkapnya.',
  'MDLWrap — a love letter to finishing a drama at 3 a.m.':
    'MDLWrap — surat cinta untuk menamatkan drama jam 3 pagi.',
  'Not affiliated with MyDramaList. Your export stays on your device unless you choose to fetch posters.':
    'Tidak berafiliasi dengan MyDramaList. Ekspormu tetap di perangkatmu kecuali kamu memilih mengambil poster.',

  // ── Share card modal ───────────────────────────────────────────────────
  'Close share card': 'Tutup kartu bagikan',
  'Download PNG': 'Unduh PNG',
  'Preparing posters…': 'Menyiapkan poster…',
  'Rendering PNG…': 'Merender PNG…',
  'Shareable summary card': 'Kartu ringkasan yang bisa dibagikan',
  'Posters are inlined before export so the PNG matches the preview. Nothing leaves your device.':
    'Poster disematkan sebelum ekspor agar PNG sama dengan pratinjau. Tidak ada yang keluar dari perangkatmu.',
  'Could not render the PNG. Try again, or switch to Overview and retry.':
    'Tidak bisa merender PNG. Coba lagi, atau beralih ke Ringkasan lalu ulangi.',

  // ── Summary card ───────────────────────────────────────────────────────
  '{period} recap': 'Rekap {period}',
  'in feelings.': 'penuh perasaan.',
  'Top genre': 'Genre teratas',
  'Favorite actor': 'Aktor favorit',
  'Top country': 'Negara teratas',
  'Peak month': 'Bulan puncak',
  'avg. score': 'rata-rata skor',
  'Monthly pulse': 'Denyut bulanan',
  'peak: {month}': 'puncak: {month}',
  'no dated titles': 'tidak ada judul bertanggal',
  '100% client-side · stays on your device': '100% di browser · tetap di perangkatmu',

  // ── Monthly chart & histogram ──────────────────────────────────────────
  'Monthly activity chart': 'Grafik aktivitas bulanan',
  '{month}: {titles} titles, {episodes} episodes, {hours} hours':
    '{month}: {titles} judul, {episodes} episode, {hours} jam',
  '+{n} more': '+{n} lagi',
  '{episodes} eps · {hours}h': '{episodes} eps · {hours} jam',
  'No ratings yet — every score is still a blank page.':
    'Belum ada rating — setiap skor masih halaman kosong.',
  'Harsh': 'Kejam',
  'Generous': 'Murah hati',
  'No tags to show here yet.': 'Belum ada tag untuk ditampilkan.',
  'Not enough metadata for this one yet.': 'Metadata untuk bagian ini belum cukup.',
  'Poster for {title}': 'Poster untuk {title}',
  '{title} poster fallback': 'Poster cadangan {title}',
  'avg {score}': 'rata-rata {score}',

  // ── Dashboard ──────────────────────────────────────────────────────────
  'Overview grid · {period}': 'Grid ringkasan · {period}',
  "@{username}'s full recap.": 'Rekap lengkap @{username}.',
  'All 12 core metrics and 10 bonus obsessions, in one place.':
    'Semua 12 metrik inti dan 10 obsesi bonus, di satu tempat.',
  '{n} completed titles': '{n} judul selesai',
  'The big picture': 'Gambaran besar',
  'You finished': 'Kamu menyelesaikan',
  '{n} other title logged in this period (watching / dropped / on hold) is not counted as completed. ':
    '{n} judul lain yang tercatat di periode ini (sedang nonton / berhenti / ditunda) tidak dihitung selesai. ',
  '{n} other titles logged in this period (watching / dropped / on hold) are not counted as completed. ':
    '{n} judul lain yang tercatat di periode ini (sedang nonton / berhenti / ditunda) tidak dihitung selesai. ',
  'Only completed titles count as watched. Movies count as titles, not episodes. ':
    'Hanya judul berstatus selesai yang dihitung ditonton. Film dihitung judul, bukan episode. ',
  'Runtime is estimated for {n} title using type-based fallbacks.':
    'Durasi {n} judul diperkirakan memakai cadangan berbasis tipe.',
  'Runtime is estimated for {n} titles using type-based fallbacks.':
    'Durasi {n} judul diperkirakan memakai cadangan berbasis tipe.',
  'All titles in this timeframe had real runtimes.':
    'Semua judul di rentang ini punya durasi asli.',
  'Titles watched': 'Judul ditonton',
  '{movies} movies · {series} series': '{movies} film · {series} serial',
  'Watch time': 'Waktu nonton',
  'Episodes watched': 'Episode ditonton',
  'incl. {n} rewatch eps': 'termasuk {n} eps tonton ulang',
  'movies excluded': 'film tidak dihitung',
  'Average rating': 'Rating rata-rata',
  '{n} rated titles': '{n} judul dinilai',
  'Rating persona & distribution': 'Persona rating & distribusi',
  'The Unrated Mystery': 'Misteri Tanpa Rating',
  '{rated} of {total} finished titles rated ({pct}). Unrated titles are excluded.':
    '{rated} dari {total} judul selesai sudah dinilai ({pct}). Judul tanpa rating tidak dihitung.',
  'Unrated titles are excluded from averages, rankings and the histogram.':
    'Judul tanpa rating tidak dihitung dalam rata-rata, peringkat, dan histogram.',
  'Top 5 genres': '5 genre teratas',
  'Mostly {name}.': 'Mayoritas {name}.',
  'Genres': 'Genre',
  'Favorite country': 'Negara favorit',
  'Countries': 'Negara',
  'Share of finished titles with country metadata.': 'Porsi judul selesai yang punya metadata negara.',
  'Networks & tropes': 'Network & trope',
  'Platforms': 'Platform',
  'Top tropes & tags': 'Trope & tag teratas',
  'Movie of the Year': 'Film Tahun Ini',
  'Series of the Year': 'Serial Tahun Ini',
  'Movie of the Year · #2': 'Film Tahun Ini · #2',
  'Movie of the Year · #3': 'Film Tahun Ini · #3',
  'Series of the Year · #2': 'Serial Tahun Ini · #2',
  'Series of the Year · #3': 'Serial Tahun Ini · #3',
  'Highest user-rated movie. Tie-break: MDL score, rewatches, most recent finish.':
    'Film dengan rating pengguna tertinggi. Pemecah seri: skor MDL, tonton ulang, lalu yang paling baru selesai.',
  'No rated movies in this timeframe.': 'Tidak ada film berating di rentang ini.',
  'Highest user-rated series or drama, plus the top-3 podium.':
    'Serial atau drama dengan rating pengguna tertinggi, plus podium 3 teratas.',
  'No rated series in this timeframe.': 'Tidak ada serial berating di rentang ini.',
  'Most watched title': 'Judul paling banyak ditonton',
  'Longest binge': 'Maraton terlama',
  'Longest binge · rewatch fallback': 'Maraton terlama · cadangan tonton ulang',
  'Biggest hidden gem': 'Permata tersembunyi terbesar',
  'Biggest unpopular opinion': 'Opini tidak populer terbesar',
  'No rewatches logged, so this is the title with the biggest total runtime.':
    'Tidak ada tonton ulang tercatat, jadi ini judul dengan total durasi terbesar.',
  'Includes {episodes} episodes and {runtime} of runtime.':
    'Termasuk {episodes} episode dan {runtime} durasi.',
  'Includes {runtime} of runtime.': 'Termasuk {runtime} durasi.',
  '{runtime} total runtime': '{runtime} total durasi',
  '{n} episodes incl. rewatches': '{n} episode termasuk tonton ulang',
  '{n} eps': '{n} eps',
  'total runtime': 'total durasi',
  'Finish a title to unlock this card.': 'Selesaikan satu judul untuk membuka kartu ini.',
  'Monthly activity': 'Aktivitas bulanan',
  '{month} was your peak month.': '{month} adalah bulan puncakmu.',
  '{titles} titles · {episodes} eps': '{titles} judul · {episodes} eps',
  'All-Time view aggregates months across all years. Hover or tap a bar for details.':
    'Tampilan Sepanjang Masa menggabungkan bulan dari semua tahun. Arahkan kursor atau ketuk batang untuk detail.',
  'Based on date_finish. Hover or tap a bar for titles, episodes and hours.':
    'Berdasarkan date_finish. Arahkan kursor atau ketuk batang untuk judul, episode, dan jam.',
  'Hot take · You vs MDL': 'Opini panas · Kamu vs MDL',
  'Your boldest opinions.': 'Opini paling beranimu.',
  'Hidden gem': 'Permata tersembunyi',
  'Unpopular opinion': 'Opini tidak populer',
  'Needs both scores.': 'Perlu kedua skor.',
  'You {mine} · MDL {global}': 'Kamu {mine} · MDL {global}',
  'Favorite people': 'Orang favorit',
  'Who kept showing up.': 'Yang terus muncul.',
  'Most frequent credits, tie-broken by average score. Supporting Actor MVP uses Support Role credits.':
    'Kredit paling sering muncul, seri dipecah oleh rata-rata skor. Aktor Pendukung Terbaik memakai kredit Support Role.',
  'Director': 'Sutradara',
  'Actor': 'Aktor',
  'Actor role filter': 'Filter peran aktor',
  'Main': 'Utama',
  'All': 'Semua',
  'All roles': 'Semua peran',
  'Supporting actor MVP': 'Aktor pendukung terbaik',
  'Screenwriter': 'Penulis skenario',
  'No credits in this timeframe.': 'Tidak ada kredit di rentang ini.',
  'Release era': 'Era rilis',
  'Your watchlist travelled through time.': 'Daftar nontonmu menjelajah waktu.',
  'Release era · {year}': 'Era rilis · {year}',
  'Oldest: {title} ({year})': 'Tertua: {title} ({year})',
  'released in {year} · {older} older classics': 'rilis tahun {year} · {older} klasik lama',
  'No release years available.': 'Tahun rilis tidak tersedia.',
  'Completion rate & watchlist': 'Tingkat penyelesaian & daftar nonton',
  '{pct} completion rate.': 'tingkat penyelesaian {pct}.',
  'No finished-or-dropped titles yet.': 'Belum ada judul selesai atau berhenti.',
  'Completion rate compares completed vs dropped in this timeframe. Watchlist counts come from your full export.':
    'Tingkat penyelesaian membandingkan selesai vs berhenti di rentang ini. Jumlah daftar nonton diambil dari seluruh ekspormu.',
  'completed': 'selesai',
  'TBW mountain': 'Gunung TBW',
  'TBW Mountain': 'Gunung TBW',
  'Fun watch-time comparisons': 'Perbandingan waktu nonton seru',
  'The hours, in perspective.': 'Jam-jam itu, dalam perspektif.',
  'Conversions use round numbers: 24-hour days, 7-hour Jakarta–Seoul flights, 40-hour work weeks, 2-hour feature films.':
    'Konversi memakai angka bulat: hari 24 jam, penerbangan Jakarta–Seoul 7 jam, minggu kerja 40 jam, film 2 jam.',
  'No watch time yet to compare.': 'Belum ada waktu nonton untuk dibandingkan.',

  // ── Story mode ─────────────────────────────────────────────────────────
  'Cover': 'Sampul',
  'MDLWrap presents · {period}': 'MDLWrap mempersembahkan · {period}',
  'Every era,': 'Setiap era,',
  'Use ← → on your keyboard, swipe, or tap the arrows to move through your story.':
    'Gunakan ← → di keyboard, geser, atau ketuk panah untuk berpindah cerita.',
  "A private look back at @{username}'s {count} {titles} — the hours, the obsessions, and the opinions nobody asked for.":
    'Kilas balik privat untuk @{username}: {count} {titles} — jam-jamnya, obsesinya, dan opini yang tidak diminta siapa pun.',
  'Hours watched': 'Jam ditonton',
  'Average score': 'Skor rata-rata',
  'Core 01 · Total watch time': 'Inti 01 · Total waktu nonton',
  'You spent': 'Kamu menghabiskan',
  '{hours} hours': '{hours} jam',
  'in other worlds.': 'di dunia lain.',
  "That's {runtime} of drama and film — calculated from episodes seen, movies, and every logged rewatch.":
    'Itu {runtime} drama dan film — dihitung dari episode yang ditonton, film, dan setiap tonton ulang yang tercatat.',
  'Estimated runtime: {n} title had no duration and used labeled fallbacks (Movie 110m, Drama / TV Show 60m, Special 45m).':
    'Perkiraan durasi: {n} judul tanpa durasi memakai cadangan berlabel (Film 110m, Drama / TV Show 60m, Spesial 45m).',
  'Estimated runtime: {n} titles had no duration and used labeled fallbacks (Movie 110m, Drama / TV Show 60m, Special 45m).':
    'Perkiraan durasi: {n} judul tanpa durasi memakai cadangan berlabel (Film 110m, Drama / TV Show 60m, Spesial 45m).',
  'Every title in this timeframe had a real runtime — no fallback estimates needed.':
    'Semua judul di rentang ini punya durasi asli — tanpa perkiraan cadangan.',
  'Total watch time': 'Total waktu nonton',
  '{minutes} minutes · {runtime}': '{minutes} menit · {runtime}',
  '↻ {n} rewatch episodes included': '↻ termasuk {n} episode tonton ulang',
  'No rewatches logged': 'Tidak ada tonton ulang tercatat',
  'Movies + series included': 'Termasuk film + serial',
  'Movies, series & episodes': 'Film, serial & episode',
  'Core 02 & 03 · Titles and episodes': 'Inti 02 & 03 · Judul dan episode',
  'Completed titles in this timeframe, split between movies and series.':
    'Judul selesai di rentang ini, dipisah antara film dan serial.',
  'Also logged in this period but not counted as finished: {n} {titles} (watching, dropped or on hold).':
    'Juga tercatat di periode ini tapi tidak dihitung selesai: {n} {titles} (sedang nonton, berhenti, atau ditunda).',
  'Only completed titles are counted as watched. Movies count as one title, not as episodes.':
    'Hanya judul selesai yang dihitung ditonton. Film dihitung satu judul, bukan episode.',
  'Feature-length stories — each counted as one watched title.':
    'Cerita panjang — masing-masing dihitung satu judul ditonton.',
  'Total episodes watched': 'Total episode ditonton',
  '{n} episodes watched': '{n} episode ditonton',
  '{n} rewatch episodes.': '{n} episode tonton ulang.',
  'Movies are excluded from episode counts and shown separately.':
    'Film tidak dihitung dalam jumlah episode dan ditampilkan terpisah.',
  'Rating persona': 'Persona rating',
  'Core 04 · Average rating': 'Inti 04 · Rating rata-rata',
  'Your rating persona:': 'Persona ratingmu:',
  'Unrated titles are excluded from the average and the histogram.':
    'Judul tanpa rating tidak dihitung dalam rata-rata dan histogram.',
  '{rated} of {total} finished titles were rated ({pct}).':
    '{rated} dari {total} judul selesai sudah dinilai ({pct}).',
  'No rated titles in this timeframe yet.': 'Belum ada judul berating di rentang ini.',
  '{n} rated {titles}': '{n} {titles} dinilai',
  'Score distribution · 1–10': 'Distribusi skor · 1–10',
  'Top genres': 'Genre teratas',
  'Core 05 · Top genres': 'Inti 05 · Genre teratas',
  'Your comfort zone has a name.': 'Zona nyamanmu punya nama.',
  'The genres that show up most often across the titles you finished.':
    'Genre yang paling sering muncul di judul-judul yang kamu selesaikan.',
  '#1 genre': 'Genre #1',
  '{n} {titles} carried this genre.': '{n} {titles} membawa genre ini.',
  'Top 5 breakdown': 'Rincian 5 teratas',
  'No genre metadata in this timeframe. Try All-Time or export again with metadata enabled.':
    'Tidak ada metadata genre di rentang ini. Coba Sepanjang Masa atau ekspor ulang dengan metadata aktif.',
  'Core 06 & 07 · Favorite people': 'Inti 06 & 07 · Orang favorit',
  'The faces behind your feelings.': 'Wajah-wajah di balik perasaanmu.',
  'Most frequent credits across finished titles. Ties go to the highest average score.':
    'Kredit paling sering muncul di judul selesai. Seri dimenangkan rata-rata skor tertinggi.',
  "Favorite Actor defaults to Main Role so cameos and supporting veterans don't steal the crown. Use the toggle to see all roles.":
    'Aktor Favorit memakai peran Utama secara default agar cameo dan aktor pendukung senior tidak merebut mahkota. Gunakan tombol untuk melihat semua peran.',
  'Favorite director': 'Sutradara favorit',
  'Directors of the titles you finished.': 'Sutradara dari judul yang kamu selesaikan.',
  'Counted from Main Role credits only.': 'Dihitung hanya dari kredit Main Role.',
  'Counted from every credited role, including cameos.': 'Dihitung dari semua peran yang dikreditkan, termasuk cameo.',
  'Most frequent Support Role credits.': 'Kredit Support Role paling sering muncul.',
  'Favorite screenwriter': 'Penulis skenario favorit',
  'The writers behind your finished titles.': 'Para penulis di balik judul yang kamu selesaikan.',
  'Places, platforms & tropes': 'Tempat, platform & trope',
  'Core 08 & Bonus · Places, platforms, tropes': 'Inti 08 & Bonus · Tempat, platform, trope',
  'Where your heart wandered.': 'Ke mana hatimu berkelana.',
  'Favorite country, top networks, and the tropes you keep coming back for.':
    'Negara favorit, network teratas, dan trope yang terus kamu cari.',
  '{count} of {total} finished titles': '{count} dari {total} judul selesai',
  'No country metadata yet.': 'Belum ada metadata negara.',
  'Top networks': 'Network teratas',
  'Core 09 · Movie of the Year': 'Inti 09 · Film Tahun Ini',
  'The movie that stayed with you.': 'Film yang melekat di ingatanmu.',
  'Highest user rating among finished movies. Ties break by MDL score, rewatches, then recency.':
    'Rating pengguna tertinggi di antara film selesai. Seri dipecah oleh skor MDL, tonton ulang, lalu yang terbaru.',
  'No rated movies in this timeframe. Rate a movie or switch the timeframe to All-Time to crown one.':
    'Tidak ada film berating di rentang ini. Beri rating film atau beralih ke Sepanjang Masa untuk memahkotai satu.',
  'Bonus 01 · Series of the Year': 'Bonus 01 · Serial Tahun Ini',
  'Your series of the year.': 'Serial tahun ini versimu.',
  'Highest user-rated series or drama, with the podium behind it.':
    'Serial atau drama dengan rating pengguna tertinggi, lengkap dengan podium di belakangnya.',
  'No rated series in this timeframe. Rate a drama or switch to All-Time to crown one.':
    'Tidak ada serial berating di rentang ini. Beri rating drama atau beralih ke Sepanjang Masa untuk memahkotai satu.',
  'Most watched': 'Paling banyak ditonton',
  'Core 10 · Most watched title': 'Inti 10 · Judul paling banyak ditonton',
  'Core 10 · Longest binge (rewatch fallback)': 'Inti 10 · Maraton terlama (cadangan tonton ulang)',
  "The one you couldn't leave behind.": 'Yang tidak bisa kamu tinggalkan.',
  'No rewatches logged — so here’s the longest binge.': 'Tidak ada tonton ulang tercatat — jadi inilah maraton terlama.',
  'No title in this timeframe has a rewatch count above zero, so the crown passes to the title with the most total runtime.':
    'Tidak ada judul di rentang ini dengan jumlah tonton ulang di atas nol, jadi mahkota beralih ke judul dengan total durasi terbesar.',
  '{n} episodes of total runtime': '{n} episode total durasi',
  'Feature film runtime': 'Durasi film layar lebar',
  'your score {score}': 'skormu {score}',
  'Finish a title in this timeframe to unlock this card.':
    'Selesaikan satu judul di rentang ini untuk membuka kartu ini.',
  'Core 11 & 12 · Monthly activity': 'Inti 11 & 12 · Aktivitas bulanan',
  'Your year had a rhythm.': 'Tahunmu punya irama.',
  'Titles mapped by their finish date. Hover or tap a bar to see titles, episodes and hours.':
    'Judul dipetakan berdasarkan tanggal selesai. Arahkan kursor atau ketuk batang untuk melihat judul, episode, dan jam.',
  'No finish dates fall inside this timeframe.': 'Tidak ada tanggal selesai di rentang ini.',
  'All-Time view aggregates every finished title by calendar month across all years.':
    'Tampilan Sepanjang Masa menggabungkan semua judul selesai per bulan kalender dari semua tahun.',
  'Most active month is derived from titles finished in {period}.':
    'Bulan paling aktif dihitung dari judul yang selesai di {period}.',
  'Most active month': 'Bulan paling aktif',
  '{titles} titles · {episodes} eps · {hours}h': '{titles} judul · {episodes} eps · {hours} jam',
  'Hot takes': 'Opini panas',
  'Bonus 02 · Hot take: you vs MDL': 'Bonus 02 · Opini panas: kamu vs MDL',
  'Your hottest takes.': 'Opini paling panasmu.',
  'Your score minus the MDL community score. The farther from zero, the bolder the opinion.':
    'Skormu dikurangi skor komunitas MDL. Makin jauh dari nol, makin berani opininya.',
  'You rated this {points} points above the crowd.': 'Kamu menilai ini {points} poin di atas orang banyak.',
  'The crowd is {points} points higher on this one than you.': 'Orang banyak {points} poin lebih tinggi untuk judul ini darimu.',
  'Needs both a personal score and an MDL community score to calculate this take.':
    'Perlu skor pribadi dan skor komunitas MDL untuk menghitung opini ini.',
  'Bonus 07 · Release era': 'Bonus 07 · Era rilis',
  'How far back in time your watchlist went — and how much of it was released this year.':
    'Seberapa jauh daftar nontonmu menjelajah waktu — dan berapa banyak yang rilis tahun ini.',
  'released in {year}': 'rilis tahun {year}',
  '{older} older classics': '{older} klasik lama',
  '{n} newer': '{n} lebih baru',
  'Oldest watched: {title} ({year})': 'Tertua ditonton: {title} ({year})',
  'Bonus 08 · Completion rate & watchlist': 'Bonus 08 · Tingkat penyelesaian & daftar nonton',
  'Completion & watchlist': 'Penyelesaian & daftar nonton',
  'You finish what you start. Mostly.': 'Kamu menyelesaikan apa yang dimulai. Kebanyakan.',
  'Some stories are easier to leave.': 'Sebagian cerita lebih mudah ditinggalkan.',
  'Completed vs dropped in this timeframe — plus the current state of your watchlist across the whole export.':
    'Selesai vs berhenti di rentang ini — plus kondisi daftar nontonmu saat ini di seluruh ekspor.',
  'completion rate': 'tingkat penyelesaian',
  '{n} completed': '{n} selesai',
  '{n} dropped': '{n} berhenti',
  'Titles waiting on your plan-to-watch pile': 'Judul yang menunggu di tumpukan rencana nontonmu',
  'Fun comparisons': 'Perbandingan seru',
  'Bonus 09 · Fun watch-time comparisons': 'Bonus 09 · Perbandingan waktu nonton seru',
  '{hours} hours is a lot of drama. Here is what else it could be.':
    '{hours} jam itu banyak sekali drama. Ini padanannya.',
  'Finish a few titles to see your watch time translated into everyday adventures.':
    'Selesaikan beberapa judul untuk melihat waktu nontonmu diubah menjadi petualangan sehari-hari.',
  'Watch time is an estimate because some titles used fallback runtimes.':
    'Waktu nonton adalah perkiraan karena beberapa judul memakai durasi cadangan.',
  'Conversions use round numbers: 24-hour days, 7-hour flights, 40-hour work weeks, 2-hour films.':
    'Konversi memakai angka bulat: hari 24 jam, penerbangan 7 jam, minggu kerja 40 jam, film 2 jam.',
  "That's a wrap": 'Selesai sudah',
  'You came. You watched. You have receipts.': 'Kamu datang. Kamu menonton. Kamu punya bukti.',
  'Take the summary card with you — or dive into the full overview grid for every stat.':
    'Bawa kartu ringkasannya — atau selami grid ringkasan lengkap untuk setiap statistik.',
  '{n} titles': '{n} judul',
  '{n} episodes': '{n} episode',
  'Favorite people:': 'Orang favorit:',
  'Top genre:': 'Genre teratas:',
  'Rating persona:': 'Persona rating:',
  'Download share card': 'Unduh kartu bagikan',
  'Open overview grid': 'Buka grid ringkasan',
  'Switch the timeframe in the top bar at any time to see another year or your All-Time recap.':
    'Ganti rentang waktu di bilah atas kapan pun untuk melihat tahun lain atau rekap Sepanjang Masa.',
  'Previous slide': 'Slide sebelumnya',
  'Story slides': 'Slide cerita',
  'Go to slide {n}: {label}': 'Ke slide {n}: {label}',
  '#1 pick': 'Pilihan #1',
  'Finished {date}': 'Selesai {date}',
  'Not enough credit metadata in this timeframe.': 'Metadata kredit di rentang ini belum cukup.',

  // ── Poster studio ──────────────────────────────────────────────────────
  'Poster studio': 'Studio poster',
  'Make the featured posters look right.': 'Buat poster unggulan terlihat pas.',
  'Only titles that show a poster in your {period} wrap — top picks, most watched, and hot takes. The rest of the wrap is listed at the bottom.':
    'Hanya judul yang menampilkan poster di wrap {period} milikmu — pilihan teratas, paling banyak ditonton, dan opini panas. Sisa wrap tercantum di bawah.',
  'No featured posters in this wrap': 'Tidak ada poster unggulan di wrap ini',
  'Titles only get a poster here when they appear as a top pick, most watched, or hot take in your {period} wrap.':
    'Judul hanya mendapat poster di sini jika muncul sebagai pilihan teratas, paling banyak ditonton, atau opini panas di wrap {period} milikmu.',
  'Close poster studio': 'Tutup studio poster',
  'Stop fetching': 'Hentikan pengambilan',
  'Fetch missing via Kuryana': 'Ambil yang hilang via Kuryana',
  'Nothing featured in this wrap.': 'Tidak ada yang diunggulkan di wrap ini.',
  'Every featured poster is set.': 'Semua poster unggulan sudah terpasang.',
  '{missing} of {total} featured {posters} missing': '{missing} dari {total} {posters} unggulan hilang',
  'Fetching {done}/{total}…': 'Mengambil {done}/{total}…',
  'Checking cache…': 'Memeriksa cache…',
  'Last fetch': 'Pengambilan terakhir',
  '{n} found': '{n} ditemukan',
  '{n} failed': '{n} gagal',
  '{n} not found': '{n} tidak ditemukan',
  'Stopped early.': 'Dihentikan lebih awal.',
  'Found {n} poster': 'Ditemukan {n} poster',
  'Found {n} posters': 'Ditemukan {n} poster',
  'Unofficial MDL scraper at': 'Scraper MDL tidak resmi di',
  "— sends only missing featured titles' slugs, only when you tap fetch.":
    '— hanya mengirim slug judul unggulan yang hilang, hanya saat kamu mengetuk ambil.',
  'Custom poster': 'Poster kustom',
  'From export': 'Dari ekspor',
  'Missing poster': 'Poster hilang',
  'Edit': 'Ubah',
  'Add': 'Tambah',
  'Poster image URL for {title}': 'URL gambar poster untuk {title}',
  'Save URL': 'Simpan URL',
  'Upload image': 'Unggah gambar',
  'Fetch via Kuryana': 'Ambil via Kuryana',
  'Open on MDL': 'Buka di MDL',
  'Remove custom': 'Hapus kustom',
  'Paste a direct image URL starting with https:// — or upload an image file.':
    'Tempel URL gambar langsung yang diawali https:// — atau unggah file gambar.',
  'Could not read that image.': 'Tidak bisa membaca gambar itu.',
  'Kuryana has no poster for this title. Try pasting an image URL or uploading a file.':
    'Kuryana tidak punya poster untuk judul ini. Coba tempel URL gambar atau unggah file.',
  'Could not reach Kuryana. Try again in a moment.': 'Tidak bisa menghubungi Kuryana. Coba lagi sebentar.',
  'Could not reach Kuryana.': 'Tidak bisa menghubungi Kuryana.',
  'Could not read that image file.': 'Tidak bisa membaca file gambar itu.',
  'Please choose an image file (JPG, PNG, WebP or GIF).': 'Pilih file gambar (JPG, PNG, WebP, atau GIF).',
  'That image is over 12 MB. Try a smaller one.': 'Gambar itu lebih dari 12 MB. Coba yang lebih kecil.',
  'Could not process that image.': 'Tidak bisa memproses gambar itu.',
  'Network error': 'Kesalahan jaringan',
  'Kuryana responded with {status}': 'Kuryana merespons dengan {status}',
  'Tip: on MyDramaList, right-click a poster and choose “Copy image address” to paste its URL here. Uploaded images are resized and stored in this browser.':
    'Tips: di MyDramaList, klik kanan poster lalu pilih “Copy image address” untuk menempel URL-nya di sini. Gambar yang diunggah diperkecil dan disimpan di browser ini.',
  'Other titles in this wrap': 'Judul lain di wrap ini',
  "These titles don't display a poster in your {period} wrap, so they're just listed here for reference.":
    'Judul-judul ini tidak menampilkan poster di wrap {period} milikmu, jadi hanya dicantumkan sebagai referensi.',
  'Every title in your {period} wrap is already featured.': 'Semua judul di wrap {period} milikmu sudah diunggulkan.',
  '{custom} custom · {missing} missing': '{custom} kustom · {missing} hilang',
  'Export pack': 'Ekspor pak',
  'Export poster pack': 'Ekspor pak poster',
  'Import pack': 'Impor pak',
  'Import poster pack': 'Impor pak poster',
  'Import poster pack JSON': 'Impor JSON pak poster',
  'Imported {n} poster.': 'Mengimpor {n} poster.',
  'Imported {n} posters.': 'Mengimpor {n} poster.',
  'That file is not an MDLWrap poster pack.': 'File itu bukan pak poster MDLWrap.',
  'That poster pack has no usable poster URLs.': 'Pak poster itu tidak punya URL poster yang bisa dipakai.',
  'Could not read that file.': 'Tidak bisa membaca file itu.',

  // ── Dynamic analytics strings ──────────────────────────────────────────
  // Months (short + full)
  'Jan': 'Jan', 'Feb': 'Feb', 'Mar': 'Mar', 'Apr': 'Apr', 'May': 'Mei', 'Jun': 'Jun',
  'Jul': 'Jul', 'Aug': 'Agu', 'Sep': 'Sep', 'Oct': 'Okt', 'Nov': 'Nov', 'Dec': 'Des',
  'January': 'Januari', 'February': 'Februari', 'March': 'Maret', 'April': 'April',
  'June': 'Juni', 'July': 'Juli', 'August': 'Agustus',
  'September': 'September', 'October': 'Oktober', 'November': 'November', 'December': 'Desember',
  // Rating personas
  'You watch for the plot — ratings are optional. Add a few scores to reveal your persona.':
    'Kamu nonton demi plot — rating itu opsional. Tambahkan beberapa skor untuk mengungkap personamu.',
  'Soft-Hearted Superfan': 'Penggemar Berhati Lembut',
  'You fall in love easily and hand out high scores like confetti.':
    'Kamu mudah jatuh cinta dan membagikan skor tinggi seperti konfeti.',
  'Warm Enthusiast': 'Penggemar Hangat',
  'You are generous with praise, but you still save your top marks for the truly great.':
    'Kamu murah pujian, tapi tetap menyimpan nilai tertinggi untuk yang benar-benar hebat.',
  'Balanced Critic': 'Kritikus Seimbang',
  'You call it like you see it — warm enough to enjoy, strict enough to mean it.':
    'Kamu menilai apa adanya — cukup hangat untuk menikmati, cukup tegas untuk serius.',
  'Tough Judge': 'Hakim yang Tegas',
  'Your stars are hard-earned. A high score from you is a genuine badge of honour.':
    'Bintang darimu sulit didapat. Skor tinggi darimu adalah lencana kehormatan sungguhan.',
  // Fun comparisons
  'Nonstop days in front of the screen': 'Hari nonstop di depan layar',
  'days': 'hari',
  'Flights from Jakarta to Seoul': 'Penerbangan Jakarta ke Seoul',
  '7-hour flights': 'penerbangan 7 jam',
  'Full-time work weeks': 'Minggu kerja penuh',
  'at 40 hours a week': 'dengan 40 jam seminggu',
  'Feature films worth of runtime': 'Setara durasi film layar lebar',
  'at 2 hours each': 'masing-masing 2 jam',
};

function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  let out = template;
  for (const [key, value] of Object.entries(vars)) {
    out = out.replaceAll(`{${key}}`, String(value));
  }
  return out;
}

interface I18nValue {
  lang: Language;
  setLang: (lang: Language) => void;
  /** Translate an English string; supports `{name}` placeholders. */
  t: (text: string, vars?: Record<string, string | number>) => string;
  /** Plural-aware translation: picks the right English form and one Indonesian form. */
  tp: (
    n: number,
    one: string,
    many: string,
    vars?: Record<string, string | number>,
  ) => string;
}

const I18nContext = createContext<I18nValue>({
  lang: 'en',
  setLang: () => {},
  t: (text, vars) => interpolate(text, vars),
  tp: (n, one, many, vars) => interpolate(n === 1 ? one : many, { n, ...vars }),
});

function detectInitialLanguage(): Language {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'en' || saved === 'id') return saved;
  } catch {
    // Storage can be unavailable in private modes; fall back to browser locale.
  }
  return navigator.language?.toLowerCase().startsWith('id') ? 'id' : 'en';
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Language>(detectInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage failures; the choice still applies for this session.
    }
  }, []);

  const t = useCallback(
    (text: string, vars?: Record<string, string | number>) => {
      const template = lang === 'id' ? (id[text] ?? text) : text;
      return interpolate(template, vars);
    },
    [lang],
  );

  const tp = useCallback(
    (n: number, one: string, many: string, vars?: Record<string, string | number>) => {
      const template =
        lang === 'id' ? (id[many] ?? id[one] ?? many) : n === 1 ? one : many;
      return interpolate(template, { n, ...vars });
    },
    [lang],
  );

  const value = useMemo<I18nValue>(
    () => ({ lang, setLang, t, tp }),
    [lang, setLang, t, tp],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  return useContext(I18nContext);
}
