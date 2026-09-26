from fastapi import FastAPI

app = FastAPI(
    title="NyayVaani API",
    description="AI-powered voice-first citizen grievance platform",
    version="1.0.0"
)


@app.get("/")
def root():
    return {
        "message": "NyayVaani API is running",
        "status": "success"
    }


@app.get("/health")
def health():
    return {
        "status": "healthy"
    }