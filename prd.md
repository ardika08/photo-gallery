# PRD — Platform Client Gallery Fotografer Indonesia

## 1. Executive Summary

**Masalah:** Fotografer membutuhkan cara profesional untuk mengirim hasil foto, mengatur gallery client, dan menyediakan download mudah tanpa membangun website sendiri.

**Solusi:** Platform SaaS Laravel untuk membuat collection/gallery privat atau publik, memakai Google Drive fotografer sebagai storage utama, dengan Google Drive platform 5 TB sebagai fallback.

**Success criteria:**
- 50 fotografer berbayar dalam 6 bulan.
- Minimal 60% user baru membuat collection pertama dalam 24 jam.
- Upload berhasil minimal 95%.
- Download client berhasil minimal 98%.
- Pembayaran renewal berhasil minimal 90%.

## 2. User Experience & Functionality

### Personas

- **Fotografer:** membuat gallery dan mengirim link ke client.
- **Client fotografer:** melihat, memilih favorit, dan mengunduh foto tanpa login.
- **Admin platform:** mengelola user, subscription, storage, pembayaran, dan penggunaan fallback storage.

### Paket

| Paket | Harga bulanan | 3 bulan | 6 bulan | Gallery aktif |
|---|---:|---:|---:|---:|
| Basic | Rp49.000 | Rp132.300 | Rp235.200 | 10 |
| Pro | Rp99.000 | Rp267.300 | Rp475.200 | 30 |
| Studio | Rp199.000 | Rp537.300 | Rp955.200 | 100 |

Diskon: 10% untuk 3 bulan, 20% untuk 6 bulan.

Semua paket:
- Google Drive fotografer sebagai storage utama.
- Maksimal 5 MB per foto, termasuk file download.
- Link gallery publik.
- Proteksi PIN opsional.
- Upload, preview, download, favorites.
- Watermark preview.
- Fallback Google Drive platform jika storage utama tidak tersedia.

### User flow

1. Pengunjung membuka landing page.
2. Memilih paket.
3. Login/register menggunakan Google.
4. Checkout Duitku.
5. Duitku mengirim callback pembayaran.
6. Subscription aktif setelah pembayaran tervalidasi.
7. User menghubungkan Google Drive.
8. User masuk dashboard.
9. User membuat collection.
10. User upload foto ke Google Drive.
11. Platform membuat link publik gallery.
12. Client membuka link, memasukkan PIN bila aktif, lalu melihat/download foto.

### Dashboard

Sidebar:

- **Collection:** gallery per client.
- **Library:** semua foto dan file.
- **Starred:** foto favorit.
- **Trash:** item yang dihapus sementara.
- **Homepage:** konfigurasi halaman publik fotografer.
- **Billing:** paket, status subscription, invoice, renewal, cancel.
- **Settings:** profile, branding, Google Drive, keamanan, notifikasi.

### Fitur MVP

- Google OAuth login.
- Google Drive OAuth dan folder mapping.
- CRUD collection.
- Upload foto maksimal 5 MB.
- Thumbnail dan optimized preview.
- Gallery publik dengan slug.
- PIN gallery.
- Download individual dan batch ZIP.
- Favorites client.
- Watermark preview.
- Custom cover, judul, tanggal, logo, dan warna.
- Expiry gallery.
- Duitku checkout dan callback.
- Subscription 1, 3, dan 6 bulan.
- Auto-renew jika tersedia untuk metode pembayaran.
- Email status pembayaran dan expiry.
- Storage fallback platform.
- Admin dashboard dasar.
- Audit log akses dan download.

### Non-goals MVP

- Mobile app native.
- Editing foto.
- Video besar.
- Marketplace jasa fotografer.
- Custom domain per fotografer.
- Multi-user team management.
- Integrasi Dropbox/OneDrive.
- AI tagging dan face recognition.

## 3. AI System Requirements

Tidak diperlukan untuk MVP.

Fitur AI potensial v2:
- Auto-tagging foto.
- Pencarian berdasarkan isi foto.
- Seleksi foto terbaik.
- Deteksi foto duplikat.

## 4. Technical Specifications

### Architecture

- Laravel sebagai backend monolith.
- Laravel Queue untuk thumbnail, ZIP, sinkronisasi Drive, dan email.
- MySQL/PostgreSQL untuk metadata.
- Google Drive API sebagai storage utama.
- Google OAuth untuk login dan Drive authorization.
- Google Drive platform 5 TB sebagai fallback.
- R2 dapat dipakai sebagai cache/CDN atau opsi storage masa depan.
- Redis untuk queue, cache, rate limit, dan session.
- Nginx di VPS.
- CDN untuk asset preview bila diperlukan.

### Data model inti

- `users`
- `subscriptions`
- `payments`
- `plans`
- `google_accounts`
- `drive_connections`
- `collections`
- `collection_access`
- `media_files`
- `favorites`
- `downloads`
- `storage_fallback_files`
- `notifications`
- `audit_logs`

### Google Drive strategy

- User menghubungkan Drive melalui OAuth.
- Platform menyimpan refresh token terenkripsi.
- Platform membuat folder aplikasi khusus di Drive user.
- Metadata file disimpan di database; file tetap berada di Drive user.
- Setiap collection memiliki folder Drive terpisah.
- Token dapat dicabut user kapan saja.
- Jika Drive gagal atau akses dicabut, sistem mengaktifkan fallback platform.
- Fallback harus memiliki batas total dan kebijakan penghapusan yang jelas.

Google Drive 5 TB platform perlu divalidasi terhadap Google Terms, API quota, permission model, dan kelayakan penggunaan komersial. Jangan mengandalkan satu akun sebagai satu-satunya backup produksi.

### Security & privacy

- Token Google dienkripsi saat tersimpan.
- Jangan menyimpan password Google.
- PIN disimpan menggunakan hash.
- Signed URL untuk download.
- Rate limit percobaan PIN.
- Proteksi brute-force dan hotlink.
- Validasi MIME type, extension, dan ukuran file.
- Virus/malware scanning untuk upload.
- HTTPS wajib.
- Callback Duitku diverifikasi menggunakan signature/merchant validation.
- User dapat disconnect Google Drive dan menghapus data.
- Sediakan privacy policy, terms of service, dan prosedur penghapusan data.
- Ikuti kewajiban UU PDP Indonesia.

### Payment

- Duitku menjadi payment gateway.
- Payment dibuat sebagai transaction unik.
- Subscription aktif hanya setelah callback tervalidasi.
- Status: `pending`, `paid`, `failed`, `expired`, `refunded`, `cancelled`.
- Renewal otomatis jika tersedia.
- Jika recurring tidak didukung metode pembayaran tertentu, gunakan invoice renewal manual.
- Grace period 7 hari setelah expiry.
- Setelah grace period, gallery menjadi nonaktif tetapi data tidak langsung dihapus.
- Billing menyimpan riwayat transaksi dan invoice.

### Acceptance criteria utama

- User tidak dapat membuat gallery jika batas paket tercapai.
- Client dapat membuka gallery tanpa login.
- Gallery dengan PIN menolak akses setelah PIN salah berulang kali.
- Client dapat mengunduh foto maksimal 5 MB.
- File tidak dapat diakses lewat URL storage mentah.
- Payment sukses mengaktifkan paket maksimal 2 menit setelah callback.
- Payment gagal tidak mengaktifkan subscription.
- Disconnect Drive menampilkan dampak dan opsi fallback.
- Fallback dapat melayani gallery saat Drive utama tidak tersedia.
- Trash dapat memulihkan atau menghapus permanen.
- User dapat membatalkan auto-renew tanpa kehilangan akses sampai akhir periode.

## 5. Risks & Roadmap

### MVP

- Authentication Google.
- Duitku payment.
- Subscription dan billing.
- Google Drive integration.
- Collection dan gallery publik.
- PIN, favorites, download.
- Basic fallback storage.
- Admin monitoring.

### v1.1

- Batch ZIP lebih cepat.
- Expiry collection.
- Branding lebih lengkap.
- Statistik views/download.
- Email automation.
- Referral fotografer.
- Storage usage alerts.

### v2.0

- Custom domain.
- Team account.
- Client proofing workflow.
- Video support.
- R2 storage resmi.
- Dropbox/OneDrive integration.
- AI tagging.
- Native mobile app.

### Risiko utama

| Risiko | Mitigasi |
|---|---|
| Google mencabut akses atau quota terbatas | Monitor quota, retry queue, fallback platform |
| Satu Drive 5 TB gagal | Backup terpisah dan storage provider kedua |
| Download besar membebani VPS | Signed URL, queue ZIP, CDN |
| Auto-renew Duitku tidak tersedia | Renewal manual dengan reminder |
| User menyimpan foto ilegal | Terms, abuse report, takedown process |
| Gallery menjadi beban storage | Quota, expiry, usage dashboard |
| 5 MB terlalu kecil untuk kualitas profesional | Pisahkan preview 5 MB dan original download pada paket lanjutan |
| Token OAuth bocor | Encryption at rest, rotation, revoke flow |

**Keputusan produk final:** MVP memakai Google Drive fotografer sebagai storage utama, fallback Google Drive platform 5 TB, Laravel, Duitku, tiga paket harga, target 50 fotografer berbayar dalam 6 bulan.
