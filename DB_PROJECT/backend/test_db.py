import oracledb
import sys

def test_connection():
    # Update these with your actual credentials if they are different
    USER = "SYSTEM"
    PASSWORD = "123"
    DSN = "localhost:1521/xe"

    try:
        print(f"Attempting to connect to {DSN} as {USER}...")
        conn = oracledb.connect(user=USER, password=PASSWORD, dsn=DSN)
        print("Successfully connected to Oracle Database!")
        
        cursor = conn.cursor()
        cursor.execute("SELECT banner FROM v$version")
        version = cursor.fetchone()
        print(f"Database version: {version[0]}")
        
        cursor.close()
        conn.close()
        return True
    except Exception as e:
        print(f"Error connecting to Oracle: {e}")
        return False

if __name__ == "__main__":
    test_connection()
