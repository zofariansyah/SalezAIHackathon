from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import List, Optional
import asyncpg
import os
from dotenv import load_dotenv

load_dotenv()

router = APIRouter(prefix="/admin", tags=["admin"])

# Database connection dependency
async def get_db_connection():
    conn = await asyncpg.connect(
        user=os.getenv("DB_USER", "postgres"),
        password=os.getenv("DB_PASSWORD", "password"),
        database=os.getenv("DB_NAME", "salez_db"),
        host=os.getenv("DB_HOST", "127.0.0.1"),
        port=int(os.getenv("DB_PORT", 5432)),
    )
    return conn

# --- Models ---
class Product(BaseModel):
    id: str
    name: str
    price: float
    stock: int
    category: Optional[str] = None

class Promotion(BaseModel):
    id: Optional[int] = None
    category: str
    promo_text: str
    active: bool = True

# --- Product Endpoints ---

@router.get("/products", response_model=List[Product])
async def get_products():
    conn = await get_db_connection()
    try:
        rows = await conn.fetch("SELECT id, name, price, stock, category FROM products ORDER BY created_at DESC")
        return [Product(**dict(row)) for row in rows]
    finally:
        await conn.close()

@router.post("/products", response_model=Product)
async def create_product(product: Product):
    conn = await get_db_connection()
    try:
        await conn.execute(
            "INSERT INTO products (id, name, price, stock, category) VALUES ($1, $2, $3, $4, $5)",
            product.id, product.name, product.price, product.stock, product.category
        )
        return product
    except asyncpg.UniqueViolationError:
        raise HTTPException(status_code=400, detail="Product ID already exists")
    finally:
        await conn.close()

@router.put("/products/{product_id}", response_model=Product)
async def update_product(product_id: str, product: Product):
    conn = await get_db_connection()
    try:
        result = await conn.execute(
            "UPDATE products SET name=$1, price=$2, stock=$3, category=$4 WHERE id=$5",
            product.name, product.price, product.stock, product.category, product_id
        )
        if result == "UPDATE 0":
            raise HTTPException(status_code=404, detail="Product not found")
        return product
    finally:
        await conn.close()

@router.delete("/products/{product_id}")
async def delete_product(product_id: str):
    conn = await get_db_connection()
    try:
        result = await conn.execute("DELETE FROM products WHERE id=$1", product_id)
        if result == "DELETE 0":
            raise HTTPException(status_code=404, detail="Product not found")
        return {"status": "success", "message": "Product deleted"}
    finally:
        await conn.close()

# --- Promotion Endpoints ---

@router.get("/promotions", response_model=List[Promotion])
async def get_promotions():
    conn = await get_db_connection()
    try:
        rows = await conn.fetch("SELECT id, category, promo_text, active FROM promotions ORDER BY created_at DESC")
        return [Promotion(**dict(row)) for row in rows]
    finally:
        await conn.close()

@router.post("/promotions", response_model=Promotion)
async def create_promotion(promo: Promotion):
    conn = await get_db_connection()
    try:
        row = await conn.fetchrow(
            "INSERT INTO promotions (category, promo_text, active) VALUES ($1, $2, $3) RETURNING id",
            promo.category, promo.promo_text, promo.active
        )
        promo.id = row['id']
        return promo
    finally:
        await conn.close()

@router.put("/promotions/{promo_id}", response_model=Promotion)
async def update_promotion(promo_id: int, promo: Promotion):
    conn = await get_db_connection()
    try:
        result = await conn.execute(
            "UPDATE promotions SET category=$1, promo_text=$2, active=$3 WHERE id=$4",
            promo.category, promo.promo_text, promo.active, promo_id
        )
        if result == "UPDATE 0":
            raise HTTPException(status_code=404, detail="Promotion not found")
        promo.id = promo_id
        return promo
    finally:
        await conn.close()

@router.delete("/promotions/{promo_id}")
async def delete_promotion(promo_id: int):
    conn = await get_db_connection()
    try:
        result = await conn.execute("DELETE FROM promotions WHERE id=$1", promo_id)
        if result == "DELETE 0":
            raise HTTPException(status_code=404, detail="Promotion not found")
        return {"status": "success", "message": "Promotion deleted"}
    finally:
        await conn.close()
