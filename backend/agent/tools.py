import random
from typing import List, Dict, Any

# Mock database for products
PRODUCTS = {
    "laptop_x1": {"name": "Laptop X1", "price": 15000000, "stock": 10, "category": "electronics"},
    "phone_y2": {"name": "Phone Y2", "price": 8000000, "stock": 25, "category": "electronics"},
    "shirt_z3": {"name": "Shirt Z3", "price": 150000, "stock": 100, "category": "clothing"},
}

PROMOS = {
    "electronics": "Diskon 10% untuk pembelian di atas 10 juta.",
    "clothing": "Beli 2 gratis 1.",
}

def get_product(name: str) -> Dict[str, Any]:
    """Retrieves product details by name."""
    # Simple fuzzy search mock
    for pid, p in PRODUCTS.items():
        if name.lower() in p["name"].lower():
            return {"id": pid, **p}
    return {"error": "Product not found"}

def get_stock(product_id: str) -> Dict[str, Any]:
    """Retrieves stock level for a product."""
    if product_id in PRODUCTS:
        return {"product_id": product_id, "stock": PRODUCTS[product_id]["stock"]}
    return {"error": "Product ID not found"}

def get_price(product_id: str) -> Dict[str, Any]:
    """Retrieves price for a product."""
    if product_id in PRODUCTS:
        return {"product_id": product_id, "price": PRODUCTS[product_id]["price"]}
    return {"error": "Product ID not found"}

def lookup_promo(category: str) -> str:
    """Looks up active promotions for a category."""
    return PROMOS.get(category.lower(), "Tidak ada promo saat ini.")

async def search_knowledge(query: str) -> str:
    """Searches the knowledge base using RAG."""
    # This will be connected to the RAG module
    from .rag import retrieve_documents
    results = await retrieve_documents(query)
    if not results:
        return "Tidak ada informasi relevan ditemukan di knowledge base."
    return "\n\n".join([doc['content'] for doc in results])
