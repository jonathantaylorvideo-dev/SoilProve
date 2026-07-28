import os
from datetime import datetime, timedelta, timezone
from typing import Optional, List
from jose import JWTError, jwt # type: ignore[import]
from passlib.context import CryptContext # type: ignore[import]
from fastapi import Depends, HTTPException, status # type: ignore[import]
from fastapi.security import OAuth2PasswordBearer # type: ignore[import]
from sqlalchemy.orm import Session # type: ignore[import]
from database import SessionLocal, User, UserRole # type: ignore[import]

# --- Configuration ---
# For production, VITE_JWT_SECRET should be set in environment variables
SECRET_KEY = os.getenv("VITE_JWT_SECRET", "soilprove-tractor-os-321-local-dev-key")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 600 # 10 hours for a standard field shift

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def get_password_hash(password):
    return pwd_context.hash(password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

# --- Dependency Injection: Auth Guard ---
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

async def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    """
    FastAPI Dependency: Decodes JWT and validates user existence in the local ledger.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
        
    user = db.query(User).filter(User.email == email).first()
    if user is None:
        raise credentials_exception
    return user

# --- RBAC Role Validator ---
class RoleChecker:
    """
    Usage: dependencies=[Depends(RoleChecker([UserRole.SystemAdmin]))]
    """
    def __init__(self, allowed_roles: List[UserRole]):
        self.allowed_roles = allowed_roles

    def __call__(self, user: User = Depends(get_current_user)):
        if user.role not in self.allowed_roles:
            logger_msg = f"Unauthorized access attempt by {user.email} (Role: {user.role})"
            import logging
            logging.getLogger("SoilProveCore").warning(logger_msg)
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions for this operational sector"
            )
        return True