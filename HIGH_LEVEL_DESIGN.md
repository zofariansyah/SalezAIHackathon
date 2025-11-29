# High-Level Design - Salez AI

## Architecture Overview

Salez AI is built on a **microservices architecture** leveraging Google Cloud Platform services for scalability and reliability.

```
User Interface (React + WebSocket)
          ↓
FastAPI Backend + Google ADK
          ↓
    ┌─────┴─────┐
    ↓           ↓
Cloud SQL    Vertex AI
(Products)   (RAG + Gemini)
```

## Main Components

### 1. **Frontend Layer**
- **Technology**: React 18 + Vite + WebSocket
- **Features**: 
  - Real-time chat interface with streaming AI responses
  - Admin dashboard for product/promotion CRUD
  - Knowledge base document upload
- **Communication**: WebSocket for bidirectional streaming, REST API for admin operations

### 2. **Backend API Layer**
- **Technology**: Python FastAPI + Google Agent Development Kit (ADK)
- **Responsibilities**:
  - WebSocket endpoint (`/ws/chat`) for real-time agent communication
  - RESTful endpoints (`/admin/*`) for data management
  - Session management and request routing
- **Key Feature**: Async processing for concurrent user sessions

### 3. **AI Agent Layer**
- **Model**: Google Gemini 2.0 Flash via Vertex AI
- **Framework**: Google ADK (Agent Development Kit)
- **Tools Integrated**:
  - `get_product`: Search products by name
  - `get_stock`: Real-time inventory check
  - `get_price`: Current pricing lookup
  - `lookup_promo`: Active promotions by category
  - `search_knowledge`: RAG-powered policy search
- **Capabilities**: Multi-turn conversations, tool chaining, streaming responses

### 4. **Data Layer**
- **Structured Data**: Cloud SQL PostgreSQL
  - `products` table: Product catalog (ID, name, price, stock, category)
  - `promotions` table: Marketing campaigns (category, text, active status)
- **Unstructured Data**: Vertex AI RAG Corpus
  - Company policies, FAQs, SOPs stored in Google Cloud Storage
  - Automatic embedding and semantic search

### 5. **Infrastructure**
- **Deployment**: Google Cloud Run (containerized backend)
- **Database Proxy**: Cloud SQL Auth Proxy for secure connections
- **Storage**: Google Cloud Storage for RAG documents

## Architectural Flow

### User Query Flow
1. **User sends message** → Frontend WebSocket connection
2. **Backend receives** → Creates/retrieves session via ADK
3. **Agent processes** → Gemini 2.0 analyzes query and selects appropriate tool(s)
4. **Tool execution**:
   - SQL tools query Cloud SQL for real-time data
   - RAG tool searches Vertex AI corpus for knowledge
5. **Response streaming** → Backend streams chunks via WebSocket → Frontend displays incrementally
6. **Session persistence** → Conversation context maintained for follow-up questions

### Admin Data Update Flow
1. **Admin updates data** → Frontend sends REST API request
2. **Backend validates** → Executes SQL INSERT/UPDATE/DELETE
3. **Cloud SQL updated** → Changes immediately available
4. **Agent queries** → Next user query retrieves updated data

## Key Design Decisions

✅ **WebSocket over REST**: Enables real-time streaming for better UX
✅ **Hybrid Data Sources**: SQL for structured, RAG for unstructured knowledge
✅ **Tool-based Architecture**: Modular, extensible agent capabilities
✅ **Cloud-Native**: Scalable, managed services (Cloud Run, Cloud SQL, Vertex AI)
✅ **Async Processing**: Non-blocking I/O for high concurrency

## Scalability Considerations

- **Horizontal Scaling**: Cloud Run auto-scales based on traffic
- **Database Connection Pooling**: asyncpg handles concurrent connections efficiently
- **Stateless Backend**: Session data managed by ADK, enables multi-instance deployment
- **CDN-Ready Frontend**: Static assets can be served via Cloud CDN
