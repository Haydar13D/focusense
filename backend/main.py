from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import syllabus, chat

app = FastAPI(title="FocuSense API")

# Setup CORS to allow frontend to communicate
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(syllabus.router, tags=["Syllabus"])
app.include_router(chat.router, tags=["Chat"])

@app.get("/")
def read_root():
    return {"message": "Welcome to FocuSense API"}
