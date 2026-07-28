import os
import enum
from datetime import datetime, timezone
from sqlalchemy import create_engine, Column, Integer, String, Boolean, DateTime, ForeignKey, Enum, JSON, Float # type: ignore[import]
from sqlalchemy.ext.declarative import declarative_base # type: ignore[import]
from sqlalchemy.orm import sessionmaker, relationship, Session # type: ignore[import]

# Connect to Supabase Postgres. 
# In production, use os.getenv("DATABASE_URL")
SQLALCHEMY_DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:[PASSWORD]@[HOST]:5432/postgres")

engine = create_engine(SQLALCHEMY_DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

# --- Role-Based Access Control Enums ---
class UserRole(str, enum.Enum):
    SystemAdmin = "SystemAdmin"
    Agronomist = "Agronomist"
    FieldOperator = "FieldOperator"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(Enum(UserRole), default=UserRole.FieldOperator)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

    # Relationship: One-to-One with Profile
    profile = relationship("UserProfile", back_populates="user", uselist=False, cascade="all, delete-orphan")

class UserProfile(Base):
    __tablename__ = "user_profiles"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    full_name = Column(String, nullable=True)
    contact_number = Column(String, nullable=True)
    # assigned_zones: Stores local agricultural zone IDs (e.g. ["Zone-01", "North-40"])
    assigned_zones = Column(JSON, default=[]) 
    # preferences: Stores UI/UX settings (e.g. { "map_view": "satellite" })
    preferences = Column(JSON, default={})     

    user = relationship("User", back_populates="profile")

class FieldReport(Base):
    __tablename__ = "field_reports"

    id = Column(String, primary_key=True, index=True)
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    # Agronomic Data
    latitude = Column(Float)
    longitude = Column(Float)
    agronomic_issue = Column(String)
    severity_index = Column(String)
    scouting_notes = Column(String)
    nitrogen_lbs = Column(Integer, default=0)
    
    # ROI & Justification
    savings = Column(Integer, default=0)
    rationale = Column(String)
    
    # Access Control Flags
    is_benchmark = Column(Boolean, default=False) # If true, peers can see this for historical context
    
    # Relationships
    owner = relationship("User")


def init_db():
    """
    Initializes the Supabase PostgreSQL database and creates tables based on the models.
    """
    # Move import here to prevent circular dependency with security.py and resolve Pylance errors
    from security import get_password_hash # type: ignore[import]

    Base.metadata.create_all(bind=engine)

    # Create a default admin user if one doesn't exist
    db = SessionLocal()
    try:
        admin_user = db.query(User).filter(User.email == "admin@soilprove.com").first()
        if not admin_user:
            hashed_password = get_password_hash("admin") # Default password: admin
            new_admin = User(
                email="admin@soilprove.com",
                hashed_password=hashed_password,
                role=UserRole.SystemAdmin,
                is_active=True
            )
            db.add(new_admin)
            db.commit()
            db.refresh(new_admin)
            admin_profile = UserProfile(user_id=new_admin.id, full_name="System Administrator")
            db.add(admin_profile)
            db.commit()
            print("Default SystemAdmin user created: admin@soilprove.com / admin")
    except Exception as e:
        print(f"Error creating default admin user: {e}")
    finally:
        db.close()