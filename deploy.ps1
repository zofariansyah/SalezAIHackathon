# deploy.ps1 - Deploy Salez AI Backend to Cloud Run

$PROJECT_ID = "testgcpai"
$REGION = "asia-southeast1"
$SERVICE = "salez-ai-backend"
$IMAGE = "gcr.io/$PROJECT_ID/$SERVICE"

Write-Host "🚀 Deploying Salez AI Backend to Cloud Run..." -ForegroundColor Cyan
Write-Host "Project: $PROJECT_ID" -ForegroundColor Yellow
Write-Host "Region: $REGION" -ForegroundColor Yellow

# Step 1: Build container image
Write-Host "`n📦 Building container image..." -ForegroundColor Green
Set-Location backend
gcloud builds submit --tag $IMAGE

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Build failed!" -ForegroundColor Red
    exit 1
}

Set-Location ..

# Step 2: Deploy to Cloud Run
Write-Host "`n🌐 Deploying to Cloud Run..." -ForegroundColor Green

# Build connection strings
$CLOUD_SQL_INSTANCE = "${PROJECT_ID}:${REGION}:salez-db-instance"
$DB_HOST_PATH = "/cloudsql/${PROJECT_ID}:${REGION}:salez-db-instance"

gcloud run deploy $SERVICE `
  --image $IMAGE `
  --platform managed `
  --region $REGION `
  --allow-unauthenticated `
  --add-cloudsql-instances $CLOUD_SQL_INSTANCE `
  --set-env-vars "GOOGLE_CLOUD_PROJECT=$PROJECT_ID,GOOGLE_CLOUD_LOCATION=us-central1,GOOGLE_GENAI_USE_VERTEXAI=true,DB_USER=postgres,DB_PASSWORD=wiarewonders,DB_NAME=salez_db,DB_HOST=$DB_HOST_PATH,DB_PORT=5432,GCS_BUCKET_NAME=salez-knowledge-base-bucket-salez-ai" `
  --memory 1Gi `
  --cpu 1 `
  --timeout 300 `
  --max-instances 10 `
  --min-instances 0

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Deployment failed!" -ForegroundColor Red
    exit 1
}

# Step 3: Get service URL
Write-Host "`n✅ Deployment complete!" -ForegroundColor Green
# deploy.ps1 - Deploy Salez AI Backend to Cloud Run

$PROJECT_ID = "testgcpai"
$REGION = "asia-southeast1"
$SERVICE = "salez-ai-backend"
$IMAGE = "gcr.io/$PROJECT_ID/$SERVICE"

Write-Host "🚀 Deploying Salez AI Backend to Cloud Run..." -ForegroundColor Cyan
Write-Host "Project: $PROJECT_ID" -ForegroundColor Yellow
Write-Host "Region: $REGION" -ForegroundColor Yellow

# Step 1: Build container image
Write-Host "`n📦 Building container image..." -ForegroundColor Green
Set-Location backend
gcloud builds submit --tag $IMAGE

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Build failed!" -ForegroundColor Red
    exit 1
}

Set-Location ..

# Step 2: Deploy to Cloud Run
Write-Host "`n🌐 Deploying to Cloud Run..." -ForegroundColor Green

# Build connection strings
$CLOUD_SQL_INSTANCE = "${PROJECT_ID}:${REGION}:salez-db-instance"
$DB_HOST_PATH = "/cloudsql/${PROJECT_ID}:${REGION}:salez-db-instance"

gcloud run deploy $SERVICE `
  --image $IMAGE `
  --platform managed `
  --region $REGION `
  --allow-unauthenticated `
  --add-cloudsql-instances $CLOUD_SQL_INSTANCE `
  --set-env-vars "GOOGLE_CLOUD_PROJECT=$PROJECT_ID,GOOGLE_CLOUD_LOCATION=us-central1,GOOGLE_GENAI_USE_VERTEXAI=true,DB_USER=postgres,DB_PASSWORD=wiarewonders,DB_NAME=salez_db,DB_HOST=$DB_HOST_PATH,DB_PORT=5432,GCS_BUCKET_NAME=salez-knowledge-base-bucket-salez-ai" `
  --memory 1Gi `
  --cpu 1 `
  --timeout 300 `
  --max-instances 10 `
  --min-instances 0

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Deployment failed!" -ForegroundColor Red
    exit 1
}

# Step 3: Get service URL
Write-Host "`n✅ Deployment complete!" -ForegroundColor Green
$URL = gcloud run services describe $SERVICE --region $REGION --format 'value(status.url)'
Write-Host "`n🔗 Backend URL: $URL" -ForegroundColor Cyan
Write-Host "`n📝 Next steps:" -ForegroundColor Yellow
$WS_URL = $URL.Replace('https://', '')
Write-Host "1. Update frontend WebSocket URL to: wss://$WS_URL/ws/chat"
Write-Host "2. Update frontend API URL to: $URL"
Write-Host "3. Test the deployment: curl $URL"
