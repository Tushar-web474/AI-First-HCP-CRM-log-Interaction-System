from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

# This is what the AI will extract from the chat
class InteractionCreate(BaseModel):
    hcp_name: str
    interaction_type: str
    topics_discussed: str
    sentiment: str
    summary: str
    follow_up_actions: Optional[str] = None

# This is what we send back to the Frontend
class InteractionResponse(InteractionCreate):
    id: int
    date_time: datetime

    class Config:
        from_attributes = True