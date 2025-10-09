from fastapi import FastAPI, HTTPException, Depends, Header
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy import create_engine, Column, Integer, String, DateTime, Text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session
from pydantic import BaseModel
from passlib.context import CryptContext
from jose import jwt, JWTError
from datetime import datetime, timedelta
from typing import List, Optional
import os
from dotenv import load_dotenv
from starlette.middleware.base import BaseHTTPMiddleware

# ✅ Load environment variables
load_dotenv()

# ✅ Config
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./app.db")
JWT_SECRET = os.getenv("JWT_SECRET", "change_this_secret")
ACCESS_TOKEN_EXPIRE_MINUTES = 60

# ✅ Database setup
engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False} if "sqlite" in DATABASE_URL else {},
)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# ✅ FastAPI app
app = FastAPI(title="medACE Admin Backend")

# ✅ Manual CORS Middleware (Render-safe)
class CustomCORSMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        if request.method == "OPTIONS":
            headers = {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Credentials": "true",
                "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
                "Access-Control-Allow-Headers": "Authorization, Content-Type, Accept",
            }
            return JSONResponse(status_code=200, content={}, headers=headers)

        response = await call_next(request)
        response.headers["Access-Control-Allow-Origin"] = "*"
        response.headers["Access-Control-Allow-Credentials"] = "true"
        response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
        response.headers["Access-Control-Allow-Headers"] = "Authorization, Content-Type, Accept"
        return response

from starlette.responses import JSONResponse
app.add_middleware(CustomCORSMiddleware)

# ✅ Models
class UserModel(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    name = Column(String)
    password_hash = Column(String)
    role = Column(String, default="admin")

class QuestionModel(Base):
    __tablename__ = "questions"
    id = Column(Integer, primary_key=True, index=True)
    question_text = Column(Text)
    topic = Column(String)
    option_a = Column(String)
    option_b = Column(String)
    option_c = Column(String)
    option_d = Column(String)
    correct_answer = Column(String)
    difficulty = Column(String, default="Medium")
    explanation = Column(Text, default="")
    created_at = Column(DateTime, default=datetime.utcnow)

Base.metadata.create_all(bind=engine)

# ✅ Schemas
class UserOut(BaseModel):
    id: int
    name: Optional[str]
    email: str
    role: str
    class Config:
        orm_mode = True

class QuestionIn(BaseModel):
    question_text: str
    topic: str
    option_a: str
    option_b: str
    option_c: str
    option_d: str
    correct_answer: str
    difficulty: str
    explanation: Optional[str] = ""

class QuestionOut(QuestionIn):
    id: int
    created_at: datetime
    class Config:
        orm_mode = True

# ✅ Helpers
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

def hash_password(password: str):
    return pwd_context.hash(password)

def verify_password(plain, hashed):
    return pwd_context.verify(plain, hashed)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, JWT_SECRET, algorithm="HS256")

def decode_access_token(token: str):
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=["HS256"])
    except JWTError:
        return None

def get_user_by_email(db: Session, email: str):
    return db.query(UserModel).filter(UserModel.email == email).first()

def create_default_admin(db: Session):
    if not get_user_by_email(db, "admin@example.com"):
        admin = UserModel(
            email="admin@example.com",
            name="Admin",
            password_hash=hash_password("adminpass"),
        )
        db.add(admin)
        db.commit()

@app.on_event("startup")
def startup():
    db = SessionLocal()
    create_default_admin(db)
    db.close()

# ✅ Auth
@app.post("/api/auth/login")
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = get_user_by_email(db, form_data.username)
    if not user or not verify_password(form_data.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_access_token({"sub": user.email})
    return {"access_token": token}

def get_current_user(authorization: Optional[str] = Header(None), db: Session = Depends(get_db)):
    if not authorization:
        raise HTTPException(status_code=401, detail="Not authenticated")
    scheme, _, token = authorization.partition(" ")
    if scheme.lower() != "bearer":
        raise HTTPException(status_code=401, detail="Invalid auth scheme")
    payload = decode_access_token(token)
    if not payload or "sub" not in payload:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = get_user_by_email(db, payload["sub"])
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user

@app.get("/api/auth/me", response_model=UserOut)
def me(current_user: UserModel = Depends(get_current_user)):
    return current_user

# ✅ Questions
@app.get("/api/questions", response_model=List[QuestionOut])
def get_questions(db: Session = Depends(get_db)):
    return db.query(QuestionModel).order_by(QuestionModel.created_at.desc()).all()

@app.post("/api/questions", response_model=QuestionOut)
def create_question(data: QuestionIn, current_user: UserModel = Depends(get_current_user), db: Session = Depends(get_db)):
    q = QuestionModel(**data.dict())
    db.add(q)
    db.commit()
    db.refresh(q)
    return q

@app.delete("/api/questions/{qid}")
def delete_question(qid: int, current_user: UserModel = Depends(get_current_user), db: Session = Depends(get_db)):
    q = db.query(QuestionModel).filter(QuestionModel.id == qid).first()
    if not q:
        raise HTTPException(status_code=404, detail="Not found")
    db.delete(q)
    db.commit()
    return {"detail": "deleted"}

# ✅ Analytics
@app.get("/api/analytics/topics")
def analytics_topics(db: Session = Depends(get_db)):
    rows = db.query(QuestionModel.topic).all()
    counts = {}
    for (topic,) in rows:
        counts[topic] = counts.get(topic, 0) + 1
    return [{"topic": k, "count": v} for k, v in counts.items()]

@app.get("/api/analytics/difficulty")
def analytics_difficulty(db: Session = Depends(get_db)):
    rows = db.query(QuestionModel.difficulty).all()
    counts = {}
    for (d,) in rows:
        counts[d] = counts.get(d, 0) + 1
    return [{"difficulty": k, "count": v} for k, v in counts.items()]

# ✅ Health & Root
@app.get("/api/health")
def health():
    return {"ok": True}

@app.get("/")
def root():
    return {"message": "medACE backend is live 🚀"}
