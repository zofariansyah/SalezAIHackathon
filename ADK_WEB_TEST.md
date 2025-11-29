# Testing Salez AI with ADK Web UI

## Quick Start

1. **Install google-adk** (jika belum):
   ```bash
   cd backend
   source venv/bin/activate
   pip install google-adk
   ```

2. **Jalankan ADK Web UI**:
   ```bash
   python test_adk_web.py
   ```

3. **Buka Browser**:
   - URL: `http://localhost:8000`
   - Anda akan melihat chat interface dari Google ADK

## Contoh Pertanyaan untuk Test:

1. **Cek Stok**:
   ```
   Cek stok Laptop X1
   ```

2. **Cek Harga**:
   ```
   Berapa harga Phone Y2?
   ```

3. **Cek Promo**:
   ```
   Ada promo untuk kategori electronics?
   ```

4. **Multi-step**:
   ```
   Saya mau beli laptop, cek stok dan harganya dong
   ```

## Fitur ADK Web UI:

- ✅ Chat interface yang interaktif
- ✅ Menampilkan tool calls (function calling trace)
- ✅ Real-time response dari Gemini
- ✅ Built-in debugging tools

## Troubleshooting:

Jika error "GOOGLE_CLOUD_PROJECT not set":
- Pastikan file `backend/.env` sudah ada dan berisi `GOOGLE_CLOUD_PROJECT=testgcpai`
