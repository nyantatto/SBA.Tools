SBA Logbook 2.0.0 — versi aplikasi (PWA)
==========================================

Isi folder ini:
  index.html            aplikasinya (sama dengan sba-tool.html + kemampuan offline & pasang)
  install.html          halaman panduan pemasangan untuk trainer / observer
  sw.js                 service worker — menyimpan aplikasi di perangkat agar jalan offline
  manifest.webmanifest  nama, ikon dan warna aplikasi
  icons/                ikon aplikasi

Cara pakai
  1. Unggah SELURUH isi folder ini ke hosting statis yang memakai HTTPS
     (contoh: GitHub Pages, Netlify, Cloudflare Pages, atau server web internal kantor).
     Tidak perlu server, database atau login. File harus tetap satu folder.
  2. Bagikan link ke install.html (panduan) atau langsung ke index.html.
  3. Pertama kali dibuka, perangkat harus online (Wi-Fi biasa atau personal hotspot).
     Setelah terpasang, aplikasi bekerja penuh tanpa internet.

Catatan
  - Membuka index.html langsung dari folder (file://) tetap bisa dipakai, tetapi
    tidak bisa "dipasang" dan tidak memakai service worker.
  - Data observasi tidak pernah dikirim ke server; semuanya tersimpan di perangkat.
  - Versi terpasang dan file sba-tool.html menyimpan data terpisah. Pindahkan dengan
    Export backup (.json) lalu Pulihkan dari file.
  - Untuk update: ganti file di hosting dengan versi baru. Perangkat yang online akan
    menampilkan "Versi baru siap dipakai" dan memuat ulang tanpa mengubah data.
