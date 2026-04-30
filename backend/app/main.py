from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import logging

from app.database import get_db, engine, Base
from app.models import HCP, Interaction
from app.agent import agent_executor
from langchain_core.messages import HumanMessage

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="AIVOA HCP CRM API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.post("/chat")
async def chat_with_agent(message: str, db: Session = Depends(get_db)):
    try:
        config = {"recursion_limit": 20}
        result = agent_executor.invoke({"messages": [HumanMessage(content=message)]}, config=config)
        final_ai_msg = result["messages"][-1].content
        
        latest_log = db.query(Interaction).order_by(Interaction.id.desc()).first()
        
        extracted_data = None
        if latest_log:
            hcp = db.query(HCP).filter(HCP.id == latest_log.hcp_id).first()
            extracted_data = {
                "hcp_name": hcp.name if hcp else "Unknown Doctor",
                "interaction_type": latest_log.interaction_type or "Meeting",
                "attendees": latest_log.attendees or "None mentioned",
                "topics_discussed": latest_log.topics_discussed or "None",
                "materials_shared": latest_log.materials_shared or "None",
                "follow_up_actions": latest_log.follow_up_actions or "None",
                "hcp_sentiment": latest_log.hcp_sentiment or "Neutral",
                "summary": latest_log.summary or ""
            }

        return {"ai_response": final_ai_msg, "extracted_data": extracted_data}
    except Exception as e:
        logger.error(f"Chat Error: {str(e)}")
        if "429" in str(e):
            return {"ai_response": "Rate limit hit. Please wait 30 seconds.", "extracted_data": None}
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/hcps")
def get_hcps(db: Session = Depends(get_db)): return db.query(HCP).all()

@app.get("/health")
def health(): return {"status": "online"}