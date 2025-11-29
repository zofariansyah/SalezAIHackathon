# Salez AI - Enterprise Agentic Assistant

Salez AI is an AI Sales Assistant powered by Google Vertex AI, Cloud Run, and Cloud SQL (pgvector). It combines RAG (Retrieval Augmented Generation) with agentic capabilities to check stock, prices, and answer policy questions.

## Architecture

- **Frontend**: React + Vite (Glassmorphism UI)
- **Backend**: Python FastAPI + Google Vertex AI
- **Database**: Cloud SQL PostgreSQL + pgvector (Mocked for local dev)
- **Deployment**: Google Cloud Run

## Prerequisites

- Python 3.11+
- Node.js 20+
- Google Cloud Project with Vertex AI API enabled

## Setup & Running

### Backend

1. Navigate to `backend`:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the server:
   ```bash
   uvicorn api.main:app --reload --port 8080
   ```

4. **(Optional) Connect to Cloud SQL:**
   If using real Cloud SQL, run the Auth Proxy:
   ```bash
   ./cloud-sql-proxy --address 0.0.0.0 --port 5432 testgcpai:asia-southeast1:salez-db-instance
   ```

   If using local Cloud SQL, run the Auth Proxy:
   ```bash
   ./cloud-sql-proxy --address 0.0.0.0 --port 5432 testgcpai:asia-southeast1:salez-db-instance
   ```   
   ```bash
   .\cloud-sql-proxy.exe testgcpai:asia-southeast1:salez-db-instance
   ```

### Frontend

1. Navigate to `frontend`:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the dev server:
   ```bash
   npm run dev
   ```

## Features

- **Chat Agent**: Ask about stock, prices, or company policies.
- **RAG**: Upload PDFs to the knowledge base (mocked).
- **Reasoning Trace**: View the agent's thought process.

## Deployment to Cloud Run

```bash
# Build and submit
gcloud builds submit --tag gcr.io/PROJECT_ID/salez-ai

# Deploy
gcloud run deploy salez-ai \
  --image gcr.io/PROJECT_ID/salez-ai \
  --platform managed \
  --region asia-southeast1 \
  --allow-unauthenticated
```
