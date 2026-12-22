# Tanya Tesis Amikom 2024

Proyek NLP S2 PJJ, Kelompok 10. [Demo GitHub Pages](https://robilprogramer.github.io/rag-tesis-amikom-k10/) dan [inferensi v4 di Google Colab](https://colab.research.google.com/github/robilprogramer/rag-tesis-amikom-k10/blob/main/Inferensi.ipynb).

## Demo di browser

Buka index.html atau kunjungi Pages. Ketik pertanyaan dalam bahasa Indonesia. Pilih **Bandingkan metode** untuk melihat pencarian biasa dan agen ekstraktif secara berdampingan. Buka bukti untuk mencocokkan kutipan dengan potongan asli dan lihat jejak pencarian.

Pencarian biasa memakai BM25 pada tiga potongan teratas. Agen mengurai hingga tiga aspek, mencari kandidat per aspek dan menilai kecocokan kalimat, judul, kelas dan jalur. Pemilihan bersifat heuristik dan dapat keliru. Kutipan dapat memuat judul atau bagian yang kurang lengkap. Indeks memuat 90 potongan materi pada halaman PDF 9–61. Bagian awal, direktori dan alamat surel tidak disertakan.

**Contoh demonstrasi**  
Tanyakan durasi presentasi ujian tanpa menyebut jalur, lalu pilih jalur. Tanyakan semester Research Publication dan Tesis untuk PJJ. Ulangi dengan kelas reguler. Buka kutipan untuk melihat bahwa pengecualian dan aturan umum ada dalam satu kalimat. Penyaringan semester memakai pola kalimat dalam panduan. Jika pola tidak cocok, aplikasi memperlihatkan kutipan.

**Ringkasan lokal opsional**  
Model [Qwen2.5-0.5B-Instruct](https://huggingface.co/onnx-community/Qwen2.5-0.5B-Instruct) memerlukan WebGPU dengan shader-f16 dan mengunduh sekitar 500 MB pada penggunaan awal. Transformers.js dan model diambil dari jsDelivr dan Hugging Face. Hanya kutipan terpilih atau hasil ekstraksi kelas yang masuk ke model lokal. Pemeriksaan angka membandingkan keberadaan angka sebelum dan setelah peringkasan. Pemeriksaan ini tidak menjamin makna dan satuan benar.

## Inferensi penuh

Di Colab aktifkan GPU T4, jalankan semua sel sekali, lalu isi formulir di sel terakhir. Notebook inferensi menggunakan kembali fungsi v4, termasuk pencarian TF-IDF dan multilingual E5, Qwen3-8B NF4, penulisan ulang kueri, penggabungan peringkat, penilaian potongan, serta pemeriksaan draf bersyarat. Pilihan Keduanya menampilkan jawaban, halaman, waktu dan jumlah panggilan untuk setiap metode. Gunakan PDF asli jika unduhan otomatis gagal.

Skor pada bagian evaluasi website berasal dari pengujian v4 terdahulu dengan 98 potongan. Agen browser memakai metode yang lebih ringan. Skor v4 tidak mengukur kinerja browser. Soal selama pengembangan juga dipakai pada evaluasi, sehingga pengujian baru diperlukan untuk menilai generalisasi. Tidak ada kunci soal atau riwayat pengguna di repositori ini.

## Uji aplikasi

Jalankan `node test.js` dengan Node.js 20 atau yang lebih baru. Pengujian memeriksa struktur keluaran dan keterlacakan sumber tanpa mengunduh model.

Sumber materi adalah [Buku Panduan Tesis 2024](https://drive.google.com/file/d/1JZ55pJPdlzK9puJBkRF8y84vAvVlooMW/view), Program Pascasarjana Universitas Amikom Yogyakarta. Nomor halaman mengikuti urutan PDF. Aplikasi mahasiswa ini tidak mewakili universitas.
