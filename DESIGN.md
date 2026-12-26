# Design System & Konsistensi UI

Dokumen ini merangkum sistem visual yang terlihat pada implementasi React/Tailwind saat ini. Nilai yang belum distandarkan ditandai sebagai **TBD**.

## 1. Arah Visual

- Gaya utama: corporate government portal modern, bersih, informatif, dan responsif.
- Halaman publik menggunakan nuansa white/sky blue dengan heading kuat dan area hero bergambar.
- Dashboard admin dan profil pemohon menggunakan panel putih, border slate tipis, sidebar, tabel, card statistik, dan icon berwarna.
- Sering dipakai: backdrop blur ringan, transisi 200-300 ms, hover border/shadow, dan animasi reveal/fade.

## 2. Palet Warna

### Brand dan tampilan utama

- Brand blue: `#2563EB` / Tailwind `blue-600`
- Hover brand blue: `#1D4ED8` / `blue-700`
- Blue terang: `#3B82F6` / `blue-500`
- Blue pale: `#EFF6FF` / `blue-50`
- Navy branding auth: `#1C3C6F`
- Navy gelap/loading: `#0F172A` / `slate-900`

### Netral

- Background aplikasi: `#F8FAFC` / `slate-50`
- Scrollbar track: `#F1F5F9` / `slate-100`
- Border/netral: `#E2E8F0` / `slate-200`
- Text muted: `#64748B` / `slate-500`
- Text sekunder: `#475569` / `slate-600`
- Text kuat: `#334155` / `slate-700`
- Heading: `#0F172A` / `slate-900`
- Putih: `#FFFFFF`

### Status

- Success: `#059669` / `emerald-600`, pale `#ECFDF5` / `emerald-50`
- Selesai PKL: `#1D4ED8` / `blue-700`, pale `#EFF6FF` / `blue-50`
- Info/waiting: `#2563EB` / `blue-600`, pale `#EFF6FF` / `blue-50`
- Warning: `#D97706` / `amber-600`, pale `#FFFBEB` / `amber-50`
- Error/destructive: `#E11D48` / `rose-600`, pale `#FFF1F2` / `rose-50`

**TBD:** Nama token/warna desain belum diekstrak ke konstanta atau CSS variable. Warna masih tersebar sebagai utility Tailwind dan beberapa hex custom.

## 3. Tipografi

- Font utama: `Plus Jakarta Sans`.
- Font display/heading sekunder: `Outfit`, terutama pada landing page.
- Fallback: system UI, `-apple-system`, `sans-serif`.
- Font dimuat dari Google Fonts melalui `index.html`.
- Body global memakai `Plus Jakarta Sans`.
- Pelabelan kecil sering memakai `text-xs` dan `uppercase tracking-wider`.
- Heading landing memakai sekitar `text-3xl` sampai `text-7xl`, responsive.
- Heading dashboard/modal umumnya `text-sm` sampai `text-2xl`.
- Bobot dominan: regular 400, medium 500, semibold 600, bold 700, extra-bold 800, dan display black 900 pada landing.

**TBD:** Tidak ada skala type dan line-height yang terdokumentasi. Saran: standarkan `caption`, `body`, `heading`, dan `display` sebagai utility/preset.

## 4. Spacing & Layout

- Spacing Tailwind dominan memakai skala `2`, `3`, `4`, `5`, `6`, `8`, `10`, `12`, `14`, `16`.
- Card/dashboard biasanya memakai `p-4`, `p-5`, `p-6`, atau `p-8`.
- Container landing dan workspace umumnya memakai `max-w-6xl` atau `max-w-7xl`.
- Gap umum: `gap-2`, `gap-3`, `gap-4`, `gap-5`, `gap-6`, dan `gap-8`.
- Grid responsif umum: satu kolom pada mobile, `sm:grid-cols-2/3`, `lg:grid-cols-3/4`.
- Admin sidebar desktop: lebar `w-64`, dengan offset konten `md:ml-64`.
- Auth split layout: form kiri sekitar 48%, visual branding kanan 52%.
- Main navbar landing memiliki tinggi visual sekitar 64-72 px dengan posisi sticky/fixed.

**TBD:** Spacing belum distandarkan sebagai nilai design-token. Saran: gunakan increment 4 px sebagai aturan utama.

## 5. Border, Radius, dan Shadow

### Border

- Border netral utama: `border-slate-200/80`.
- Border pale pada status: slate, blue, emerald, amber, atau rose sesuai status.
- Divider tipis umumnya `border-slate-100` atau `border-slate-200/80`.
- Border berpotensi dashed untuk area upload/empty state.

### Border radius

- Elemen kecil/icon: `rounded-lg` atau `rounded-xl`.
- Card/panel utama: `rounded-2xl`.
- Chip/status/button pill: `rounded-full`.
- Maskot/dokumen preview: `rounded-2xl`.
- **TBD:** Ada beberapa variasi rounded custom (`rounded-3xl`/`rounded-[...]` kemungkinan pada landing); belum memiliki tabel standar resmi.

### Shadow

- Card dashboard: `shadow-xs`, dengan hover `shadow-sm`.
- Dropdown dan modal: `shadow-2xl`.
- Navbar solid: bayangan tipis kombinasi.
- Toast: `shadow-xl` dengan tint emerald/rose/slate.
- Auth preview: `shadow-2xl`.
- Hero card dapat memakai shadow blue/amber/emerald tipis sesuai aksi.

**TBD:** Utility `shadow-2xs`/`shadow-xs` terlihat tidak selalu konsisten lintas Tailwind; saran pastikan kompatibilitas versi Tailwind aktual dan definisikan preset shadow.

## 6. Pola Komponen

### Layout

- `MainLayout`: navbar publik, konten, dan footer.
- `AuthLayout`: form putih di kiri, panel branding gelap di kanan pada desktop.
- `AdminLayout`: sidebar tetap, header sticky, notifikasi, dan konten utama.
- `ProfilePage`: dashboard pemohon berbasis sidebar/tab untuk profil, daftar, status, dan progress.

### Navigasi

- Link aktif admin: background `blue-50/90`, border `blue-200/70`, icon/text `blue-700/600`.
- Navbar publik transparan di atas hero; berubah menjadi white/blur saat discroll.
- Mobile memakai backdrop gelap dan sidebar/dropdown mobile.

### Card

- Card putih pada background `slate-50`.
- Border `slate-200/80`.
- Radius `rounded-2xl`.
- Icon dalam kotak `rounded-xl`.
- Card stat memakai angka besar `text-2xl/3xl`, label uppercase kecil.

### Form

- Input: tinggi visual sekitar `py-3.5`, border `slate-200`, radius `rounded-xl`.
- Placeholder: `slate-400`.
- Focus: `border-blue-600` atau `ring-blue-500/20`, outline-none.
- Label: `text-xs`, bold, tracking-wider, uppercase pada banyak dashboard form.
- Error: rose/amber; success: emerald.

### Button

- Primary: `bg-blue-600`, hover `blue-700`, text white, `rounded-xl/full`.
- Secondary: white background, `border-slate-200`, text slate.
- Destructive: rose text/background pale.
- Disabled: biasanya opacity slate dan/atau kursor disabled.
- Icon button: `rounded-lg/xl`, hover background slate/blue/rose.

### Status badge

- Diterima/disetujui: emerald pale.
- Menunggu: blue pale.
- Revisi/warning: amber pale.
- Ditolak/dibatalkan/error: rose pale.
- Selesai PKL: blue pale, label `Selesai PKL`; status ini berbeda dari `diterima` dan menandai siklus PKL yang sudah ditutup.
- Menggunakan rounded-full dan icon berukuran 13-14 px.

### Modal dan dropdown

- Modal: overlay gelap/backdrop blur, panel putih `rounded-2xl`, header border bottom.
- Dropdown notifikasi: `w-80` atau `w-96`, white, radius `2xl`, shadow `2xl`, border slate.
- Toast: fixed kanan bawah, stack vertikal, emerald/rose/slate, radius `2xl`, shadow.

### Table

- Header: background slate-50, text slate-500, uppercase, text-xs.
- Row: divide-y slate-100 dan hover `blue-50/20`.
- Umumnya responsif melalui wrapper `overflow-x-auto`.

## 7. Dark/Light Mode

- Sistem saat ini adalah **light mode dominan**.
- Tidak ada implementation dark mode aktif; tidak ditemukan utility `dark:` atau media query dark preference.
- Loading/admin dapat memakai area gelap (`slate-900`, navy), tetapi ini bukan mode gelap.
- **TBD:** Belum ada keputusan apakah dark mode akan didukung.

## 8. Aset Visual

Tersedia pada `magang-diskominfo/public/assets/`:

- `logo.png`
- `logo-kominfo.png`
- `hero-bg.png`
- `landing-preview.png`
- `kantor diskominfo.jpg`
- `alumni-amanda.png`
- `alumni-dafi.png`
- `favicon.svg`

Aturan aset aktual:

- Logo utama digunakan pada navbar, auth layout, dan sidebar.
- Hero memakai gambar lokal `hero-bg.png` atau URL CMS.
- Auth panel menampilkan preview beranda lewat `landing-preview.png`.
- Foto alumni/kantor digunakan pada landing page.
- Gunakan `alt` untuk aset bermakna.

**TBD:** Rasio, format optimasi (WebP/AVIF), dan ukuran sumber gambar belum distandarkan.

## 9. Animasi dan Interaksi

- Scroll reveal: opacity 0 → 1 dan translateY 32 → 0, durasi 0.7s.
- Stagger children: delay 0.05s sampai 0.30s.
- Fade: 0.25s.
- Floating: 6 detik loop.
- Progress: 1 detik dengan easing cubic bezier.
- Accordion: max-height dan padding transition 0.35s.
- Navbar: transparan → white/blur saat discroll.
- Interaksi umum memakai transition 200-300 ms.

**TBD:** Ada nilai easing dan durasi berulang tetapi belum menjadi design token.

## 10. Aturan Konsistensi

- Gunakan palette slate untuk netral, blue untuk aksi utama/aktif, emerald untuk sukses, amber untuk warning, dan rose untuk error.
- Gunakan border tipis `slate-200/80` untuk card/panel putih.
- Gunakan `rounded-2xl` untuk container besar dan `rounded-xl` untuk control/card kecil.
- Gunakan `shadow-xs` untuk card dan `shadow-2xl` untuk overlay/high-emphasis.
- Gunakan icon Lucide dengan ukuran umum 16-20 px pada action dan 20-24 px pada card.
- Pertahankan hierarchy:
  - heading 900/800,
  - body 600/500,
  - label kecil 600/700 uppercase.
- Pertahankan responsivitas: `sm`, `md`, `lg` dan hindari fixed-width tanpa fallback mobile.
- Gunakan `text-slate-*` untuk warna teks; hindari text hitam murni jika slate sudah tersedia.
- Hindari membuat dark mode ad hoc; tentukan dahulu apakah akan ditambahkan.

**TBD/saran singkat:**

- Ekstrak warna brand, status, radius, dan shadow ke CSS variable atau theme Tailwind.
- Standarkan satu ukuran card/form dan satu skala spacing.
- Gabungkan `font-sans` dan heading `Outfit` menjadi token typografi yang jelas.
- Kurangi variasi border opacity, misalnya `border-slate-200/80` sebagai default.
- Pastikan semua status aplikasi memakai satu mapping warna yang sama.
- Tambahkan state loading, error, disabled, hover, dan focus yang seragam untuk semua control.
