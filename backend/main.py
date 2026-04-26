import httpx
from typing import Optional

# ... previous imports ...
import os
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import tempfile
from dotenv import load_dotenv

from rag_engine import RAGEngine

load_dotenv()

app = FastAPI(title="Career Assistant API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global singleton for RAGEngine
engine = RAGEngine()

class QueryRequest(BaseModel):
    question: str
    job_description: str

@app.get("/api/jobs")
async def get_jobs(category: Optional[str] = None, page: int = 1):
    url = f"https://www.themuse.com/api/public/jobs?page={page}"
    if category:
        url += f"&category={category}"
        
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(url)
            response.raise_for_status()
            return response.json()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to fetch jobs: {str(e)}")

@app.post("/api/upload")
async def upload_resume(file: UploadFile = File(...)):
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
        
    try:
        # Save uploaded file temporarily
        suffix = os.path.splitext(file.filename)[1]
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            contents = await file.read()
            tmp.write(contents)
            tmp_path = tmp.name
            
        engine.process_resume(tmp_path)
        os.unlink(tmp_path)
        
        return {"message": "Resume uploaded and processed successfully!"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/chat")
async def chat(request: QueryRequest):
    if not engine.vector_store:
        raise HTTPException(status_code=400, detail="Please upload a resume first.")
        
    try:
        answer = engine.query(request.question, request.job_description)
        return {"answer": answer}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
