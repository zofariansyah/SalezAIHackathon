import os
import vertexai
from vertexai.language_models import TextEmbeddingModel
from google.cloud import storage
import asyncpg
from pgvector.asyncpg import register_vector
from typing import List, Dict

# Initialize Vertex AI
PROJECT_ID = os.getenv("GOOGLE_CLOUD_PROJECT")
LOCATION = "asia-southeast1"
if PROJECT_ID:
    vertexai.init(project=PROJECT_ID, location=LOCATION)

async def get_db_connection():
    conn = await asyncpg.connect(
        user=os.getenv("DB_USER", "postgres"),
        password=os.getenv("DB_PASSWORD", "password"),
        database=os.getenv("DB_NAME", "salez_db"),
        host=os.getenv("DB_HOST", "127.0.0.1"),
        port=os.getenv("DB_PORT", 5432),
    )
    await register_vector(conn)
    return conn

async def get_embedding(text: str) -> List[float]:
    model = TextEmbeddingModel.from_pretrained("text-embedding-004")
    embeddings = model.get_embeddings([text])
    return embeddings[0].values

async def retrieve_documents(query: str) -> List[Dict[str, str]]:
    """
    Retrieves relevant documents based on the query using pgvector.
    """
    print(f"Searching knowledge base for: {query}")
    try:
        query_embedding = await get_embedding(query)
        
        conn = await get_db_connection()
        try:
            # Assumes table 'documents' and 'vectors' exist as per architecture
            # Simplified query for demonstration
            rows = await conn.fetch(
                """
                SELECT d.content, d.source, 1 - (v.embedding <=> $1) as similarity
                FROM vectors v
                JOIN documents d ON v.doc_id = d.id
                ORDER BY v.embedding <=> $1
                LIMIT 3
                """,
                query_embedding
            )
            return [{"content": row["content"], "source": row["source"]} for row in rows]
        finally:
            await conn.close()
    except Exception as e:
        print(f"Error in retrieve_documents: {e}")
        return []

async def upload_knowledge(file_content: bytes, filename: str):
    """
    Uploads a file to Cloud Storage and processes it for RAG.
    """
    print(f"Uploading and processing {filename}...")
    bucket_name = os.getenv("GCS_BUCKET_NAME")
    
    # 1. Upload to GCS
    if bucket_name:
        try:
            storage_client = storage.Client()
            bucket = storage_client.bucket(bucket_name)
            blob = bucket.blob(filename)
            blob.upload_from_string(file_content)
            print(f"Uploaded {filename} to GCS.")
        except Exception as e:
            print(f"Error uploading to GCS: {e}")
    
    # 2. Extract text (Simplified: assuming text file or simple PDF extraction)
    # For real PDF, use pypdf or Document AI
    text_content = ""
    try:
        # Simple fallback for text files
        text_content = file_content.decode("utf-8")
    except:
        text_content = f"Content of {filename} (extraction failed or binary)"

    # 3. Generate embeddings
    try:
        embedding = await get_embedding(text_content[:2000]) # Limit context for demo
        
        # 4. Store in Cloud SQL
        conn = await get_db_connection()
        try:
            # Create tables if not exist (for demo convenience)
            await conn.execute("""
                CREATE TABLE IF NOT EXISTS documents (
                    id SERIAL PRIMARY KEY,
                    content TEXT,
                    source TEXT
                );
                CREATE TABLE IF NOT EXISTS vectors (
                    id SERIAL PRIMARY KEY,
                    doc_id INT REFERENCES documents(id),
                    embedding VECTOR(768)
                );
            """)
            
            doc_id = await conn.fetchval(
                "INSERT INTO documents (content, source) VALUES ($1, $2) RETURNING id",
                text_content, filename
            )
            
            await conn.execute(
                "INSERT INTO vectors (doc_id, embedding) VALUES ($1, $2)",
                doc_id, embedding
            )
            return {"status": "success", "message": f"File {filename} processed and indexed."}
        finally:
            await conn.close()
    except Exception as e:
        print(f"Error processing RAG: {e}")
        return {"status": "error", "message": str(e)}
