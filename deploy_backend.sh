#!/bin/bash

# Configuration
PROJECT_ID=$(gcloud config get-value project)
REGION="asia-southeast1"
SERVICE_NAME="salez-ai-backend"
IMAGE_NAME="gcr.io/$PROJECT_ID/$SERVICE_NAME"

# Check if .env exists
if [ ! -f backend/.env ]; then
    echo "Error: backend/.env file not found!"
    echo "Please create backend/.env with your configuration first."
    exit 1
fi

echo "Deploying to Project: $PROJECT_ID"
echo "Region: $REGION"

# 1. Build and Submit Container
echo "Building container image..."
cd backend
gcloud builds submit --tag $IMAGE_NAME
cd ..

# 2. Deploy to Cloud Run
echo "Deploying to Cloud Run..."
# Read .env and convert to comma-separated string for --set-env-vars
# Note: This is a simple parser, might need adjustment for complex values
ENV_VARS=$(grep -v '^#' backend/.env | xargs | sed 's/ /,/g')

gcloud run deploy $SERVICE_NAME \
  --image $IMAGE_NAME \
  --platform managed \
  --region $REGION \
  --allow-unauthenticated \
  --set-env-vars "$ENV_VARS"

echo "Deployment Complete!"
echo "Backend URL:"
gcloud run services describe $SERVICE_NAME --platform managed --region $REGION --format 'value(status.url)'
