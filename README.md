<div align="center">

# ✨ 2027 – THE NEXT CHAPTER

**Website Interaktif Perayaan Pergantian Tahun dari 2026 Menuju 2027**

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![PWA Ready](https://img.shields.io/badge/PWA-Ready-5A0FC8?style=for-the-badge&logo=pwa&logoColor=white)
![Responsive](https://img.shields.io/badge/Responsive-Mobile%20%26%20Desktop-38D6F5?style=for-the-badge)

<br />

<img src="assets/new-year-2027-visual.jpg" alt="2027 – THE NEXT CHAPTER 3D Visual" width="100%" />

<br />

*"Goodbye 2026, Thank You for Everything."*  
*"Welcome 2027, A New Chapter Begins."*

</div>

---

## 📸 Bukti Foto & Pratinjau Website

Berikut hasil tangkapan layar asli website **2027 – THE NEXT CHAPTER** saat dijalankan secara lokal:

### 1. Tampilan Mobile — Transisi `2026` → `2027`

| Saat Pertama Dibuka (`2026` + Countdown) | Momen Berubah ke `2027 – THE NEXT CHAPTER` |
| :---: | :---: |
| <img src="assets/screenshots/preview-2026-transition.png" alt="Tampilan Awal 2026 Menuju 2027" width="320" /> | <img src="assets/screenshots/preview-2027-mobile.png" alt="Momen Transisi Cahaya Menuju 2027" width="320" /> |

### 2. Tampilan Desktop (Mode HP & Tombol Layar Penuh)

<div align="center">
  <img src="assets/screenshots/preview-2027-desktop.png" alt="Tampilan Desktop 2027 – THE NEXT CHAPTER" width="100%" />
</div>

---

## 🌟 Tentang Proyek

**2027 – THE NEXT CHAPTER** adalah website interaktif bertema perayaan pergantian tahun **2026 → 2027** dengan desain modern, sinematik, elegan, dan bersih tanpa menu yang mengganggu. Dibangun menggunakan **HTML5, CSS3, dan Vanilla JavaScript** sehingga ringan, halus (`60fps`), dan dapat langsung dijalankan di laptop maupun HP.

---

## ✨ Fitur Utama

1. **Animasi Transisi `2026 → 2027` (Hero 3D & Opening Intro)**
   - Saat pertama kali dibuka, tampil angka 3D **2026** sambil countdown berjalan, lalu berubah dramatis menjadi **2027** lengkap dengan efek cahaya *flare* emas-biru, confetti 3D, dan ledakan kembang api.
   - Tombol **Putar Ulang Intro (`↻`)** memutar kembali animasi transisi **2026 → `1 · 2 · 3` → 2027** kapan saja.
2. **Countdown Menuju 2027 + Mode `Demo 10s`**
   - Menampilkan **Hari (Days)**, **Jam (Hours)**, **Menit (Minutes)**, dan **Detik (Seconds)**.
   - Tombol **Demo 10s** untuk simulasi hitung mundur 10 detik terakhir dari **2026 → 2027** menuju *Grand Finale* kembang api.
3. **Kembang Api Interaktif (`60fps`) & Confetti 3D**
   - Multi-gaya ledakan (*Chrysanthemum*, *Golden Willow*, *Double Ring*, *Strobe*, *Palm Crown*) dengan partikel bercahaya halus.
   - Klik atau sentuh area langit malam mana saja untuk meluncurkan kembang api secara interaktif.
4. **Main Display 3D & Glowing**
   - Angka besar **2027** bergaya 3D metalik emas dengan efek cahaya *glowing*, subjudul **THE NEXT CHAPTER**, serta efek *3D tilt parallax*.
5. **Pesan Tahun Baru**
   - *"Goodbye 2026, Thank You for Everything."*
   - *"Welcome 2027, A New Chapter Begins."*
6. **Latar Langit Malam & Kota Futuristik**
   - Langit malam bergradasi, bintang berkilauan, bintang jatuh (*shooting stars*), kembang api, pemandangan kota futuristik dengan jendela menyala & jalur cahaya lalu lintas udara, serta pantulan air.
7. **Musik Latar Legal (Web Audio API)**
   - Tombol **Musik On/Off** berindikator *equalizer*.
   - Soundtrack ambient sinematik & efek suara kembang api **100% original dan legal** (disintesis langsung lewat Web Audio API, bekerja 100% offline).
8. **Responsive Design (Desktop & Mobile)**
   - Tampil *edge-to-edge* di smartphone (HP) serta dilengkapi tombol **Mode HP / Layar Penuh** di desktop.

---

## 📁 Struktur Proyek

```text
2027-THE-NEXT-CHAPTER/
├── index.html                           # Halaman utama HTML5
├── manifest.json                        # Konfigurasi PWA
├── sw.js                                # Service Worker (Network-First)
├── package.json                         # Skrip npm run dev / start
├── server.js                            # Local dev server dual-stack (IPv4 + IPv6)
├── css/
│   └── styles.css                       # Desain sinematik, 3D glowing & responsive layout
├── js/
│   ├── audio.js                         # Musik latar legal & SFX via Web Audio API
│   ├── sky.js                           # Langit malam, bintang, kota futuristik & refleksi air
│   ├── fireworks.js                     # Engine kembang api 60fps & confetti 3D
│   ├── opening.js                       # Animasi pembuka 2026 -> 1 · 2 · 3 -> 2027
│   └── main.js                          # Logika transisi, countdown & kontrol interaktif
├── assets/
│   ├── icon.svg                         # Ikon vektor aplikasi
│   ├── icon-192.png                     # Ikon PWA 192x192
│   ├── icon-512.png                     # Ikon PWA 512x512
│   ├── new-year-2027-visual.jpg         # Artwork 3D visual 2027
│   └── screenshots/
│       ├── preview-2026-transition.png  # Bukti foto tampilan awal 2026
│       ├── preview-2027-mobile.png      # Bukti foto transisi menuju 2027 (Mobile)
│       └── preview-2027-desktop.png     # Bukti foto tampilan Desktop
└── README.md                            # Dokumentasi & bukti foto proyek
```

---

## 🚀 Cara Menjalankan Secara Lokal

### 1. Clone Repository

```bash
git clone https://github.com/prima7p/2027-THE-NEXT-CHAPTER.git
cd 2027-THE-NEXT-CHAPTER
```

### 2. Jalankan dengan `npm run dev`

```bash
npm run dev
```

Buka di browser:
- **Laptop / Komputer:** `http://localhost:5500`
- **HP (Wi-Fi yang sama):** `http://<IP-LOKAL-KOMPUTER>:5500`

### 3. Atau Buka Langsung Tanpa Server
Klik dua kali file `index.html` di browser favorit Anda.

---

## 🌐 Deploy Gratis ke GitHub Pages

1. Buka tab **Settings → Pages** di repository `https://github.com/prima7p/2027-THE-NEXT-CHAPTER`.
2. Pada **Build and deployment**, pilih **Source: Deploy from a branch**, pilih branch **`main`** dan folder **`/ (root)`**, lalu klik **Save**.
3. Website akan live di `https://prima7p.github.io/2027-THE-NEXT-CHAPTER/`.

---

<div align="center">

**Happy New Year 2027 – THE NEXT CHAPTER!** 🎆

</div>
