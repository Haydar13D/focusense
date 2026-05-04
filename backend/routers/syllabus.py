from fastapi import APIRouter, UploadFile, File, HTTPException
import fitz  # PyMuPDF
import google.generativeai as genai
import json
import uuid
from datetime import datetime
from config import settings

router = APIRouter()

# Initialize Gemini
genai.configure(api_key=settings.gemini_api_key)

# We use gemini-2.5-flash as it is fast and well-suited for general text processing and JSON generation
model = genai.GenerativeModel('gemini-2.5-flash', generation_config={"response_mime_type": "application/json"})

PROMPT_TEMPLATE = """
Kamu adalah kurikulum designer. Analisa konten PDF berikut dan buat learning roadmap.

Konten PDF:
{pdf_text}

Buat JSON dengan struktur berikut:
{{
  "topics": [
    {{
      "id": "string unik",
      "title": "Nama Topik",
      "description": "Deskripsi singkat",
      "estimated_minutes": angka menit,
      "difficulty": "mudah" | "sedang" | "sulit",
      "key_questions": ["Pertanyaan 1", "Pertanyaan 2"],
      "order": angka urutan (mulai dari 1),
      "completed": false
    }}
  ]
}}

Identifikasi semua topik utama, urutkan berdasarkan logika belajar (prerequisite dulu), 
estimasi waktu per topik, dan buat 2-3 key questions per topik. 
HANYA kembalikan JSON.
"""

@router.post("/parse-syllabus")
async def parse_syllabus(file: UploadFile = File(...)):
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="File harus berupa PDF")
    
    # Read PDF content
    try:
        content = await file.read()
        doc = fitz.open(stream=content, filetype="pdf")
        text = ""
        for page in doc:
            text += page.get_text()
            
        if not text.strip():
            raise HTTPException(status_code=400, detail="PDF tidak bisa dibaca atau kosong")
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal membaca PDF: {str(e)}")
        
    # Generate Roadmap via Gemini
    try:
        prompt = PROMPT_TEMPLATE.format(pdf_text=text)
        response = model.generate_content(prompt)
        
        # response.text should be the JSON string directly due to response_mime_type
        roadmap_data = json.loads(response.text)
        
        roadmap = {
            "id": str(uuid.uuid4()),
            "source_filename": file.filename,
            "created_at": datetime.now().isoformat(),
            "topics": roadmap_data.get("topics", [])
        }
        
        return {"roadmap": roadmap}
        
    except Exception as e:
        import traceback
        err_str = traceback.format_exc()
        raise HTTPException(status_code=500, detail=f"Gagal memproses dengan AI: {err_str}")
