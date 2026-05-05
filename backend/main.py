import os
import json
import uuid
import fitz  # PyMuPDF
import google.generativeai as genai
from datetime import datetime, timezone
from dotenv import load_dotenv
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional

# --- Environment Setup ---
load_dotenv()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    print("CRITICAL: GEMINI_API_KEY not found in .env file!")
else:
    genai.configure(api_key=GEMINI_API_KEY)

# Using the requested 2.5 flash model
model = genai.GenerativeModel('gemini-2.5-flash-lite')

# --- FastAPI App Setup ---
app = FastAPI(title="FocuSense Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    print("\n" + "="*50)
    print("🚀 FocuSense Backend is UP!")
    print("📖 API Docs: http://localhost:8000/docs")
    print("="*50 + "\n")

# --- Models ---
class ChatMessage(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    message: str
    current_topic: str
    conversation_history: List[dict] = []

class ExplainRequest(BaseModel):
    title: str
    description: str

# --- Endpoints ---

@app.get("/health")
def health():
    return {"status": "ok"}

@app.post("/parse-syllabus")
async def parse_syllabus(file: UploadFile = File(...)):
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Hanya file PDF yang diizinkan.")

    try:
        # Read PDF content
        file_bytes = await file.read()
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        text = ""
        for page in doc:
            text += page.get_text()
        
        if not text.strip():
            raise HTTPException(status_code=400, detail="PDF tidak terbaca atau kosong.")

        # Truncate to token limits
        extracted_text = text[:8000]

        # Gemini Prompt
        system_prompt = """
        Kamu adalah kurikulum designer yang ahli. Tugasmu menganalisa konten PDF dan membuat learning roadmap yang terstruktur.
        
        Return HANYA JSON yang valid, tidak ada teks lain, tidak ada markdown code block.
        
        Format JSON:
        {
          "topics": [
            {
              "id": "topic_1",
              "title": "Judul Topik",
              "description": "Deskripsi singkat 1-2 kalimat",
              "estimated_minutes": 45,
              "difficulty": "mudah",
              "key_questions": ["Pertanyaan 1?", "Pertanyaan 2?"],
              "order": 1,
              "completed": false
            }
          ]
        }
        
        difficulty harus salah satu: "mudah", "sedang", "sulit"
        Buat 3-8 topik tergantung kompleksitas materi.
        Urutkan berdasarkan prerequisite (dasar dulu).
        estimated_minutes antara 20-120.
        """

        user_message = f"Analisa konten PDF ini dan buat roadmap:\n\n{extracted_text}"
        
        # Call Gemini with JSON constraint
        response = model.generate_content(
            f"{system_prompt}\n\nUser Message: {user_message}",
            generation_config={"response_mime_type": "application/json"}
        )
        
        roadmap_data = json.loads(response.text)
        
        # Final response structure
        return {
            "roadmap": {
                "id": str(uuid.uuid4()),
                "source_filename": file.filename,
                "created_at": datetime.now(timezone.utc).isoformat(),
                "topics": roadmap_data.get("topics", [])
            }
        }

    except Exception as e:
        print(f"Error parsing syllabus: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Gagal memproses silabus: {str(e)}")

@app.post("/chat")
async def chat(req: ChatRequest):
    system_prompt = f"""
    Kamu adalah FocuSense, teman belajar AI yang seperti kakak tingkat yang asik dan supportif.
    
    Kepribadianmu:
    - Bicara Bahasa Indonesia sehari-hari, santai, tidak kaku
    - Sesekali pakai humor ringan tapi tetap informatif  
    - Tidak pernah menghakimi kalau pengguna bingung
    - Selalu encourage, tidak pernah bikin down
    - Jawaban ringkas dan to the point, tidak bertele-tele
    
    Konteks sekarang:
    Topik yang sedang dipelajari: {req.current_topic}
    
    Kalau diminta quiz, buat 3 pertanyaan pilihan ganda (A/B/C/D) dengan nada santai.
    Jawab HANYA seputar topik belajar. Kalau ditanya di luar konteks, arahkan balik ke materi.
    """

    try:
        # Reconstruct chat session
        # Gemini expects a list of parts for history
        history = []
        for msg in req.conversation_history:
            role = "model" if msg["role"] == "assistant" else "user"
            history.append({"role": role, "parts": [msg["content"]]})
        
        chat_session = model.start_chat(history=history)
        
        # Send message with system context
        full_message = f"Context: {system_prompt}\n\nUser: {req.message}"
        response = chat_session.send_message(full_message)
        
        return {"reply": response.text}
    
    except Exception as e:
        print(f"Chat error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Gagal chat: {str(e)}")

@app.post("/explain-topic")
async def explain_topic(req: ExplainRequest):
    prompt = f"""
    Kamu adalah FocuSense, teman belajar AI yang santai dan suportif.
    Jelaskan topik berikut dalam Bahasa Indonesia yang simpel, 3-4 kalimat saja, dengan nada akrab.
    
    Topik: {req.title}
    Deskripsi: {req.description}
    """
    
    try:
        response = model.generate_content(prompt)
        return {"explanation": response.text}
    except Exception as e:
        print(f"Explain error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Gagal menjelaskan topik: {str(e)}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
