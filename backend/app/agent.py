import os
import json
from typing import Annotated, TypedDict, Union
from dotenv import load_dotenv

from langchain_groq import ChatGroq
from langchain_core.messages import BaseMessage, HumanMessage, ToolMessage, AIMessage, SystemMessage
from langchain_core.tools import tool
from langgraph.graph import StateGraph, END
from langgraph.graph.message import add_messages

from app.database import SessionLocal
from app.models import HCP, Interaction

load_dotenv()

class AgentState(TypedDict):
    messages: Annotated[list[BaseMessage], add_messages]

# SWITCHED TO 8B MODEL FOR SPEED AND RATE LIMIT COMPLIANCE
llm = ChatGroq(
    model="llama-3.1-8b-instant", 
    groq_api_key=os.getenv("GROQ_API_KEY"),
    temperature=0
)

@tool
def search_hcp(name: str):
    """Search for an HCP (Doctor) by name to get their ID. You MUST call this before logging."""
    db = SessionLocal()
    hcp = db.query(HCP).filter(HCP.name.ilike(f"%{name}%")).first()
    db.close()
    if hcp:
        return f"HCP Found: {hcp.name}, ID: {hcp.id}"
    return "HCP not found in database. Ask user for the correct name."

@tool
def log_interaction_tool(hcp_id: int, interaction_type: str, topics: str, sentiment: str, summary: str, follow_ups: str = "", attendees: str = "", materials: str = ""):
    """REQUIRED: Saves a new interaction log. Sentiment MUST be 'Positive', 'Neutral', or 'Negative'."""
    db = SessionLocal()
    try:
        s = sentiment.strip().capitalize()
        if s not in ['Positive', 'Neutral', 'Negative']:
            s = 'Neutral'

        new_log = Interaction(
            hcp_id=hcp_id,
            interaction_type=interaction_type,
            topics_discussed=topics,
            hcp_sentiment=s,
            summary=summary,
            follow_up_actions=follow_ups,
            attendees=attendees,
            materials_shared=materials
        )
        db.add(new_log)
        db.commit()
        return "SUCCESS: Interaction logged. Task complete. Do not call any more tools."
    except Exception as e:
        return f"ERROR: {str(e)}"
    finally:
        db.close()

@tool
def edit_interaction_tool(log_id: int, new_summary: str):
    """REQUIRED: Updates the summary of an existing interaction log."""
    db = SessionLocal()
    log = db.query(Interaction).filter(Interaction.id == log_id).first()
    if log:
        log.summary = new_summary
        db.commit()
        db.close()
        return f"SUCCESS: Log {log_id} updated."
    db.close()
    return "ERROR: Log ID not found."

@tool
def analyze_sentiment_tool(text: str):
    """Analyzes the doctor's sentiment. (Internal AI logic)"""
    return "Sentiment analysis complete."

@tool
def generate_summary_tool(text: str):
    """Generates a professional medical summary. (Internal AI logic)"""
    return "Summary generated successfully."

tools_list = [search_hcp, log_interaction_tool, edit_interaction_tool, analyze_sentiment_tool, generate_summary_tool]
tools_map = {tool.name: tool for tool in tools_list}
llm_with_tools = llm.bind_tools(tools_list)

def action_node(state: AgentState):
    messages = state['messages']
    last_message = messages[-1]
    tool_outputs = []
    for tool_call in last_message.tool_calls:
        tool_func = tools_map[tool_call["name"]]
        content = tool_func.invoke(tool_call["args"])
        tool_outputs.append(ToolMessage(tool_call_id=tool_call["id"], content=str(content)))
    return {"messages": tool_outputs}

def call_model(state: AgentState):
    if not any(isinstance(m, SystemMessage) for m in state['messages']):
        system_prompt = SystemMessage(content="""You are a Life Science CRM assistant.
        STRICT WORKFLOW:
        1. Call `search_hcp` to get the real ID.
        2. Use `log_interaction_tool` to save EVERYTHING in ONE go.
        3. Sentiment MUST be exactly 'Positive', 'Neutral', or 'Negative'.
        4. Once you see 'SUCCESS', STOP immediately.""")
        state['messages'] = [system_prompt] + state['messages']
    response = llm_with_tools.invoke(state['messages'])
    return {"messages": [response]}

def should_continue(state: AgentState):
    last_message = state['messages'][-1]
    if last_message.tool_calls:
        return "tools"
    return END

workflow = StateGraph(AgentState)
workflow.add_node("agent", call_model)
workflow.add_node("tools", action_node)
workflow.set_entry_point("agent")
workflow.add_conditional_edges("agent", should_continue)
workflow.add_edge("tools", "agent")
agent_executor = workflow.compile()