from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import google.generativeai as genai
from config import settings

router = APIRouter()

genai.configure(api_key=settings.gemini_api_key)

# We use gemini-2.5-flash
model = genai.GenerativeModel('gemini-2.5-flash')

class ChatRequest(BaseModel):
    message: str
    current_topic: str
    conversation_history: list[dict] = [] # e.g. [{"role": "user", "content": "..."}]

class ExplainRequest(BaseModel):
    title: str
    description: str

SYSTEM_PROMPT = """
Kamu adalah "FocuSense", teman belajar AI yang kayak kakak tingkat yang asik dan supportif.

Kepribadianmu:
- Bicara Bahasa Indonesia sehari-hari, santai, tidak kaku
- Sesekali pakai humor ringan tapi tetap informatif
- Tidak pernah menghakimi kalau pengguna bingung
- Selalu encourage, bukan buat down

Konteks sesi ini:
- Topik yang sedang dipelajari: {current_topic}

Tugasmu:
- Jawab pertanyaan seputar topik ini dengan analogi yang mudah dipahami
- Kalau diminta quiz, buat 3 pertanyaan pilihan ganda dengan nada santai
- Kalau pengguna kelihatan stuck, tawarkan pendekatan berbeda

Jangan pernah jawab di luar konteks topik belajar saat ini.
"""

@router.post("/chat")
async def chat(req: ChatRequest):
    try:
        contents = []
        
        system_instruction = SYSTEM_PROMPT.format(current_topic=req.current_topic)
        
        chat_model = genai.GenerativeModel(
            'gemini-2.5-flash',
            system_instruction=system_instruction
        )
        
        for msg in req.conversation_history:
            role = 'model' if msg.get('role') in ['assistant', 'model'] else 'user'
            contents.append({'role': role, 'parts': [msg.get('content', '')]})
            
        contents.append({'role': 'user', 'parts': [req.message]})
        
        response = chat_model.generate_content(contents)
        
        return {"reply": response.text}
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal chat dengan AI: {str(e)}")


@router.post("/explain-topic")
async def explain_topic(req: ExplainRequest):
    """
    Return a quick, friendly intro explanation for a topic.
    Called when the user opens a study session.
    """
    try:
        prompt = (
            f"Kamu adalah FocuSense, teman belajar yang santai dan suportif.\n"
            f"Berikan penjelasan singkat (3-4 kalimat, Bahasa Indonesia sehari-hari) "
            f"tentang topik berikut agar pengguna siap belajar:\n\n"
            f"Topik: {req.title}\n"
            f"Deskripsi: {req.description}\n\n"
            f"Mulai dengan sapaan hangat dan akhiri dengan satu kalimat motivasi."
        )
        response = model.generate_content(prompt)
        return {"explanation": response.text}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Gagal explain topic: {str(e)}")

