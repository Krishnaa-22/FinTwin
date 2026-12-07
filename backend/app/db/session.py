from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase
from app.core.config import settings
class Base(DeclarativeBase): pass
url = settings.database_url
if url.startswith("postgres://"): url = url.replace("postgres://","postgresql+psycopg://",1)
if url.startswith("postgresql://"): url = url.replace("postgresql://","postgresql+psycopg://",1)
if url.startswith("sqlite") and not settings.allow_sqlite_fallback:
    raise RuntimeError("SQLite configured but ALLOW_SQLITE_FALLBACK=false")
engine = create_engine(url, connect_args={"check_same_thread": False} if url.startswith("sqlite") else {}, pool_pre_ping=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
def get_db():
    db=SessionLocal()
    try: yield db
    finally: db.close()
