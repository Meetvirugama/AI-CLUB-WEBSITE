import asyncio
import asyncpg
from db_url import asyncpg_url
import sys

async def check():
    url = asyncpg_url()
    print("Testing connection...")
    try:
        conn = await asyncpg.connect(url)
        print("Successfully connected!")
        await conn.close()
    except Exception as e:
        print(f"Connection failed: {e}")

asyncio.run(check())
