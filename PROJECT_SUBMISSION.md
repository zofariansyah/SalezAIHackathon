# Salez AI - Agentic Sales Assistant with RAG

## Project Title
**Salez AI - Enterprise Agentic Sales Assistant**

## Application Use Case

Salez AI is an intelligent sales assistant designed for retail businesses to automate customer service interactions. The application combines **Retrieval-Augmented Generation (RAG)** with **agentic AI capabilities** to provide real-time, accurate responses about product availability, pricing, promotions, and company policies.

**Core Purpose:**
- **Real-time Product Queries**: Check stock levels, prices, and product details from a live database
- **Policy & FAQ Assistance**: Answer customer questions about return policies, warranties, and SOPs using RAG-powered knowledge base
- **Promotion Management**: Inform customers about active promotions and special offers
- **Multilingual Support**: Responds in Bahasa Indonesia for local market relevance

**Target Users:**
- Retail businesses with large product catalogs
- E-commerce platforms requiring 24/7 customer support
- Sales teams needing quick access to product information and company policies

## High-Level Design

### Architecture Overview

```
┌─────────────────┐         ┌──────────────────┐         ┌─────────────────┐
│   React Frontend│◄───────►│  FastAPI Backend │◄───────►│  Vertex AI      │
│   (Vite + WS)   │         │  (WebSocket API) │         │  Gemini 2.0     │
└─────────────────┘         └──────────────────┘         └─────────────────┘
                                     │                            │
                                     ▼                            ▼
                            ┌──────────────────┐         ┌─────────────────┐
                            │  Cloud SQL       │         │  Vertex AI RAG  │
                            │  (PostgreSQL)    │         │  Corpus         │
                            └──────────────────┘         └─────────────────┘
```

### Main Components

1. **Frontend (React + WebSocket)**
   - Real-time chat interface with streaming responses
   - Admin Dashboard for CRUD operations (Products, Promotions)
   - Knowledge Base upload interface
   - Modern glassmorphism UI design

2. **Backend (FastAPI + Google ADK)**
   - WebSocket endpoint for real-time agent communication
   - RESTful API for admin operations
   - Google Agent Development Kit (ADK) integration
   - Session management with InMemorySessionService

3. **AI Agent (Gemini 2.0 Flash + Tools)**
   - **Tools Available:**
     - `get_product`: Search products by name
     - `get_stock`: Check real-time stock levels
     - `get_price`: Retrieve current pricing
     - `lookup_promo`: Find active promotions by category
     - `search_knowledge`: RAG-powered policy/FAQ search
   - Streaming responses with reasoning traces
   - Context-aware conversation handling

4. **Database Layer (Cloud SQL PostgreSQL)**
   - `products` table: Product catalog with stock/price
   - `promotions` table: Active marketing campaigns
   - Cloud SQL Auth Proxy for secure local development

5. **Knowledge Base (Vertex AI RAG)**
   - Document corpus stored in Google Cloud Storage
   - Automatic chunking and embedding
   - Semantic search for unstructured company knowledge

### Data Flow

1. **User Query** → Frontend WebSocket → Backend
2. **Backend** → ADK Agent (Gemini 2.0) → Tool Selection
3. **Tool Execution:**
   - SQL Tools → Cloud SQL (real-time data)
   - RAG Tool → Vertex AI RAG Corpus (knowledge base)
4. **Response Streaming** → Backend → WebSocket → Frontend
5. **Admin Updates** → REST API → Cloud SQL → Immediate availability to Agent

## Sample Dataset / Artifacts Description

### 1. Product Catalog (`products` table)
Sample data representing a retail electronics and clothing store:

| ID | Name | Price (IDR) | Stock | Category |
|---|---|---|---|---|
| laptop_x1 | Laptop X1 | 15,000,000 | 10 | electronics |
| phone_y2 | Phone Y2 | 8,000,000 | 25 | electronics |
| shirt_z3 | Shirt Z3 | 150,000 | 100 | clothing |
| laptop_pro | Laptop Pro Max | 25,000,000 | 5 | electronics |
| headphone_a1 | Wireless Headphone A1 | 1,500,000 | 50 | electronics |

**Purpose**: Demonstrates real-time inventory management and dynamic pricing queries.

### 2. Promotions (`promotions` table)
Sample marketing campaigns:

| Category | Promo Text | Active |
|---|---|---|
| electronics | Diskon 10% untuk pembelian di atas 10 juta | ✅ |
| clothing | Beli 2 gratis 1 | ✅ |

**Purpose**: Shows how the agent can inform customers about ongoing promotions.

### 3. Knowledge Base Documents (RAG Corpus)
Sample documents uploaded to Vertex AI RAG:

- **Return Policy PDF**: Company policy on product returns and refunds
- **Warranty Information**: Warranty terms for different product categories
- **FAQ Document**: Common customer questions and answers
- **SOP Manual**: Standard operating procedures for sales team

**Purpose**: Enables the agent to answer complex policy questions that cannot be stored in structured databases.

### 4. Environment Configuration (`.env`)
```
GOOGLE_CLOUD_PROJECT=testgcpai
GOOGLE_CLOUD_LOCATION=us-central1
GOOGLE_GENAI_USE_VERTEXAI=true
DB_HOST=127.0.0.1
DB_PORT=5432
DB_NAME=salez_db
GCS_BUCKET_NAME=salez-knowledge-base-bucket
```

**Purpose**: Demonstrates integration with Google Cloud services (Vertex AI, Cloud SQL, GCS).

## Upload Artifacts

### Code Repository Structure
```
SalezAIHackathon/
├── backend/
│   ├── agent/
│   │   ├── salez_adk_agent.py    # ADK Agent with Gemini 2.0
│   │   ├── tools.py               # Database tools
│   │   └── rag.py                 # RAG integration
│   ├── api/
│   │   ├── main.py                # FastAPI app
│   │   ├── websocket.py           # WebSocket endpoint
│   │   └── admin.py               # Admin CRUD API
│   ├── init_db.sql                # Database schema
│   └── requirements.txt           # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── ChatPage.jsx       # Chat interface
│   │   │   └── AdminPage.jsx      # Admin dashboard
│   │   └── components/
│   │       └── Sidebar.jsx        # Navigation
│   └── package.json               # Node dependencies
└── README.md                      # Setup instructions
```

### Key Technologies
- **AI/ML**: Google Vertex AI (Gemini 2.0 Flash), Google ADK, Vertex AI RAG
- **Backend**: Python 3.11, FastAPI, asyncpg, WebSocket
- **Frontend**: React 18, Vite, Axios, Lucide Icons, Framer Motion
- **Database**: Cloud SQL PostgreSQL
- **Deployment**: Google Cloud Run (containerized)
- **Storage**: Google Cloud Storage (RAG documents)

### Deployment Artifacts
- `Dockerfile` (backend containerization)
- `deploy_backend.sh` (Cloud Run deployment script)
- `cloud-sql-proxy.exe` (local development proxy)

## Demo Scenarios

1. **Stock Check**: "Apakah ada stok Laptop X1?"
   - Agent uses `get_product` → `get_stock` → Returns real-time stock level

2. **Pricing Query**: "Berapa harga Wireless Headphone A1?"
   - Agent uses `get_product` → `get_price` → Returns current price

3. **Promotion Inquiry**: "Ada promo apa untuk elektronik?"
   - Agent uses `lookup_promo` → Returns active electronics promotions

4. **Policy Question**: "Bagaimana cara retur barang?"
   - Agent uses `search_knowledge` → RAG retrieves return policy from PDF

5. **Admin Update**: Admin adds new product via dashboard
   - Immediately queryable by agent in next conversation

## Innovation Highlights

✨ **Real-time Streaming**: WebSocket-based streaming responses for better UX
✨ **Hybrid Data Sources**: Combines structured (SQL) and unstructured (RAG) data
✨ **Admin-Friendly**: No-code dashboard for non-technical users to manage data
✨ **Production-Ready**: Cloud SQL, Cloud Run deployment, proper error handling
✨ **Bilingual**: Responds in Bahasa Indonesia for local market
