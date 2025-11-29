# Deploy Frontend React ke Google Cloud Run

## ✅ Keuntungan Deploy Frontend ke Cloud Run

- **Serverless**: Auto-scaling, pay-per-use
- **HTTPS otomatis**: SSL certificate gratis
- **CDN global**: Fast loading worldwide
- **Easy rollback**: Versioning built-in
- **Same platform**: Backend & frontend di Cloud Run

## 📋 File yang Sudah Dibuat

1. ✅ `frontend/Dockerfile` - Multi-stage build (Node + nginx)
2. ✅ `frontend/nginx.conf` - Config untuk SPA routing & port 8080
3. ✅ `frontend/.dockerignore` - Exclude unnecessary files
4. ✅ `frontend/.env.production` - Production environment variables
5. ✅ `deploy_frontend.ps1` - Script deploy otomatis

## 🚀 Cara Deploy

### Langkah 1: Deploy Backend Dulu

```powershell
# Deploy backend untuk mendapatkan URL
.\deploy.ps1
```

Output akan menampilkan URL backend, contoh:
```
https://salez-ai-backend-abc123-as.a.run.app
```

### Langkah 2: Update Environment Variables

Edit file `frontend/.env.production`:

```env
VITE_API_URL=https://salez-ai-backend-abc123-as.a.run.app
VITE_WS_URL=wss://salez-ai-backend-abc123-as.a.run.app/ws/chat
```

**Penting**: Ganti `https://` dengan `wss://` untuk WebSocket URL!

### Langkah 3: Deploy Frontend

```powershell
.\deploy_frontend.ps1
```

Script akan:
1. 📦 Build React app dengan Vite
2. 🐳 Containerize dengan nginx
3. 🚀 Deploy ke Cloud Run
4. 🔗 Tampilkan URL frontend

### Langkah 4: Akses Aplikasi

Buka URL yang ditampilkan di browser, contoh:
```
https://salez-ai-frontend-xyz789-as.a.run.app
```

## 🔧 Cara Kerja

### Dockerfile (Multi-stage Build)

```dockerfile
# Stage 1: Build React app
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build  # Menghasilkan folder dist/

# Stage 2: Serve dengan nginx
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 8080
CMD ["nginx", "-g", "daemon off;"]
```

**Keuntungan multi-stage:**
- Image final hanya ~25MB (nginx + static files)
- Tidak ada Node.js di production
- Build dependencies tidak ikut masuk container

### nginx.conf

```nginx
server {
    listen 8080;  # Cloud Run requirement
    root /usr/share/nginx/html;
    
    # SPA routing - redirect semua ke index.html
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # Cache static assets (JS, CSS, images)
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }
}
```

**Fitur:**
- ✅ SPA routing (React Router works)
- ✅ Gzip compression
- ✅ Cache static assets
- ✅ Security headers

## 🧪 Testing

### Test Lokal (Docker)

```powershell
# Build image
cd frontend
docker build -t salez-frontend .

# Run container
docker run -p 8080:8080 salez-frontend

# Akses di browser
# http://localhost:8080
```

### Test Production

```powershell
# Get frontend URL
$URL = gcloud run services describe salez-ai-frontend --region asia-southeast1 --format 'value(status.url)'

# Test dengan curl
curl $URL

# Test WebSocket (dengan wscat)
npm install -g wscat
wscat -c "wss://salez-ai-backend-abc123-as.a.run.app/ws/chat"
```

## 🔄 Update Frontend

Setelah deploy pertama, untuk update cukup:

```powershell
# Edit code di frontend/src/...
# Lalu deploy ulang
.\deploy_frontend.ps1
```

Cloud Run otomatis:
1. Build image baru
2. Deploy versi baru
3. Redirect traffic ke versi baru
4. Keep versi lama untuk rollback

## 💰 Estimasi Biaya

**Skenario**: 1000 page views/hari, 100ms response time

- **Requests**: 1000 req/hari × 30 hari = 30,000 req/bulan
- **CPU**: 100ms × 30,000 = 3,000 CPU-seconds
- **Memory**: 256MB × 3,000s = 768 GB-seconds
- **Estimasi**: **~$0.50 - $1/bulan** (dengan free tier)

**Free tier Cloud Run:**
- 2 juta requests/bulan
- 360,000 GB-seconds memory
- 180,000 vCPU-seconds

Frontend Anda kemungkinan **gratis** karena masih dalam free tier!

## 🛠️ Troubleshooting

### Error: "404 Not Found" saat refresh page

**Penyebab**: nginx tidak redirect ke index.html

**Solusi**: Pastikan `nginx.conf` punya:
```nginx
location / {
    try_files $uri $uri/ /index.html;
}
```

### Error: "WebSocket connection failed"

**Penyebab**: URL WebSocket salah atau CORS issue

**Solusi**:
1. Pastikan `VITE_WS_URL` pakai `wss://` (bukan `ws://`)
2. Cek backend CORS settings di `api/main.py`

### Error: "API request failed"

**Penyebab**: `VITE_API_URL` salah atau backend down

**Solusi**:
1. Cek `.env.production` sudah benar
2. Test backend: `curl https://backend-url/admin/products`
3. Rebuild frontend: `.\deploy_frontend.ps1`

## 📊 Monitoring

```powershell
# View logs
gcloud run services logs read salez-ai-frontend --region asia-southeast1 --limit 50

# Check metrics
gcloud run services describe salez-ai-frontend --region asia-southeast1

# List revisions
gcloud run revisions list --service salez-ai-frontend --region asia-southeast1
```

## 🔐 Security Best Practices

### 1. Environment Variables

**Jangan commit `.env.production`!** Sudah ada di `.gitignore`.

### 2. CORS Configuration

Backend sudah allow frontend domain:

```python
# api/main.py
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Production: ganti dengan frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
```

**Production**: Ganti `allow_origins=["*"]` dengan:
```python
allow_origins=[
    "https://salez-ai-frontend-xyz789-as.a.run.app"
]
```

### 3. Authentication (Optional)

Untuk production, tambahkan authentication:

```powershell
# Deploy dengan authentication
gcloud run deploy salez-ai-frontend `
  --no-allow-unauthenticated
```

User harus login dengan Google account untuk akses.

## 🎯 Production Checklist

- [ ] Backend sudah deployed
- [ ] `.env.production` sudah diupdate dengan backend URL
- [ ] Test lokal dengan Docker
- [ ] Deploy frontend: `.\deploy_frontend.ps1`
- [ ] Test di browser (chat, admin, WebSocket)
- [ ] Update CORS di backend dengan frontend URL
- [ ] Setup custom domain (optional)
- [ ] Enable Cloud CDN (optional)
- [ ] Setup monitoring & alerts

## 🌐 Custom Domain (Optional)

```powershell
# Map domain ke Cloud Run
gcloud run domain-mappings create `
  --service salez-ai-frontend `
  --domain app.yourdomain.com `
  --region asia-southeast1
```

Ikuti instruksi untuk update DNS records.

---

**Ringkasan Perintah:**

```powershell
# 1. Deploy backend
.\deploy.ps1

# 2. Update frontend/.env.production dengan backend URL

# 3. Deploy frontend
.\deploy_frontend.ps1

# 4. Akses aplikasi di browser!
```

Selamat! Aplikasi Anda sekarang fully deployed di Google Cloud Run! 🚀
