# Panduan Setup Google Cloud Platform (Manual)

Panduan ini menjelaskan langkah-langkah manual untuk menyiapkan infrastruktur Google Cloud (Cloud SQL, Cloud Storage, Vertex AI) untuk proyek Salez AI.

## Prasyarat

Pastikan Anda sudah menginstal `gcloud` CLI dan login:

```bash
gcloud auth login
gcloud config set project [PROJECT_ID_ANDA]
```

## 1. Aktifkan API yang Dibutuhkan

Aktifkan layanan Vertex AI, Cloud SQL, Cloud Storage, dan Cloud Run.

```bash
gcloud services enable \
  aiplatform.googleapis.com \
  sqladmin.googleapis.com \
  storage.googleapis.com \
  run.googleapis.com \
  secretmanager.googleapis.com
```

## 2. Setup Cloud Storage (Untuk Dokumen RAG)

Buat bucket untuk menyimpan file PDF yang diupload.

```bash
# Ganti nama bucket dengan nama unik
gcloud storage buckets create gs://salez-knowledge-base-[NAMA-UNIK] --location=asia-southeast1
```

## 3. Setup Vertex AI RAG Engine

### a. Aktifkan RAG API
Pastikan API `aiplatform` sudah aktif.

### b. Buat RAG Corpus (Otomatis)
Aplikasi backend kami (`rag.py`) sudah dirancang untuk otomatis membuat Corpus bernama `salez-knowledge-base` saat Anda pertama kali mengupload file melalui UI.

### c. Database (Opsional untuk RAG, Wajib untuk Produk)
Karena kita menggunakan Vertex AI RAG Engine untuk dokumen, Cloud SQL sekarang fokus digunakan untuk data **Produk, Stok, dan Harga** (untuk memenuhi poin Database +2).

Pastikan Anda tetap membuat Cloud SQL instance seperti di bawah ini untuk menyimpan data transaksional.

```bash
gcloud sql instances create salez-db-instance \
  --database-version=POSTGRES_15 \
  --tier=db-f1-micro \
  --region=asia-southeast1 \
  --root-password=password123
```


## 4. Konfigurasi Backend

Buat file `backend/.env` dan isi dengan data berikut:

```env
GOOGLE_CLOUD_PROJECT=[PROJECT_ID_ANDA]
GOOGLE_APPLICATION_CREDENTIALS=path/to/your/service-account-key.json

# Database Config
DB_USER=postgres
DB_PASSWORD=password123
DB_NAME=salez_db
DB_HOST=127.0.0.1  # Gunakan Auth Proxy jika running local
DB_PORT=5432

# Storage Config
GCS_BUCKET_NAME=salez-knowledge-base-[NAMA-UNIK]
```

## 5. Menjalankan Aplikasi

1.  Jalankan Cloud SQL Auth Proxy (agar backend bisa connect ke DB Cloud).
2.  Jalankan Backend: `uvicorn api.main:app --reload`
3.  Jalankan Frontend: `npm run dev`

Selesai! Salez AI siap digunakan dengan infrastruktur Google Cloud asli.
