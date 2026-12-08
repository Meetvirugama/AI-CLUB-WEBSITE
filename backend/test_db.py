import asyncio
import asyncpg
from db_url import asyncpg_url

async def main():
    # Direct connection URL constructed from the pooler URL
    url = asyncpg_url()
    print("Connecting...")
    try:
        conn = await asyncpg.connect(url)
        print("Success!")
        await conn.close()
    except Exception as e:
        print(f"Failed: {e}")

asyncio.run(main())
