from sqlalchemy import Column, Integer, String, DateTime, Text, ForeignKey
from sqlalchemy.sql import func
from app.database import Base   

class HCP(Base):
    __tablename__ = "hcps"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    specialty = Column(String)
    email = Column(String, unique=True, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class Interaction(Base):
    __tablename__ = "interactions"
    id = Column(Integer, primary_key=True, index=True)
    hcp_id = Column(Integer, ForeignKey("hcps.id"), nullable=False)
    interaction_type = Column(String)
    date_time = Column(DateTime(timezone=True), server_default=func.now())
    attendees = Column(Text) 
    topics_discussed = Column(Text)
    materials_shared = Column(Text) # YE COLUMN HONA ZAROORI HAI
    samples_distributed = Column(Text)
    hcp_sentiment = Column(String)
    summary = Column(Text)
    outcomes = Column(Text)
    follow_up_actions = Column(Text)
    raw_transcript = Column(Text) 
    created_at = Column(DateTime(timezone=True), server_default=func.now())