# Panduan Deploy ke Cloud Run

## 1. Persiapan

Pastikan Anda sudah melakukan setup GCP (Cloud SQL, Storage, dll) sesuai `GCP_SETUP.md` dan file `backend/.env` sudah terisi dengan benar.

## 2. Deploy Backend

Saya sudah buatkan script otomatis `deploy_backend.sh`.

1.  Berikan izin eksekusi:
    ```bash
    chmod +x deploy_backend.sh
    ```

2.  Jalankan script:
    ```bash
    ./deploy_backend.sh
    ```

Script ini akan:
*   Membangun Docker Image dari folder `backend`.
*   Mengupload ke Google Container Registry (GCR).
*   Mendeploy ke Cloud Run.
*   Mengatur Environment Variables Cloud Run sesuai isi file `backend/.env` Anda.

## 3. Menghubungkan Frontend

Setelah backend terdeploy, Anda akan mendapatkan URL (misal: `https://salez-ai-backend-xyz.a.run.app`).

1.  Buka `frontend/src/ChatUI.jsx` dan `frontend/src/Upload.jsx`.
2.  Ganti `http://localhost:8080` dengan URL Cloud Run Anda.
3.  (Opsional) Deploy Frontend ke Firebase Hosting atau Vercel untuk production.

## Troubleshooting

Jika deploy gagal karena permission:
```bash
gcloud projects add-iam-policy-binding [PROJECT_ID] \
    --member=serviceAccount:[NOMOR_PROJECT]-compute@developer.gserviceaccount.com \
    --role=roles/secretmanager.secretAccessor
```
(Sesuaikan role dengan error yang muncul).
