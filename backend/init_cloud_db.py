import asyncpg
import asyncio
import os
from dotenv import load_dotenv

load_dotenv()

async def init_database():
    # Read SQL file
    with open('init_db.sql', 'r') as f:
        sql_script = f.read()
    
    # Connect to database
    conn = await asyncpg.connect(
        user=os.getenv("DB_USER", "postgres"),
        password=os.getenv("DB_PASSWORD", "password"),
        database=os.getenv("DB_NAME", "salez_db"),
        host=os.getenv("DB_HOST", "127.0.0.1"),
        port=int(os.getenv("DB_PORT", 5432)),
    )
    
    try:
        # Execute SQL script
        await conn.execute(sql_script)
        print("✅ Database initialized successfully!")
        print("✅ Tables created: products, promotions")
        print("✅ Sample data inserted")
    except Exception as e:
        print(f"❌ Error: {e}")
    finally:
        await conn.close()

if __name__ == "__main__":
    asyncio.run(init_database())
