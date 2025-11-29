#!/bin/bash

# Configuration
PROJECT_ID="your-project-id"
REGION="asia-southeast1"
DB_INSTANCE_NAME="salez-db-instance"
DB_NAME="salez_db"
DB_USER="postgres"
DB_PASS="password" # Change this!
BUCKET_NAME="salez-knowledge-base"

# 1. Enable APIs
echo "Enabling APIs..."
gcloud services enable \
  aiplatform.googleapis.com \
  sqladmin.googleapis.com \
  storage.googleapis.com \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  secretmanager.googleapis.com \
  --project $PROJECT_ID

# 2. Create Cloud Storage Bucket
echo "Creating GCS Bucket..."
gcloud storage buckets create gs://$BUCKET_NAME --location=$REGION --project=$PROJECT_ID

# 3. Create Cloud SQL Instance
echo "Creating Cloud SQL Instance (this may take a few minutes)..."
gcloud sql instances create $DB_INSTANCE_NAME \
  --database-version=POSTGRES_15 \
  --tier=db-f1-micro \
  --region=$REGION \
  --project=$PROJECT_ID \
  --root-password=$DB_PASS

# 4. Create Database
echo "Creating Database..."
gcloud sql databases create $DB_NAME --instance=$DB_INSTANCE_NAME --project=$PROJECT_ID

# 5. Enable pgvector extension
echo "Enabling pgvector extension..."
# We need to connect to the DB to do this. 
# For simplicity in this script, we'll use gcloud sql connect (requires Cloud SQL Auth Proxy installed or running in Cloud Shell)
# Alternatively, the application code can enable it if it has superuser privileges, but better to do it here.

echo "IMPORTANT: You must manually enable pgvector on your database."
echo "Run the following command after installing Cloud SQL Auth Proxy or from Cloud Shell:"
echo "gcloud sql connect $DB_INSTANCE_NAME --user=postgres --quiet"
echo "Then inside psql run: CREATE EXTENSION IF NOT EXISTS vector;"

# 6. Output .env configuration
echo "Setup complete!"
echo "Update your backend/.env file with:"
echo "GOOGLE_CLOUD_PROJECT=$PROJECT_ID"
echo "DB_HOST=127.0.0.1 (Use Cloud SQL Auth Proxy locally)"
echo "DB_NAME=$DB_NAME"
echo "DB_USER=$DB_USER"
echo "DB_PASSWORD=$DB_PASS"
echo "GCS_BUCKET_NAME=$BUCKET_NAME"
