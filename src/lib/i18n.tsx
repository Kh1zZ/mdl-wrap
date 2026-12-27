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
  'Share card': 'Bagikan kartu',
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
  'Watching': 'Sedang ditonton',
  'On hold': 'Ditunda',
  'Plan to watch': 'Rencana tonton',
  'Not interested': 'Tidak tertarik',
  'Watching now': 'Sedang ditonton',
  'Credits': 'Kredit',
  'MDLWrap source': 'Kode sumber MDLWrap',
  '(poster enrichment)': '(pencarian poster)',
  'Built with React, Vite & Tailwind CSS': 'Dibuat dengan React, Vite & Tailwind CSS',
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
  'Select recap timeframe': 'Pilih periode rekap',
  'View mode': 'Mode tampilan',
  'Open poster studio': 'Buka Studio Poster',
  'Open poster studio — {n} missing poster': 'Buka Studio Poster — {n} poster kosong',
  'Open poster studio — {n} missing posters': 'Buka Studio Poster — {n} poster kosong',
  'Upload a new export': 'Unggah file ekspor baru',
  'Share summary card': 'Bagikan kartu ringkasan',

  // ── App notices & footer ───────────────────────────────────────────────
  '{n} title has': '{n} judul',
  '{n} titles have': '{n} judul',
  'no finish date and is excluded from the {period} view.':
    'belum punya tanggal selesai, jadi tidak ikut dihitung di tampilan {period}.',
  'no finish date and are excluded from the {period} view.':
    'belum punya tanggal selesai, jadi tidak ikut dihitung di tampilan {period}.',
  '{n} undated title': '{n} judul tanpa tanggal',
  '{n} undated titles': '{n} judul tanpa tanggal',
  'excluded from {period}.': 'tidak dihitung di {period}.',
  'View all-time': 'Lihat sepanjang masa',
  'Switch to All-Time': 'Beralih ke Sepanjang Masa',
  '{n} item failed': '{n} item gagal',
  '{n} items failed': '{n} item gagal',
  'to fetch during export and may have missing metadata or dates. Your stats are computed from what was saved.':
    'diambil saat ekspor, jadi metadata atau tanggalnya mungkin kurang lengkap. Statistikmu tetap dihitung dari data yang tersimpan.',
  'MDLWrap · computed 100% in your browser. Nothing was uploaded.':
    'MDLWrap · diproses 100% di browser kamu. Tidak ada data yang diunggah.',
  'Not affiliated with MyDramaList. Data from your MDL Exporter JSON.':
    'Tidak berafiliasi dengan MyDramaList. Data diambil dari file JSON MDL Exporter milikmu.',
  'Browser storage is full, so this poster only lasts for this session. Export a poster pack to keep your changes.':
    'Penyimpanan browser penuh, jadi poster ini hanya bertahan selama sesi ini. Ekspor paket poster untuk menyimpan perubahanmu.',

  // ── Landing header & hero ──────────────────────────────────────────────
  'MDLWrap home': 'Beranda MDLWrap',
  '100% local': '100% lokal',
  'The yearly recap for your drama list': 'Rekap tahunan daftar dramamu',
  'Turn an export from': 'Ubah file ekspor dari',
  'into a cinematic story of your watching year — the hours, the obsessions, the hottest takes, and the title that owned your heart.':
    'jadi kilas balik sinematik dari tahun nontonmu — mulai dari total jam, obsesi, opini paling panas, sampai judul yang paling membekas.',
  'core stats': 'statistik inti',
  'bonus obsessions': 'obsesi bonus',
  'ways to view': 'mode tampilan',
  'Upload your JSON': 'Unggah file JSON',
  'Try with sample data': 'Coba data contoh',
  'Resume last recap': 'Lanjutkan rekap terakhir',
  'Your list stays yours.': 'Daftarmu tetap milikmu.',
  'Everything is parsed and calculated right here in your browser. No uploads, no accounts, no tracking.':
    'Semuanya diproses dan dihitung langsung di browser kamu. Tanpa unggah, tanpa akun, tanpa pelacakan.',
  'Now showing': 'Sedang tayang',
  'Reading your list…': 'Membaca daftarmu…',
  'Drop your export here': 'Taruh file ekspormu di sini',
  'Release to unwrap your year.': 'Lepas untuk membuka rekap tahunmu.',
  'Use the .json file downloaded from MDL Exporter (schema v1.0.0).':
    'Gunakan file .json hasil unduhan MDL Exporter (skema v1.0.0).',
  'Choose JSON file': 'Pilih file JSON',
  'Upload MDL Exporter JSON': 'Unggah JSON MDL Exporter',
  'That file is over 80 MB. Double-check that you picked the right export.':
    'Ukuran file lebih dari 80 MB. Pastikan kamu memilih file ekspor yang benar.',
  'Could not read that file. Make sure it is an MDL Exporter JSON export.':
    'File itu tidak bisa dibaca. Pastikan formatnya JSON hasil MDL Exporter.',
  'No export handy yet?': 'Belum punya file ekspor?',
  'Preview with sample data': 'Lihat pratinjau dengan data contoh',

  // ── Landing tutorial ───────────────────────────────────────────────────
  'Export tutorial': 'Cara ekspor',
  'From MyDramaList to recap in four steps.': 'Dari MyDramaList ke rekap dalam empat langkah.',
  'MDLWrap reads a JSON file made by the free MDL Exporter userscript. Install it once, then export your list whenever you want a fresh recap.':
    'MDLWrap membaca file JSON buatan userscript gratis MDL Exporter. Cukup pasang sekali, lalu ekspor daftarmu kapan pun ingin bikin rekap baru.',
  'Install from Greasy Fork': 'Pasang dari Greasy Fork',
  'Install a userscript manager': 'Pasang pengelola userscript',
  'Add Tampermonkey or Violentmonkey to your browser — it lets userscripts run on MyDramaList.':
    'Tambahkan Tampermonkey atau Violentmonkey ke browser kamu agar userscript bisa jalan di MyDramaList.',
  'Install MDL Exporter': 'Pasang MDL Exporter',
  'Open the script page on Greasy Fork and click “Install this script”. Confirm the install in your userscript manager if it asks.':
    'Buka halaman skrip di Greasy Fork lalu klik “Install this script”. Jika diminta, konfirmasi pemasangan di pengelola userscript.',
  'Raw userscript': 'Userscript mentah',
  'Export your dramalist': 'Ekspor daftar tontonanmu',
  'Open your MyDramaList dramalist page and click the MDL Exporter button on the page. Choose what to include (watch dates, metadata, full cast), start the export and wait for the JSON download to finish.':
    'Buka halaman dramalist kamu di MyDramaList lalu klik tombol MDL Exporter. Pilih data yang ingin disertakan (tanggal nonton, metadata, daftar pemeran lengkap), mulai ekspor, lalu tunggu sampai file JSON selesai terunduh.',
  'Keep the tab open while metadata is fetched.': 'Biarkan tab tetap terbuka selama metadata diambil.',
  'Upload the JSON here': 'Unggah file JSON di sini',
  'Drop the downloaded .json file into the upload box above. MDLWrap instantly builds your story slides and full stats dashboard in your browser.':
    'Taruh file .json yang sudah diunduh ke kotak unggah di atas. MDLWrap akan langsung menyusun slide cerita dan ringkasan statistik lengkap di browser kamu.',
  'Missing posters? Open Poster studio after loading to add them by URL, upload an image, or fetch them via Kuryana.':
    'Ada poster yang kosong? Buka Studio Poster setelah data dimuat untuk menambah via URL, mengunggah gambar, atau mengambilnya lewat Kuryana.',
  'Good to know before you export': 'Yang perlu kamu tahu sebelum ekspor',
  "Don't see the export button?": 'Tombol ekspor tidak muncul?',
  'Make sure your userscript manager is enabled and MDL Exporter is switched on, then refresh your dramalist page.':
    'Pastikan pengelola userscript aktif dan MDL Exporter sudah dinyalakan, lalu muat ulang halaman dramalist kamu.',
  'Export taking a while?': 'Proses ekspornya terasa lama?',
  'Metadata fetching visits each title page. Use the safe speed preset if MyDramaList rate-limits you, and keep the tab open until the JSON downloads.':
    'Pengambilan metadata membuka halaman tiap judul satu per satu. Pakai preset kecepatan aman jika dibatasi MyDramaList, dan biarkan tab tetap terbuka sampai JSON terunduh.',
  'Where did the file go?': 'Filenya tersimpan di mana?',
  "Check your browser's Downloads folder for a file named like":
    'Cek folder Unduhan (Downloads) browser kamu dan cari file bernama seperti',
  'Exported without metadata?': 'Ekspor tanpa metadata?',
  'You can still upload it — titles just show fewer details, and you can add missing posters in Poster studio. The':
    'File tetap bisa diunggah — hanya saja detail judulnya lebih sedikit, dan poster yang kurang bisa ditambah di Studio Poster.',
  'MDL Exporter GitHub repo': 'Repo GitHub MDL Exporter',
  'has the full options guide.': 'memuat panduan opsi lengkapnya.',
  'MDLWrap — a love letter to finishing a drama at 3 a.m.':
    'MDLWrap — surat cinta untuk kamu yang menamatkan drama jam 3 pagi.',
  'Not affiliated with MyDramaList. Your export stays on your device unless you choose to fetch posters.':
    'Tidak berafiliasi dengan MyDramaList. File ekspormu tetap tersimpan di perangkatmu, kecuali kamu memilih mengambil poster.',

  // ── Share card modal ───────────────────────────────────────────────────
  'Close share card': 'Tutup kartu ringkasan',
  'Download PNG': 'Unduh PNG',
  'Preparing posters…': 'Menyiapkan poster…',
  'Rendering PNG…': 'Membuat PNG…',
  'Shareable summary card': 'Kartu ringkasan siap dibagikan',
  'Posters are inlined before export so the PNG matches the preview. Nothing leaves your device.':
    'Poster disematkan sebelum diekspor supaya hasil PNG sesuai dengan pratinjau. Tidak ada data yang dikirim ke luar perangkatmu.',
  'Could not render the PNG. Try again, or switch to Overview and retry.':
    'Gagal membuat gambar PNG. Coba lagi, atau pindah ke Ringkasan lalu ulangi.',

  // ── Summary card ───────────────────────────────────────────────────────
  '{period} recap': 'Rekap {period}',
  'in feelings.': 'penuh kesan.',
  'Top genre': 'Genre teratas',
  'Favorite actor': 'Aktor favorit',
  'Top country': 'Negara teratas',
  'Peak month': 'Bulan puncak',
  'avg. score': 'skor rata-rata',
  'Monthly pulse': 'Ritme bulanan',
  'peak: {month}': 'puncak: {month}',
  'no dated titles': 'belum ada judul bertanggal',
  '100% client-side · stays on your device': '100% di browser · tetap di perangkatmu',

  // ── Monthly chart & histogram ──────────────────────────────────────────
  'Monthly activity chart': 'Grafik aktivitas bulanan',
  '{month}: {titles} titles, {episodes} episodes, {hours} hours':
    '{month}: {titles} judul, {episodes} episode, {hours} jam',
  '+{n} more': '+{n} lainnya',
  '{episodes} eps · {hours}h': '{episodes} eps · {hours} jam',
  'No ratings yet — every score is still a blank page.':
    'Belum ada rating — kolom skormu masih kosong.',
  'Harsh': 'Ketat',
  'Generous': 'Murah hati',
  'No tags to show here yet.': 'Belum ada tag yang bisa ditampilkan.',
  'Not enough metadata for this one yet.': 'Metadata untuk bagian ini belum cukup.',
  'Poster for {title}': 'Poster untuk {title}',
  '{title} poster fallback': 'Poster pengganti untuk {title}',
  'avg {score}': 'rata-rata {score}',

  // ── Dashboard ──────────────────────────────────────────────────────────
  'Overview grid · {period}': 'Ringkasan lengkap · {period}',
  "@{username}'s full recap.": 'Rekap lengkap @{username}.',
  'All 12 core metrics and 10 bonus obsessions, in one place.':
    'Semua 12 metrik inti dan 10 obsesi bonus dalam satu layar.',
  '{n} completed titles': '{n} judul selesai',
  'The big picture': 'Gambaran besar',
  'You finished': 'Kamu menamatkan',
  '{n} other title logged in this period (watching / dropped / on hold) is not counted as completed. ':
    '{n} judul lain yang tercatat di periode ini (sedang ditonton / berhenti / ditunda) tidak dihitung selesai. ',
  '{n} other titles logged in this period (watching / dropped / on hold) are not counted as completed. ':
    '{n} judul lain yang tercatat di periode ini (sedang ditonton / berhenti / ditunda) tidak dihitung selesai. ',
  'Only completed titles count as watched. Movies count as titles, not episodes. ':
    'Hanya judul berstatus selesai yang dihitung ditonton. Film dihitung satu judul, bukan episode. ',
  'Runtime is estimated for {n} title using type-based fallbacks.':
    'Durasi {n} judul dihitung memakai estimasi standar sesuai tipenya.',
  'Runtime is estimated for {n} titles using type-based fallbacks.':
    'Durasi {n} judul dihitung memakai estimasi standar sesuai tipenya.',
  'All titles in this timeframe had real runtimes.':
    'Semua judul di periode ini punya data durasi asli.',
  'Titles watched': 'Judul ditonton',
  '{movies} movies · {series} series': '{movies} film · {series} serial',
  'Watch time': 'Waktu nonton',
  'Episodes watched': 'Episode ditonton',
  'incl. {n} rewatch eps': 'termasuk {n} eps tonton ulang',
  'movies excluded': 'tidak termasuk film',
  'Average rating': 'Skor rata-rata',
  '{n} rated titles': '{n} judul dinilai',
  'Rating persona & distribution': 'Persona rating & distribusi',
  'The Unrated Mystery': 'Misteri Tanpa Rating',
  '{rated} of {total} finished titles rated ({pct}). Unrated titles are excluded.':
    '{rated} dari {total} judul selesai sudah dinilai ({pct}). Judul tanpa rating tidak ikut dihitung.',
  'Unrated titles are excluded from averages, rankings and the histogram.':
    'Judul tanpa rating tidak ikut dihitung dalam rata-rata, peringkat, dan histogram.',
  'Top 5 genres': '5 genre teratas',
  'Mostly {name}.': 'Paling banyak {name}.',
  'Genres': 'Genre',
  'Favorite country': 'Negara favorit',
  'Countries': 'Negara',
  'Share of finished titles with country metadata.': 'Persentase judul selesai yang punya metadata negara.',
  'Networks & tropes': 'Platform & trope',
  'Platforms': 'Platform',
  'Top tropes & tags': 'Trope & tag teratas',
  'Movie of the Year': 'Film Tahun Ini',
  'Series of the Year': 'Serial Tahun Ini',
  'Movie of the Year · #2': 'Film Tahun Ini · #2',
  'Movie of the Year · #3': 'Film Tahun Ini · #3',
  'Series of the Year · #2': 'Serial Tahun Ini · #2',
  'Series of the Year · #3': 'Serial Tahun Ini · #3',
  'Highest user-rated movie. Tie-break: MDL score, rewatches, most recent finish.':
    'Film dengan rating tertinggi darimu. Jika seri, diurutkan berdasarkan skor MDL, tonton ulang, lalu yang paling baru tamat.',
  'No rated movies in this timeframe.': 'Belum ada film yang diberi rating di periode ini.',
  'Highest user-rated series or drama, plus the top-3 podium.':
    'Serial atau drama dengan rating tertinggi darimu, lengkap dengan podium 3 besar.',
  'No rated series in this timeframe.': 'Belum ada serial yang diberi rating di periode ini.',
  'Most watched title': 'Judul paling sering ditonton',
  'Longest binge': 'Maraton terlama',
  'Longest binge · rewatch fallback': 'Maraton terlama · pengganti tonton ulang',
  'Biggest hidden gem': 'Permata tersembunyi terbesar',
  'Biggest unpopular opinion': 'Opini paling berbeda',
  'No rewatches logged, so this is the title with the biggest total runtime.':
    'Belum ada tonton ulang yang tercatat, jadi ini judul dengan total durasi paling panjang.',
  'Includes {episodes} episodes and {runtime} of runtime.':
    'Mencakup {episodes} episode dengan total durasi {runtime}.',
  'Includes {runtime} of runtime.': 'Total durasinya {runtime}.',
  '{runtime} total runtime': 'total durasi {runtime}',
  '{n} episodes incl. rewatches': '{n} episode (termasuk tonton ulang)',
  '{n} eps': '{n} eps',
  'total runtime': 'total durasi',
  'Finish a title to unlock this card.': 'Tamatkan satu judul untuk membuka kartu ini.',
  'Monthly activity': 'Aktivitas bulanan',
  '{month} was your peak month.': '{month} jadi bulan puncakmu.',
  '{titles} titles · {episodes} eps': '{titles} judul · {episodes} eps',
  'All-Time view aggregates months across all years. Hover or tap a bar for details.':
    'Tampilan Sepanjang Masa menggabungkan data tiap bulan dari semua tahun. Arahkan kursor atau ketuk batang untuk melihat detail.',
  'Based on date_finish. Hover or tap a bar for titles, episodes and hours.':
    'Berdasarkan tanggal selesai (date_finish). Arahkan kursor atau ketuk batang untuk melihat judul, episode, dan jam.',
  'Hot take · You vs MDL': 'Opini panas · Kamu vs MDL',
  'Your boldest opinions.': 'Opini paling beranimu.',
  'Hidden gem': 'Permata tersembunyi',
  'Unpopular opinion': 'Opini kurang populer',
  'Needs both scores.': 'Perlu skor kamu dan skor MDL.',
  'You {mine} · MDL {global}': 'Kamu {mine} · MDL {global}',
  'Favorite people': 'Orang favorit',
  'Who kept showing up.': 'Nama yang paling sering muncul.',
  'Most frequent credits, tie-broken by average score. Supporting Actor MVP uses Support Role credits.':
    'Diurutkan dari kredit terbanyak, lalu skor rata-rata tertinggi. Aktor Pendukung Terbaik memakai kredit peran pendukung (Support Role).',
  'Director': 'Sutradara',
  'Actor': 'Aktor',
  'Actor role filter': 'Filter peran aktor',
  'Main': 'Utama',
  'All': 'Semua',
  'All roles': 'Semua peran',
  'Supporting actor MVP': 'Aktor pendukung terbaik',
  'Screenwriter': 'Penulis skenario',
  'No credits in this timeframe.': 'Belum ada data kredit di periode ini.',
  'Release era': 'Era rilis',
  'Your watchlist travelled through time.': 'Daftar tontonanmu lintas zaman.',
  'Release era · {year}': 'Era rilis · {year}',
  'Oldest: {title} ({year})': 'Terlama: {title} ({year})',
  'released in {year} · {older} older classics': 'rilis {year} · {older} judul lama',
  'No release years available.': 'Data tahun rilis tidak tersedia.',
  'Completion rate & watchlist': 'Tingkat penyelesaian & daftar tonton',
  '{pct} completion rate.': 'tingkat penyelesaian {pct}.',
  'No finished-or-dropped titles yet.': 'Belum ada judul yang tamat atau dihentikan.',
  'Completion rate compares completed vs dropped in this timeframe. Watchlist counts come from your full export.':
    'Tingkat penyelesaian membandingkan judul tamat vs berhenti di periode ini. Jumlah daftar tonton diambil dari seluruh file ekspormu.',
  'completed': 'selesai',
  'TBW mountain': 'Tumpukan tontonan',
  'TBW Mountain': 'Tumpukan tontonan',
  'Fun watch-time comparisons': 'Perbandingan waktu nonton',
  'The hours, in perspective.': 'Kalau jam nontonmu dihitung ulang.',
  'Conversions use round numbers: 24-hour days, 7-hour Jakarta–Seoul flights, 40-hour work weeks, 2-hour feature films.':
    'Perhitungan memakai angka bulat: sehari 24 jam, penerbangan Jakarta–Seoul 7 jam, minggu kerja 40 jam, dan film 2 jam.',
  'No watch time yet to compare.': 'Belum ada waktu nonton untuk dibandingkan.',

  // ── Story mode ─────────────────────────────────────────────────────────
  'Cover': 'Sampul',
  'MDLWrap presents · {period}': 'MDLWrap mempersembahkan · {period}',
  'Every era,': 'Setiap era,',
  'Use ← → on your keyboard, swipe, or tap the arrows to move through your story.':
    'Gunakan tombol ← → di keyboard, geser layar, atau ketuk panah untuk berpindah slide.',
  "A private look back at @{username}'s {count} {titles} — the hours, the obsessions, and the opinions nobody asked for.":
    'Kilas balik pribadi @{username} dari {count} {titles} — mulai dari total jam, obsesi, sampai opini yang sebenarnya tak ada yang minta.',
  'Hours watched': 'Jam ditonton',
  'Average score': 'Skor rata-rata',
  'Core 01 · Total watch time': 'Inti 01 · Total waktu nonton',
  'You spent': 'Kamu menghabiskan',
  '{hours} hours': '{hours} jam',
  'in other worlds.': 'di dunia lain.',
  "That's {runtime} of drama and film — calculated from episodes seen, movies, and every logged rewatch.":
    'Setara dengan {runtime} drama dan film — dihitung dari episode yang ditonton, film, dan setiap tonton ulang yang tercatat.',
  'Estimated runtime: {n} title had no duration and used labeled fallbacks (Movie 110m, Drama / TV Show 60m, Special 45m).':
    'Estimasi durasi: {n} judul belum punya durasi, jadi memakai perkiraan standar (Film 110m, Drama / TV Show 60m, Spesial 45m).',
  'Estimated runtime: {n} titles had no duration and used labeled fallbacks (Movie 110m, Drama / TV Show 60m, Special 45m).':
    'Estimasi durasi: {n} judul belum punya durasi, jadi memakai perkiraan standar (Film 110m, Drama / TV Show 60m, Spesial 45m).',
  'Every title in this timeframe had a real runtime — no fallback estimates needed.':
    'Semua judul di periode ini punya data durasi asli — tanpa perlu estimasi.',
  'Total watch time': 'Total waktu nonton',
  '{minutes} minutes · {runtime}': '{minutes} menit · {runtime}',
  '↻ {n} rewatch episodes included': '↻ termasuk {n} episode tonton ulang',
  'No rewatches logged': 'Belum ada tonton ulang tercatat',
  'Movies + series included': 'Termasuk film & serial',
  'Movies, series & episodes': 'Film, serial & episode',
  'Core 02 & 03 · Titles and episodes': 'Inti 02 & 03 · Judul & episode',
  'Completed titles in this timeframe, split between movies and series.':
    'Judul yang selesai di periode ini, dipisah antara film dan serial.',
  'Also logged in this period but not counted as finished: {n} {titles} (watching, dropped or on hold).':
    'Tercatat juga di periode ini, tapi belum dihitung selesai: {n} {titles} (sedang ditonton, berhenti, atau ditunda).',
  'Only completed titles are counted as watched. Movies count as one title, not as episodes.':
    'Hanya judul selesai yang dihitung ditonton. Film dihitung satu judul, bukan episode.',
  'Feature-length stories — each counted as one watched title.':
    'Film layar lebar — masing-masing dihitung satu judul ditonton.',
  'Total episodes watched': 'Total episode ditonton',
  '{n} episodes watched': '{n} episode ditonton',
  '{n} rewatch episodes.': '{n} episode tonton ulang.',
  'Movies are excluded from episode counts and shown separately.':
    'Film tidak ikut hitungan episode dan ditampilkan terpisah.',
  'Rating persona': 'Persona rating',
  'Core 04 · Average rating': 'Inti 04 · Skor rata-rata',
  'Your rating persona:': 'Persona ratingmu:',
  'Unrated titles are excluded from the average and the histogram.':
    'Judul tanpa rating tidak ikut dihitung di rata-rata maupun histogram.',
  '{rated} of {total} finished titles were rated ({pct}).':
    '{rated} dari {total} judul selesai sudah dinilai ({pct}).',
  'No rated titles in this timeframe yet.': 'Belum ada judul berating di periode ini.',
  '{n} rated {titles}': '{n} {titles} dinilai',
  'Score distribution · 1–10': 'Distribusi skor · 1–10',
  'Top genres': 'Genre teratas',
  'Core 05 · Top genres': 'Inti 05 · Genre teratas',
  'Your comfort zone has a name.': 'Zona nyamanmu punya nama.',
  'The genres that show up most often across the titles you finished.':
    'Genre yang paling sering muncul di judul-judul yang kamu tamatkan.',
  '#1 genre': 'Genre #1',
  '{n} {titles} carried this genre.': '{n} {titles} punya genre ini.',
  'Top 5 breakdown': 'Rincian 5 teratas',
  'No genre metadata in this timeframe. Try All-Time or export again with metadata enabled.':
    'Belum ada metadata genre di periode ini. Coba Sepanjang Masa atau ekspor ulang dengan metadata aktif.',
  'Core 06 & 07 · Favorite people': 'Inti 06 & 07 · Orang favorit',
  'The faces behind your feelings.': 'Wajah-wajah di balik layar.',
  'Most frequent credits across finished titles. Ties go to the highest average score.':
    'Diurutkan dari kredit terbanyak di judul yang tamat. Jika seri, skor rata-rata tertinggi yang menang.',
  "Favorite Actor defaults to Main Role so cameos and supporting veterans don't steal the crown. Use the toggle to see all roles.":
    'Secara bawaan, Aktor Favorit hanya menghitung peran utama supaya cameo dan aktor pendukung senior tidak menggeser pilihan. Gunakan tombol untuk melihat semua peran.',
  'Favorite director': 'Sutradara favorit',
  'Directors of the titles you finished.': 'Sutradara dari judul yang kamu tamatkan.',
  'Counted from Main Role credits only.': 'Hanya dihitung dari kredit peran utama (Main Role).',
  'Counted from every credited role, including cameos.': 'Dihitung dari semua peran yang tercatat, termasuk cameo.',
  'Most frequent Support Role credits.': 'Kredit peran pendukung (Support Role) terbanyak.',
  'Favorite screenwriter': 'Penulis skenario favorit',
  'The writers behind your finished titles.': 'Penulis di balik judul-judul yang kamu tamatkan.',
  'Places, platforms & tropes': 'Negara, platform & trope',
  'Core 08 & Bonus · Places, platforms, tropes': 'Inti 08 & Bonus · Negara, platform, trope',
  'Where your heart wandered.': 'Ke mana saja selera nontonmu berlabuh.',
  'Favorite country, top networks, and the tropes you keep coming back for.':
    'Negara favorit, platform teratas, dan trope yang selalu bikin kamu balik lagi.',
  '{count} of {total} finished titles': '{count} dari {total} judul selesai',
  'No country metadata yet.': 'Belum ada metadata negara.',
  'Top networks': 'Platform teratas',
  'Core 09 · Movie of the Year': 'Inti 09 · Film Tahun Ini',
  'The movie that stayed with you.': 'Film yang paling melekat di ingatanmu.',
  'Highest user rating among finished movies. Ties break by MDL score, rewatches, then recency.':
    'Film tamat dengan rating tertinggi darimu. Jika seri, diurutkan lewat skor MDL, tonton ulang, lalu yang terbaru.',
  'No rated movies in this timeframe. Rate a movie or switch the timeframe to All-Time to crown one.':
    'Belum ada film berating di periode ini. Beri rating satu film atau pindah ke Sepanjang Masa.',
  'Bonus 01 · Series of the Year': 'Bonus 01 · Serial Tahun Ini',
  'Your series of the year.': 'Serial terbaik tahun ini versimu.',
  'Highest user-rated series or drama, with the podium behind it.':
    'Serial atau drama dengan rating tertinggi darimu, lengkap dengan podiumnya.',
  'No rated series in this timeframe. Rate a drama or switch to All-Time to crown one.':
    'Belum ada serial berating di periode ini. Beri rating satu drama atau pindah ke Sepanjang Masa.',
  'Most watched': 'Paling sering ditonton',
  'Core 10 · Most watched title': 'Inti 10 · Judul paling sering ditonton',
  'Core 10 · Longest binge (rewatch fallback)': 'Inti 10 · Maraton terlama (pengganti tonton ulang)',
  "The one you couldn't leave behind.": 'Yang paling susah kamu tinggalkan.',
  'No rewatches logged — so here’s the longest binge.': 'Belum ada tonton ulang yang tercatat — jadi ini maraton terlamamu.',
  'No title in this timeframe has a rewatch count above zero, so the crown passes to the title with the most total runtime.':
    'Tidak ada judul di periode ini yang punya catatan tonton ulang, jadi gelarnya jatuh ke judul dengan total durasi terpanjang.',
  '{n} episodes of total runtime': 'total {n} episode',
  'Feature film runtime': 'Durasi film layar lebar',
  'your score {score}': 'skormu {score}',
  'Finish a title in this timeframe to unlock this card.':
    'Tamatkan satu judul di periode ini untuk membuka kartu ini.',
  'Core 11 & 12 · Monthly activity': 'Inti 11 & 12 · Aktivitas bulanan',
  'Your year had a rhythm.': 'Tahunmu punya ritmenya sendiri.',
  'Titles mapped by their finish date. Hover or tap a bar to see titles, episodes and hours.':
    'Judul dikelompokkan menurut tanggal selesai. Arahkan kursor atau ketuk batang untuk melihat daftar judul, episode, dan jam.',
  'No finish dates fall inside this timeframe.': 'Tidak ada tanggal selesai di periode ini.',
  'All-Time view aggregates every finished title by calendar month across all years.':
    'Tampilan Sepanjang Masa menggabungkan semua judul selesai per bulan dari semua tahun.',
  'Most active month is derived from titles finished in {period}.':
    'Bulan paling aktif dihitung dari judul yang selesai di {period}.',
  'Most active month': 'Bulan paling aktif',
  '{titles} titles · {episodes} eps · {hours}h': '{titles} judul · {episodes} eps · {hours} jam',
  'Hot takes': 'Opini panas',
  'Bonus 02 · Hot take: you vs MDL': 'Bonus 02 · Opini panas: kamu vs MDL',
  'Your hottest takes.': 'Opini paling beranimu.',
  'Your score minus the MDL community score. The farther from zero, the bolder the opinion.':
    'Skormu dikurangi skor komunitas MDL. Semakin jauh dari nol, semakin berani opinimu.',
  'You rated this {points} points above the crowd.': 'Kamu memberi skor {points} poin lebih tinggi dari rata-rata.',
  'The crowd is {points} points higher on this one than you.': 'Rata-rata penonton memberi skor {points} poin lebih tinggi darimu.',
  'Needs both a personal score and an MDL community score to calculate this take.':
    'Perlu skor pribadi dan skor komunitas MDL untuk menghitung opini ini.',
  'Bonus 07 · Release era': 'Bonus 07 · Era rilis',
  'How far back in time your watchlist went — and how much of it was released this year.':
    'Seberapa jauh ke belakang daftar tontonanmu melangkah — dan seberapa banyak yang rilis tahun ini.',
  'released in {year}': 'rilis tahun {year}',
  '{older} older classics': '{older} judul lama',
  '{n} newer': '{n} lebih baru',
  'Oldest watched: {title} ({year})': 'Terlama ditonton: {title} ({year})',
  'Bonus 08 · Completion rate & watchlist': 'Bonus 08 · Tingkat penyelesaian & daftar tonton',
  'Completion & watchlist': 'Penyelesaian & daftar tonton',
  'You finish what you start. Mostly.': 'Apa yang kamu mulai, biasanya kamu tamatkan.',
  'Some stories are easier to leave.': 'Beberapa cerita memang lebih mudah ditinggalkan.',
  'Completed vs dropped in this timeframe — plus the current state of your watchlist across the whole export.':
    'Perbandingan judul tamat dan berhenti di periode ini — ditambah kondisi daftar tontonanmu saat ini di seluruh ekspor.',
  'completion rate': 'tingkat penyelesaian',
  '{n} completed': '{n} selesai',
  '{n} dropped': '{n} berhenti',
  'Titles waiting on your plan-to-watch pile': 'Judul yang masih mengantre di rencana tontonmu',
  'Fun comparisons': 'Perbandingan seru',
  'Bonus 09 · Fun watch-time comparisons': 'Bonus 09 · Perbandingan waktu nonton',
  '{hours} hours is a lot of drama. Here is what else it could be.':
    '{hours} jam itu banyak sekali drama. Ini perbandingannya.',
  'Finish a few titles to see your watch time translated into everyday adventures.':
    'Tamatkan beberapa judul untuk melihat waktu nontonmu dibandingkan dengan aktivitas sehari-hari.',
  'Watch time is an estimate because some titles used fallback runtimes.':
    'Waktu nonton masih estimasi karena beberapa judul memakai durasi standar.',
  'Conversions use round numbers: 24-hour days, 7-hour flights, 40-hour work weeks, 2-hour films.':
    'Perhitungan memakai angka bulat: sehari 24 jam, penerbangan 7 jam, minggu kerja 40 jam, dan film 2 jam.',
  "That's a wrap": 'Itu dia rekapmu',
  'You came. You watched. You have receipts.': 'Kamu nonton. Kamu nilai. Semuanya tercatat di sini.',
  'Take the summary card with you — or dive into the full overview grid for every stat.':
    'Simpan kartu ringkasannya — atau buka ringkasan lengkap untuk melihat semua statistik.',
  '{n} titles': '{n} judul',
  '{n} episodes': '{n} episode',
  'Favorite people:': 'Orang favorit:',
  'Top genre:': 'Genre teratas:',
  'Rating persona:': 'Persona rating:',
  'Download share card': 'Unduh kartu ringkasan',
  'Open overview grid': 'Buka ringkasan lengkap',
  'Switch the timeframe in the top bar at any time to see another year or your All-Time recap.':
    'Kamu bisa ganti periode di bilah atas kapan saja untuk melihat tahun lain atau rekap Sepanjang Masa.',
  'Previous slide': 'Slide sebelumnya',
  'Story slides': 'Slide cerita',
  'Go to slide {n}: {label}': 'Ke slide {n}: {label}',
  '#1 pick': 'Pilihan #1',
  'Finished {date}': 'Selesai {date}',
  'Not enough credit metadata in this timeframe.': 'Metadata kredit di periode ini belum cukup.',

  // ── Poster studio ──────────────────────────────────────────────────────
  'Poster studio': 'Studio Poster',
  'Make the featured posters look right.': 'Rapikan poster-poster unggulanmu.',
  'Only titles that show a poster in your {period} wrap — top picks, most watched, and hot takes. The rest of the wrap is listed at the bottom.':
    'Hanya judul yang menampilkan poster di rekap {period} kamu — pilihan teratas, paling sering ditonton, dan opini panas. Judul lainnya tercantum di bagian bawah.',
  'No featured posters in this wrap': 'Belum ada poster unggulan di rekap ini',
  'Titles only get a poster here when they appear as a top pick, most watched, or hot take in your {period} wrap.':
    'Judul hanya tampil dengan poster di sini kalau muncul sebagai pilihan teratas, paling sering ditonton, atau opini panas di rekap {period} kamu.',
  'Close poster studio': 'Tutup Studio Poster',
  'Stop fetching': 'Hentikan',
  'Fetch missing via Kuryana': 'Ambil poster via Kuryana',
  'Nothing featured in this wrap.': 'Belum ada judul unggulan di rekap ini.',
  'Every featured poster is set.': 'Semua poster unggulan sudah terpasang.',
  '{missing} of {total} featured {posters} missing': '{missing} dari {total} {posters} unggulan masih kosong',
  'Fetching {done}/{total}…': 'Mengambil {done}/{total}…',
  'Checking cache…': 'Mengecek cache…',
  'Last fetch': 'Pengambilan terakhir',
  '{n} found': '{n} ditemukan',
  '{n} failed': '{n} gagal',
  '{n} not found': '{n} tidak ditemukan',
  'Stopped early.': 'Dihentikan lebih awal.',
  'Found {n} poster': 'Ketemu {n} poster',
  'Found {n} posters': 'Ketemu {n} poster',
  'Unofficial MDL scraper at': 'Scraper MDL tidak resmi di',
  "— sends only missing featured titles' slugs, only when you tap fetch.":
    '— hanya mengirim slug judul unggulan yang belum punya poster, dan hanya saat kamu menekan tombol ambil.',
  'Custom poster': 'Poster kustom',
  'From export': 'Dari ekspor',
  'Missing poster': 'Poster kosong',
  'Edit': 'Ubah',
  'Add': 'Tambah',
  'Poster image URL for {title}': 'URL gambar poster untuk {title}',
  'Save URL': 'Simpan URL',
  'Upload image': 'Unggah gambar',
  'Fetch via Kuryana': 'Ambil via Kuryana',
  'Open on MDL': 'Buka di MDL',
  'Remove custom': 'Hapus kustom',
  'Paste a direct image URL starting with https:// — or upload an image file.':
    'Tempel URL gambar langsung yang diawali https:// — atau unggah file gambar sendiri.',
  'Could not read that image.': 'Gambar itu tidak bisa dibaca.',
  'Kuryana has no poster for this title. Try pasting an image URL or uploading a file.':
    'Kuryana belum punya poster untuk judul ini. Coba tempel URL gambar atau unggah file sendiri.',
  'Could not reach Kuryana. Try again in a moment.': 'Gagal menghubungi Kuryana. Coba lagi sebentar lagi, ya.',
  'Could not reach Kuryana.': 'Gagal menghubungi Kuryana.',
  'Could not read that image file.': 'File gambar itu tidak bisa dibaca.',
  'Please choose an image file (JPG, PNG, WebP or GIF).': 'Pilih file gambar (JPG, PNG, WebP, atau GIF).',
  'That image is over 12 MB. Try a smaller one.': 'Ukuran gambar lebih dari 12 MB. Coba pakai yang lebih kecil.',
  'Could not process that image.': 'Gambar itu tidak bisa diproses.',
  'Network error': 'Koneksi bermasalah',
  'Kuryana responded with {status}': 'Kuryana merespons dengan status {status}',
  'Tip: on MyDramaList, right-click a poster and choose “Copy image address” to paste its URL here. Uploaded images are resized and stored in this browser.':
    'Tips: di MyDramaList, klik kanan poster lalu pilih “Copy image address” untuk menempel URL-nya di sini. Gambar yang diunggah akan diperkecil dan disimpan di browser ini.',
  'Other titles in this wrap': 'Judul lain di rekap ini',
  "These titles don't display a poster in your {period} wrap, so they're just listed here for reference.":
    'Judul-judul ini tidak menampilkan poster di rekap {period} kamu, jadi cukup dicantumkan sebagai daftar referensi.',
  'Every title in your {period} wrap is already featured.': 'Semua judul di rekap {period} kamu sudah tampil di daftar unggulan.',
  '{custom} custom · {missing} missing': '{custom} kustom · {missing} kosong',
  'Export pack': 'Ekspor paket',
  'Export poster pack': 'Ekspor paket poster',
  'Import pack': 'Impor paket',
  'Import poster pack': 'Impor paket poster',
  'Import poster pack JSON': 'Impor JSON paket poster',
  'Imported {n} poster.': 'Berhasil mengimpor {n} poster.',
  'Imported {n} posters.': 'Berhasil mengimpor {n} poster.',
  'That file is not an MDLWrap poster pack.': 'File itu bukan paket poster MDLWrap.',
  'That poster pack has no usable poster URLs.': 'Paket poster itu tidak punya URL poster yang bisa dipakai.',
  'Could not read that file.': 'File itu tidak bisa dibaca.',

  // ── Dynamic analytics strings ──────────────────────────────────────────
  // Months (short + full)
  'Jan': 'Jan', 'Feb': 'Feb', 'Mar': 'Mar', 'Apr': 'Apr', 'May': 'Mei', 'Jun': 'Jun',
  'Jul': 'Jul', 'Aug': 'Agu', 'Sep': 'Sep', 'Oct': 'Okt', 'Nov': 'Nov', 'Dec': 'Des',
  'January': 'Januari', 'February': 'Februari', 'March': 'Maret', 'April': 'April',
  'June': 'Juni', 'July': 'Juli', 'August': 'Agustus',
  'September': 'September', 'October': 'Oktober', 'November': 'November', 'December': 'Desember',
  // Rating personas
  'You watch for the plot — ratings are optional. Add a few scores to reveal your persona.':
    'Kamu nonton demi ceritanya — soal rating belakangan. Tambahkan beberapa skor untuk melihat personamu.',
  'Soft-Hearted Superfan': 'Superfan Berhati Lembut',
  'You fall in love easily and hand out high scores like confetti.':
    'Kamu mudah jatuh cinta dan tidak ragu memberi skor tinggi.',
  'Warm Enthusiast': 'Penonton Antusias',
  'You are generous with praise, but you still save your top marks for the truly great.':
    'Kamu murah pujian, tapi nilai tertinggi tetap kamu simpan untuk yang benar-benar istimewa.',
  'Balanced Critic': 'Kritikus Seimbang',
  'You call it like you see it — warm enough to enjoy, strict enough to mean it.':
    'Kamu menilai apa adanya — santai menikmati, tapi tetap objektif saat memberi skor.',
  'Tough Judge': 'Juri Ketat',
  'Your stars are hard-earned. A high score from you is a genuine badge of honour.':
    'Skor tinggi darimu sulit didapat. Kalau kamu sudah kasih bintang banyak, artinya memang layak.',
  // Fun comparisons
  'Nonstop days in front of the screen': 'Hari nonstop di depan layar',
  'days': 'hari',
  'Flights from Jakarta to Seoul': 'Penerbangan Jakarta–Seoul',
  '7-hour flights': 'penerbangan 7 jam',
  'Full-time work weeks': 'Minggu kerja penuh',
  'at 40 hours a week': '40 jam per minggu',
  'Feature films worth of runtime': 'Setara film layar lebar',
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
