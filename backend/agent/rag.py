import os
import vertexai
from vertexai.preview import rag
from google.cloud import storage
from typing import List, Dict, Any

# Initialize Vertex AI
PROJECT_ID = os.getenv("GOOGLE_CLOUD_PROJECT")
LOCATION = "asia-southeast1"

def _ensure_vertexai_init():
    """Lazy init for Vertex AI"""
    if PROJECT_ID and not hasattr(_ensure_vertexai_init, '_initialized'):
        vertexai.init(project=PROJECT_ID, location=LOCATION)
        _ensure_vertexai_init._initialized = True


async def get_or_create_corpus(display_name: str = "salez-knowledge-base"):
    """
    Gets an existing RAG corpus or creates a new one.
    """
    _ensure_vertexai_init()
    corpora = rag.list_corpora()
    for corpus in corpora:
        if corpus.display_name == display_name:
            print(f"Found existing corpus: {corpus.name}")
            return corpus.name
            
    print(f"Creating new corpus: {display_name}")
    corpus = rag.create_corpus(display_name=display_name)
    return corpus.name

async def upload_knowledge(file_content: bytes, filename: str):
    """
    Uploads a file to Cloud Storage and imports it into the Vertex AI RAG Corpus.
    """
    print(f"Uploading and processing {filename}...")
    bucket_name = os.getenv("GCS_BUCKET_NAME")
    
    if not bucket_name:
        return {"status": "error", "message": "GCS_BUCKET_NAME not set in .env"}

    # 1. Upload to GCS
    try:
        storage_client = storage.Client()
        bucket = storage_client.bucket(bucket_name)
        blob = bucket.blob(filename)
        blob.upload_from_string(file_content)
        gcs_uri = f"gs://{bucket_name}/{filename}"
        print(f"Uploaded {filename} to {gcs_uri}")
    except Exception as e:
        print(f"Error uploading to GCS: {e}")
        return {"status": "error", "message": f"GCS Upload failed: {str(e)}"}

    # 2. Import to Vertex AI RAG Corpus
    try:
        corpus_name = await get_or_create_corpus()
        
        # Import file from GCS
        rag.import_files(
            corpus_name=corpus_name,
            paths=[gcs_uri],
            chunk_size=512,  # Optional
            chunk_overlap=100 # Optional
        )
        
        return {"status": "success", "message": f"File {filename} imported to RAG Corpus {corpus_name}."}
    except Exception as e:
        print(f"Error importing to RAG Corpus: {e}")
        return {"status": "error", "message": f"RAG Import failed: {str(e)}"}

def get_rag_corpus_resource():
    """
    Helper to get the corpus resource name for the agent.
    This is synchronous because it might be called during agent init.
    """
    try:
        _ensure_vertexai_init()
        # In a real app, you might cache this ID
        corpora = rag.list_corpora()
        for corpus in corpora:
            if corpus.display_name == "salez-knowledge-base":
                return corpus.name
    except Exception as e:
        print(f"Error accessing RAG corpus: {e}")
    return None


