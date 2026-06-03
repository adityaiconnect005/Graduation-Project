import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# Load env vars
load_dotenv()

# Import routes
from routes import classify, chips, instructions, answer

app = FastAPI(title="PRISM API")

# Setup CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all origins for dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(classify.router, prefix="/api/classify")
app.include_router(chips.router, prefix="/api/chips")
app.include_router(instructions.router, prefix="/api/instructions")
app.include_router(answer.router, prefix="/api/answer")

@app.get("/")
def read_root():
    return {"status": "ok", "message": "PRISM Python Backend API is running."}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=3001, reload=True)
