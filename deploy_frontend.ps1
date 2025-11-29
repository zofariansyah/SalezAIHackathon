# deploy_frontend.ps1 - Deploy Frontend ke Cloud Run

$PROJECT_ID = "testgcpai"
$REGION     = "asia-southeast1"
$SERVICE    = "salez-ai-frontend"
$IMAGE      = "gcr.io/$PROJECT_ID/$SERVICE"

Write-Host "Deploying Salez AI Frontend to Cloud Run..." -ForegroundColor Cyan
Write-Host "Project: $PROJECT_ID" -ForegroundColor Yellow
Write-Host "Region : $REGION" -ForegroundColor Yellow

# Step 1: Build container image
Write-Host "`nBuilding frontend container image..." -ForegroundColor Green
Set-Location frontend
gcloud builds submit --tag $IMAGE

if ($LASTEXITCODE -ne 0) {
    Write-Host "Build failed!" -ForegroundColor Red
    exit 1
}

Set-Location ..

# Step 2: Deploy to Cloud Run
Write-Host "`nDeploying frontend to Cloud Run..." -ForegroundColor Green

gcloud run deploy $SERVICE `
  --image $IMAGE `
  --platform managed `
  --region $REGION `
  --allow-unauthenticated `
  --memory 256Mi `
  --cpu 1 `
  --max-instances 10 `
  --min-instances 0

if ($LASTEXITCODE -ne 0) {
    Write-Host "Deployment failed!" -ForegroundColor Red
    exit 1
}

# Step 3: Get service URL
Write-Host "`nFrontend deployment complete!" -ForegroundColor Green
$URL = gcloud run services describe $SERVICE --region $REGION --format 'value(status.url)'

Write-Host "`nFrontend URL: $URL" -ForegroundColor Cyan
Write-Host "`nNext steps:" -ForegroundColor Yellow
Write-Host "1. Open browser to $URL"
Write-Host "2. Test chat and admin features"
Write-Host "3. Verify WebSocket connection"
