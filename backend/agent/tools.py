import os
import asyncpg
from typing import Dict, Any

async def get_db_connection():
    """Get database connection"""
    conn = await asyncpg.connect(
        user=os.getenv("DB_USER", "postgres"),
        password=os.getenv("DB_PASSWORD", "password"),
        database=os.getenv("DB_NAME", "salez_db"),
        host=os.getenv("DB_HOST", "127.0.0.1"),
        port=int(os.getenv("DB_PORT", 5432)),
    )
    return conn

def get_product(name: str) -> Dict[str, Any]:
    """Retrieves product details by name from Cloud SQL."""
    import asyncio
    try:
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        
        async def _get():
            conn = await get_db_connection()
            try:
                row = await conn.fetchrow(
                    "SELECT id, name, price, stock, category FROM products WHERE LOWER(name) LIKE LOWER($1) LIMIT 1",
                    f"%{name}%"
                )
                if row:
                    return {
                        "id": row["id"],
                        "name": row["name"],
                        "price": row["price"],
                        "stock": row["stock"],
                        "category": row["category"]
                    }
                return {"error": "Product not found"}
            finally:
                await conn.close()
        
        result = loop.run_until_complete(_get())
        loop.close()
        return result
    except Exception as e:
        return {"error": f"Database error: {str(e)}"}

def get_stock(product_id: str) -> Dict[str, Any]:
    """Retrieves stock level for a product from Cloud SQL."""
    import asyncio
    try:
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        
        async def _get():
            conn = await get_db_connection()
            try:
                row = await conn.fetchrow(
                    "SELECT stock FROM products WHERE id = $1",
                    product_id
                )
                if row:
                    return {"product_id": product_id, "stock": row["stock"]}
                return {"error": "Product ID not found"}
            finally:
                await conn.close()
        
        result = loop.run_until_complete(_get())
        loop.close()
        return result
    except Exception as e:
        return {"error": f"Database error: {str(e)}"}

def get_price(product_id: str) -> Dict[str, Any]:
    """Retrieves price for a product from Cloud SQL."""
    import asyncio
    try:
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        
        async def _get():
            conn = await get_db_connection()
            try:
                row = await conn.fetchrow(
                    "SELECT price FROM products WHERE id = $1",
                    product_id
                )
                if row:
                    return {"product_id": product_id, "price": row["price"]}
                return {"error": "Product ID not found"}
            finally:
                await conn.close()
        
        result = loop.run_until_complete(_get())
        loop.close()
        return result
    except Exception as e:
        return {"error": f"Database error: {str(e)}"}


def lookup_promo(category: str) -> str:
    """Looks up active promotions for a category from Cloud SQL."""
    import asyncio
    try:
        loop = asyncio.new_event_loop()
        asyncio.set_event_loop(loop)
        
        async def _get():
            conn = await get_db_connection()
            try:
                row = await conn.fetchrow(
                    "SELECT promo_text FROM promotions WHERE LOWER(category) = LOWER($1) AND active = true LIMIT 1",
                    category
                )
                if row:
                    return row["promo_text"]
                return "Tidak ada promo saat ini."
            finally:
                await conn.close()
        
        result = loop.run_until_complete(_get())
        loop.close()
        return result
    except Exception as e:
        return f"Tidak ada promo saat ini. (DB Error: {str(e)})"

# search_knowledge is now handled by Vertex AI RAG Retrieval Tool directly in salez_agent.py

