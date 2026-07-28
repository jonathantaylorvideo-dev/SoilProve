from pydantic import BaseModel, EmailStr, Field # type: ignore[import]
from typing import Optional, List, Dict, Any
from database import UserRole # type: ignore[import]

class Token(BaseModel):
    access_token: str
    token_type: str

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    role: Optional[UserRole] = UserRole.FieldOperator

class UserOut(BaseModel):
    id: int
    email: EmailStr
    role: UserRole
    is_active: bool

    class Config:
        from_attributes = True

class ProfileUpdate(BaseModel):
    full_name: Optional[str] = None
    contact_number: Optional[str] = None
    assigned_zones: Optional[List[str]] = None
    preferences: Optional[Dict[str, Any]] = None

class ProfileOut(BaseModel):
    full_name: Optional[str]
    contact_number: Optional[str]
    assigned_zones: List[str]
    preferences: Dict[str, Any]

    class Config:
        from_attributes = True

class UserProfileAggregated(UserOut):
    """
    Returns both user account info and profile details.
    """
    profile: ProfileOut