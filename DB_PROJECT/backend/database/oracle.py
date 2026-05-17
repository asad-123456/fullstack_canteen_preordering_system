import oracledb
import os
from dotenv import load_dotenv

# Load .env file
load_dotenv()

# Database configuration
DB_USER = os.getenv("DB_USER", "SYSTEM")
DB_PASSWORD = os.getenv("DB_PASSWORD", "123")
DB_DSN = os.getenv("DB_DSN", "localhost:1521/xe")

pool = None

def init_db():
    global pool
    try:
        pool = oracledb.create_pool(
            user=DB_USER,
            password=DB_PASSWORD,
            dsn=DB_DSN,
            min=1,
            max=5,
            increment=1
        )
        print("Oracle Connection Pool initialized")
    except Exception as e:
        print(f"Error initializing Oracle Pool: {e}")
        raise e

def get_connection():
    if pool is None:
        init_db()
    return pool.acquire()

def release_connection(conn):
    pool.release(conn)
