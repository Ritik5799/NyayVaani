import os
from dotenv import load_dotenv
from pymongo import MongoClient

print("Starting MongoDB connection test...", flush=True)

load_dotenv()

uri = os.getenv("MONGODB_URI")

if not uri:
    print("ERROR: MONGODB_URI is empty or missing")
    raise SystemExit(1)

try:
    client = MongoClient(uri, serverSelectionTimeoutMS=5000)
    client.admin.command("ping")

    print("MongoDB Connected Successfully!")

    db = client[os.getenv("MONGODB_DB_NAME", "nyayvaani")]

    print("Database:", db.name)
    print("Collections:", db.list_collection_names())

except Exception as e:
    print("MongoDB Connection Failed!")
    print("Error:", e)