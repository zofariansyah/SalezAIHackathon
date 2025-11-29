# WebSocket Support di Google Cloud Run

## ✅ Jawaban: Ya, WebSocket Fully Supported!

Google Cloud Run **mendukung WebSocket secara native** sejak 2021. Tidak perlu konfigurasi khusus!

## Cara Kerja WebSocket di Cloud Run

### 1. **Automatic Upgrade**
Cloud Run secara otomatis mendeteksi WebSocket upgrade request:
```
GET /ws/chat HTTP/1.1
Upgrade: websocket
Connection: Upgrade
```

### 2. **Long-lived Connections**
- **Timeout**: Default 60 menit (bisa extend sampai 60 menit)
- **Idle Timeout**: 10 menit tanpa data
- **Keep-alive**: Kirim ping/pong untuk maintain connection

### 3. **Scaling Behavior**
- Setiap WebSocket connection = 1 concurrent request
- Cloud Run auto-scale berdasarkan jumlah active connections
- **Min instances**: Set ke 1 untuk production (avoid cold start)

## Konfigurasi untuk Production

### Backend (FastAPI)

Tidak perlu perubahan! Code WebSocket Anda sudah compatible:

```python
# api/websocket.py - Sudah OK!
@app.websocket("/ws/chat")
async def websocket_chat(websocket: WebSocket):
    await websocket.accept()
    # ... rest of code
```

### Deploy Command

```bash
gcloud run deploy salez-ai-backend \
  --image gcr.io/testgcpai/salez-ai-backend \
  --region asia-southeast1 \
  --timeout 3600 \          # 60 minutes (max for WebSocket)
  --min-instances 1 \       # Avoid cold start
  --max-instances 10 \
  --allow-unauthenticated
```

### Frontend Configuration

**Development (`.env`):**
```env
VITE_API_URL=http://localhost:8080
VITE_WS_URL=ws://localhost:8080/ws/chat
```

**Production (`.env.production`):**
```env
VITE_API_URL=https://salez-ai-backend-abc123-as.a.run.app
VITE_WS_URL=wss://salez-ai-backend-abc123-as.a.run.app/ws/chat
```

**Note**: Gunakan `wss://` (WebSocket Secure) untuk HTTPS endpoints!

## Testing WebSocket di Cloud Run

### 1. Deploy Backend
```bash
.\deploy.ps1
```

### 2. Get Service URL
```bash
$URL = gcloud run services describe salez-ai-backend --region asia-southeast1 --format 'value(status.url)'
Write-Host "Backend URL: $URL"
```

### 3. Test WebSocket Connection

**PowerShell:**
```powershell
# Install wscat if needed
npm install -g wscat

# Test connection
wscat -c "wss://salez-ai-backend-abc123-as.a.run.app/ws/chat"

# Send test message
> {"message": "Hello"}
```

**Browser Console:**
```javascript
const ws = new WebSocket('wss://salez-ai-backend-abc123-as.a.run.app/ws/chat');
ws.onopen = () => console.log('Connected!');
ws.onmessage = (e) => console.log('Received:', e.data);
ws.send(JSON.stringify({message: 'Test'}));
```

## Best Practices untuk Production

### 1. **Connection Management**

```javascript
// Auto-reconnect logic (sudah ada di ChatPage.jsx)
const connectWebSocket = () => {
  const wsUrl = import.meta.env.VITE_WS_URL;
  websocket = new WebSocket(wsUrl);
  
  websocket.onclose = () => {
    // Reconnect after 3 seconds
    setTimeout(connectWebSocket, 3000);
  };
};
```

### 2. **Heartbeat/Ping-Pong**

Tambahkan di backend untuk avoid idle timeout:

```python
import asyncio

@app.websocket("/ws/chat")
async def websocket_chat(websocket: WebSocket):
    await websocket.accept()
    
    # Heartbeat task
    async def send_ping():
        while True:
            try:
                await websocket.send_json({"type": "ping"})
                await asyncio.sleep(30)  # Every 30 seconds
            except:
                break
    
    ping_task = asyncio.create_task(send_ping())
    
    try:
        # ... your message handling code
    finally:
        ping_task.cancel()
```

### 3. **Error Handling**

```javascript
// Frontend
websocket.onerror = (error) => {
  console.error('WebSocket error:', error);
  // Show user-friendly message
  setConnectionStatus('error');
};

websocket.onclose = (event) => {
  if (event.code !== 1000) {
    // Abnormal closure
    console.warn('Connection closed abnormally:', event.code);
  }
};
```

### 4. **Set Min Instances**

Untuk production, set `--min-instances 1` agar:
- Tidak ada cold start delay
- WebSocket connection langsung tersedia
- Better user experience

**Trade-off**: Biaya sedikit lebih tinggi (always-on instance)

## Monitoring WebSocket

### Cloud Run Logs

```bash
# View real-time logs
gcloud run services logs tail salez-ai-backend --region asia-southeast1

# Filter WebSocket logs
gcloud run services logs read salez-ai-backend \
  --region asia-southeast1 \
  --filter="textPayload:WebSocket"
```

### Metrics

```bash
# Check concurrent connections
gcloud monitoring time-series list \
  --filter='metric.type="run.googleapis.com/request_count"'
```

## Troubleshooting

### Issue: "WebSocket connection failed"

**Cause**: HTTPS/WSS mismatch

**Solution**:
```javascript
// Auto-detect protocol
const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
const wsUrl = `${protocol}//${window.location.host}/ws/chat`;
```

### Issue: "Connection timeout after 10 minutes"

**Cause**: No data sent (idle timeout)

**Solution**: Implement ping/pong heartbeat (see above)

### Issue: "Cold start delay"

**Cause**: `min-instances = 0`

**Solution**: Set `--min-instances 1` untuk production

## Cost Estimation

**Scenario**: 100 concurrent WebSocket connections, 30 min average duration

- **CPU**: 1 vCPU
- **Memory**: 1 GB
- **Requests**: 100 concurrent * 30 min = 50 request-hours/day
- **Estimated Cost**: ~$5-10/month (with min-instances=0)
- **With min-instances=1**: ~$20-30/month (always-on)

## Summary

✅ **WebSocket works out-of-the-box di Cloud Run**
✅ **No special configuration needed**
✅ **Use `wss://` for production (HTTPS)**
✅ **Set `--timeout 3600` for long connections**
✅ **Set `--min-instances 1` for better UX**
✅ **Implement heartbeat to avoid idle timeout**

Your current code is already production-ready! 🚀
