# Deploy Salez AI Backend ke Google Cloud Run

## Prerequisites

✅ Google Cloud Project sudah dibuat (`testgcpai`)
✅ Cloud SQL instance sudah running (`salez-db-instance`)
✅ Vertex AI API sudah enabled
✅ `gcloud` CLI sudah terinstall dan authenticated

## Langkah-Langkah Deploy

### 1. Update Dockerfile untuk Production

Dockerfile saat ini terlalu sederhana. Kita perlu tambahkan environment variables dan optimasi:

```dockerfile
FROM python:3.11-slim

# Install system dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy requirements and install dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application code
COPY . .

# Set environment variables
ENV PYTHONUNBUFFERED=1
ENV PORT=8080

# Expose port
EXPOSE 8080

# Run the application
CMD ["uvicorn", "api.main:app", "--host", "0.0.0.0", "--port", "8080"]
```

### 2. Update `.env` untuk Production

**PENTING**: Jangan commit `.env` ke Git! Buat `.env.production` untuk Cloud Run:

```bash
# .env.production (untuk Cloud Run)
GOOGLE_CLOUD_PROJECT=testgcpai
GOOGLE_CLOUD_LOCATION=us-central1
GOOGLE_GENAI_USE_VERTEXAI=true

# Database - Cloud SQL (via Unix Socket di Cloud Run)
DB_USER=postgres
DB_PASSWORD=wiarewonders
DB_NAME=salez_db
DB_HOST=/cloudsql/testgcpai:asia-southeast1:salez-db-instance
DB_PORT=5432

# Cloud Storage
GCS_BUCKET_NAME=salez-knowledge-base-bucket-salez-ai
```

**Catatan**: Di Cloud Run, koneksi ke Cloud SQL menggunakan **Unix Socket** (`/cloudsql/...`), bukan `127.0.0.1`.

### 3. Enable Required APIs

```bash
gcloud services enable run.googleapis.com
gcloud services enable cloudbuild.googleapis.com
gcloud services enable sqladmin.googleapis.com
gcloud services enable aiplatform.googleapis.com
```

### 4. Build & Push Container Image

```bash
# Set project
gcloud config set project testgcpai

# Build image menggunakan Cloud Build
cd backend
gcloud builds submit --tag gcr.io/testgcpai/salez-ai-backend
```

### 5. Deploy ke Cloud Run

**Opsi A: Deploy dengan Environment Variables dari File**

```bash
gcloud run deploy salez-ai-backend \
  --image gcr.io/testgcpai/salez-ai-backend \
  --platform managed \
  --region asia-southeast1 \
  --allow-unauthenticated \
  --set-env-vars GOOGLE_CLOUD_PROJECT=testgcpai,GOOGLE_CLOUD_LOCATION=us-central1,GOOGLE_GENAI_USE_VERTEXAI=true,DB_USER=postgres,DB_PASSWORD=wiarewonders,DB_NAME=salez_db,DB_HOST=/cloudsql/testgcpai:asia-southeast1:salez-db-instance,DB_PORT=5432,GCS_BUCKET_NAME=salez-knowledge-base-bucket-salez-ai \
  --add-cloudsql-instances testgcpai:asia-southeast1:salez-db-instance \
  --memory 1Gi \
  --cpu 1 \
  --timeout 300 \
  --max-instances 10
```

**Opsi B: Deploy dengan Script (Recommended)**

Gunakan script yang sudah ada, tapi perlu update dulu:

```bash
# Edit deploy_backend.sh untuk Windows (PowerShell)
# Atau jalankan di Git Bash / WSL
bash deploy_backend.sh
```

### 6. Verifikasi Deployment

```bash
# Get service URL
gcloud run services describe salez-ai-backend \
  --platform managed \
  --region asia-southeast1 \
  --format 'value(status.url)'

# Test health check
curl https://salez-ai-backend-xxxxxx-as.a.run.app/
```

### 7. Update Frontend untuk Production URL

Setelah deploy, update `frontend/src/pages/ChatPage.jsx`:

```javascript
// Ganti localhost dengan Cloud Run URL
const ws = new WebSocket('wss://salez-ai-backend-xxxxxx-as.a.run.app/ws/chat');
```

Dan `frontend/src/pages/AdminPage.jsx`:

```javascript
const API_URL = 'https://salez-ai-backend-xxxxxx-as.a.run.app';
```

## Troubleshooting

### Error: "Permission Denied"
```bash
# Grant Cloud Run service account akses ke Cloud SQL
gcloud projects add-iam-policy-binding testgcpai \
  --member=serviceAccount:PROJECT_NUMBER-compute@developer.gserviceaccount.com \
  --role=roles/cloudsql.client
```

### Error: "Database Connection Failed"
- Pastikan `--add-cloudsql-instances` sudah benar
- Cek `DB_HOST` menggunakan Unix Socket format: `/cloudsql/PROJECT:REGION:INSTANCE`

### Error: "Vertex AI Permission Denied"
```bash
# Grant Vertex AI User role
gcloud projects add-iam-policy-binding testgcpai \
  --member=serviceAccount:PROJECT_NUMBER-compute@developer.gserviceaccount.com \
  --role=roles/aiplatform.user
```

## Deploy Frontend (Optional)

### Opsi 1: Firebase Hosting
```bash
cd frontend
npm run build
firebase init hosting
firebase deploy
```

### Opsi 2: Cloud Storage + Cloud CDN
```bash
cd frontend
npm run build
gsutil -m cp -r dist/* gs://salez-ai-frontend/
gsutil iam ch allUsers:objectViewer gs://salez-ai-frontend
```

## Monitoring & Logs

```bash
# View logs
gcloud run services logs read salez-ai-backend \
  --region asia-southeast1 \
  --limit 50

# Monitor metrics
gcloud run services describe salez-ai-backend \
  --region asia-southeast1
```

## Cost Optimization

- **Auto-scaling**: Set `--min-instances 0` untuk scale to zero saat idle
- **Memory**: Start dengan `512Mi`, naikkan jika perlu
- **Timeout**: Set `--timeout 60` untuk request biasa, `300` untuk long-running

## Security Best Practices

1. **Secrets Management**: Gunakan Secret Manager untuk password
   ```bash
   echo -n "wiarewonders" | gcloud secrets create db-password --data-file=-
   ```

2. **IAM**: Jangan gunakan `--allow-unauthenticated` untuk production
   ```bash
   gcloud run deploy salez-ai-backend --no-allow-unauthenticated
   ```

3. **VPC**: Deploy di VPC untuk isolasi network

## Quick Deploy Script (PowerShell)

```powershell
# deploy.ps1
$PROJECT_ID = "testgcpai"
$REGION = "asia-southeast1"
$SERVICE = "salez-ai-backend"

# Build
cd backend
gcloud builds submit --tag "gcr.io/$PROJECT_ID/$SERVICE"

# Deploy
gcloud run deploy $SERVICE `
  --image "gcr.io/$PROJECT_ID/$SERVICE" `
  --platform managed `
  --region $REGION `
  --allow-unauthenticated `
  --add-cloudsql-instances "$PROJECT_ID:$REGION:salez-db-instance" `
  --set-env-vars "GOOGLE_CLOUD_PROJECT=$PROJECT_ID,GOOGLE_GENAI_USE_VERTEXAI=true,DB_NAME=salez_db"

Write-Host "Deployment complete!"
gcloud run services describe $SERVICE --region $REGION --format 'value(status.url)'
```

Jalankan:
```powershell
.\deploy.ps1
```
