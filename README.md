# 🏢 Enterprise Work Order & Asset Management System (CMMS / EAM ERP)

Sistem Informasi Manajemen Pemeliharaan Terpadu (**Computerized Maintenance Management System / Enterprise Asset Management**) berbasis web modern dengan arsitektur **Angular 17+ Standalone & Signals** dan **Go (Golang) API Server**. 

Sistem ini dirancang khusus untuk industri manufaktur, utilitas, dan layanan fasilitas (*field service*) dengan standar **Mekari Officeless Services**, regulasi akuntansi **PSAK 16 (Penyusutan Aset Tetap & CWIP)**, serta pengelolaan **Master Data System** terpadu.

---

## 🌟 Fitur Utama Sistem

### 1. 📋 Manajemen Work Order & Field Service (Mekari CMMS)
- **Multi-Task Breakdown & Multi-Teknisi**: 1 Tiket Work Order dapat dipecah menjadi beberapa sub-task pekerjaan dan di-assign ke teknisi spesialis yang berbeda (Elektro, Mekanik, HVAC, PLC/Otomasi) lengkap dengan estimasi jam kerja dan tarif labor per jam dalam Rupiah.
- **Papan Kanban Drag & Drop Interaktif**: Memindahkan status tiket secara fisik melalui 5 tahapan lifecycle: `REQUESTED` ➔ `APPROVED` ➔ `ASSIGNED` ➔ `IN_PROGRESS` (Timer Aktif) ➔ `COMPLETED` ➔ `CLOSED`.
- **Mekari Live Field Dispatch Status Bar**:
  - 🟢 **Teknisi Standby Real-time**: Monitoring ketersediaan teknisi di lapangan.
  - 📅 **Preventive Maintenance (PM) Scheduler**: Penjadwalan rutin otomatis mingguan/bulanan.
  - ⚠️ **SLA On-Time Monitoring**: Indikator pencapaian target SLA perbaikan (98.2% SLA).
- **Service Report & Sign-Off Digital**:
  - **Bukti Foto Fisik**: Lampiran foto sebelum (*Before*) dan sesudah (*After*) perbaikan.
  - **Tanda Tangan Digital**: Verifikasi sign-off digital dari pemohon/supervisor dengan audit trail SHA-256.
  - **Export Laporan Service Report**: Download laporan resmi Mekari Officeless dalam format JSON.

---

### 2. 📦 Akuntansi Aset Tetap Enterprise (PSAK 16)
- **Tahapan Pre-Asset (CWIP / Capital Work In Progress)**: Aset dalam tahap pembangunan/instalasi tidak mengalami depresiasi (Rp 0/bulan) hingga dikapitalisasi ke tahap `OPERATIONAL`.
- **Perhitungan Depresiasi Garis Lurus (Straight-Line)**: Menghitung secara otomatis beban penyusutan bulanan, akumulasi penyusutan, dan nilai buku aset dalam **Rupiah (IDR)**.
- **Kalkulator Pelepasan Aset (Disposal)**: Menghitung laba/rugi penghentian aset tetap berdasarkan nilai perolehan, akumulasi depresiasi, dan harga jual pelepasan.
- **Form Registrasi Rich Asset (3 Bagian)**: Mengakomodasi data identitas, nomor seri, pabrikan, vendor supplier, lokasi site, dan cost center.

---

### 3. 🗂️ Master Data Management System (Dedicated Sub-Menus)
Semua data referensi dikelola melalui sub-menu dedicated pada sidebar kiri dengan kemampuan **Full CRUD (Create, Read, Update, Delete)**:
- 🏷️ **Master Kategori Aset (`/admin/master/categories`)**: Pengelolaan kode kategori dan standar masa manfaat (tahun).
- 📍 **Master Lokasi & Area Gedung (`/admin/master/locations`)**: Pengelolaan site pabrik, gedung, lantai, dan zone perbaikan.
- 🏢 **Master Cost Center (`/admin/master/cost-centers`)**: Pengelolaan departemen pusat biaya, alokasi anggaran YTD (IDR), dan penanggungjawab.
- 🏬 **Master Vendor & Pabrikan Brand (`/admin/master/vendors`)**: Pengelolaan mitra pabrikan mesin, supplier sparepart, dan kontraktor.

---

### 4. 👥 Manajemen Karyawan & Otentikasi Pengguna
- **Linkage 1-to-1 Karyawan & Akun Login**: Setiap karyawan terhubung ke akun pengguna login (`username`, `email`, `role`, dan password bcrypt cost 10).
- **Format Mata Uang Rupiah (IDR / Rp)**: Seluruh biaya labor, harga sparepart, anggaran cost center, dan nilai buku aset secara konsisten diformat dalam Rupiah Indonesia (contoh: `Rp 1.500.000`, `Rp 150.000/jam`).

---

### 5. 🔩 Inventaris Spare Parts & Audit Trail Logs
- **Spare Parts Inventory**: Monitoring stok bahan baku/suku cadang perbaikan, minimum reorder point, dan total valuasi stok dalam Rupiah.
- **Audit Trail Logs**: Pencatatan riwayat perubahan data, penggeseran status tiket WO, dan aktivitas pengguna untuk audit keamanan.

---

## 🛠️ Arsitektur Teknologi (Tech Stack)

### **Frontend Framework**
- **Angular 17+**: Menggunakan *Standalone Components* dan *Signals* untuk reactive state management yang cepat.
- **Tailwind CSS & CoreUI 5.5 Design System**: Tampilan antarmuka modern dengan kombinasi warna dark slate sidebar (`#2a3650`), indigo brand header (`#321fdb`), dan statistik card cerah.
- **TypeScript**: Type-safety penuh pada seluruh model data.

### **Backend Framework**
- **Go (Golang)**: High-performance RESTful API Server.
- **Bcrypt**: Enkripsi kata sandi standar industri (cost 10).

---

## 📁 Struktur Direktori Proyek

```
work-order/
├── cmd/
│   └── api/
│       └── main.go                 # Entrypoint Go Backend REST API
├── frontend/
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/
│   │   │   │   ├── models/        # Data Interfaces (WorkOrder, Asset, Employee, Master)
│   │   │   │   ├── services/      # Angular Reactive Signals Services
│   │   │   │   └── guards/        # Auth Route Guards
│   │   │   ├── features/
│   │   │   │   ├── auth/          # Halaman Login Pengguna & Employee Linkage
│   │   │   │   ├── dashboard/     # Executive Dashboard & KPI Widgets Rupiah
│   │   │   │   ├── workorder/     # Work Order Kanban & DataTable Sub-Menus
│   │   │   │   ├── asset/         # Fixed Asset & Pre-Asset (CWIP) Sub-Menus
│   │   │   │   ├── master/        # Dedicated Master Data Sub-Menu Components (CRUD)
│   │   │   │   ├── inventory/     # Spare Parts Inventory
│   │   │   │   ├── employee/      # Employee Directory & User Linkage
│   │   │   │   └── audit/         # Audit Trail Logs
│   │   │   └── layout/
│   │   │       └── admin-layout.component.ts  # CoreUI Dark Slate Sidebar & Sub-Menu Nav
│   │   └── app.routes.ts          # Pengaturan Rute Sub-Menu Aplikasi
├── README.md                      # Dokumentasi Sistem (Bahasa Indonesia)
└── package.json
```

---

## 🧭 Panduan Memulai (Getting Started)

### 1. Prasyarat Sistem
- **Node.js**: v18.x atau lebih baru
- **npm**: v9.x atau lebih baru
- **Go (Golang)**: v1.20+ (untuk backend Go)

---

### 2. Jalankan Frontend Angular App

```bash
# Masuk ke direktori frontend
cd frontend

# Install dependensi
npm install

# Jalankan server pengembangan Angular
npm run dev
# Atau: npx ng serve --port 4200
```

Aplikasi frontend akan berjalan di: **`http://localhost:4200`**

---

### 3. Jalankan Backend Go API Server

```bash
# Dari root proyek
CGO_ENABLED=0 go run cmd/api/main.go
```

Server backend Go akan berjalan di: **`http://localhost:8080`**

---

## 🔑 Kredensial Login Pengguna (Mock Auth)

| Username | Password | Role | Akses Modul |
| :--- | :--- | :--- | :--- |
| `admin` | `password123` | `ADMIN` | Akses Penuh All Modul & Master Data |
| `technician` | `password123` | `TECHNICIAN` | Akses Work Order Kanban & Task Execution |

---

## 📊 Navigasi Sub-Menu Aplikasi

```
[NAVIGASI UTAMA]
  └── 📊 Dashboard Executive           http://localhost:4200/admin/dashboard

[WORK ORDERS]
  ├── 📋 Work Orders Kanban            http://localhost:4200/admin/work-orders/kanban
  └── 📊 Work Orders Table             http://localhost:4200/admin/work-orders/table

[ASSET MANAGEMENT (PSAK 16)]
  ├── 📦 Operational Assets            http://localhost:4200/admin/assets/operational
  └── 🚧 Pre-Asset (CWIP)              http://localhost:4200/admin/assets/pre-asset

[MASTER DATA SYSTEM]
  ├── 🏷️ Master Kategori Aset          http://localhost:4200/admin/master/categories
  ├── 📍 Master Lokasi & Area          http://localhost:4200/admin/master/locations
  ├── 🏢 Master Cost Center            http://localhost:4200/admin/master/cost-centers
  └── 🏬 Master Vendor & Brand         http://localhost:4200/admin/master/vendors

[INVENTARIS & SDM]
  ├── 🔩 Spare Parts Inventory         http://localhost:4200/admin/inventory
  ├── 👥 Employee Directory            http://localhost:4200/admin/employees
  └── 🔒 Audit Trail Logs              http://localhost:4200/admin/audit-logs
```

---

## 📄 Lisensi & Hak Cipta
© 2026 Enterprise Maintenance System (CMMS / EAM ERP). Hak Cipta Dilindungi Undang-Undang.
