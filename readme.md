AI-First HCP CRM - Log Interaction Module
An intelligent Customer Relationship Management (CRM) module designed for Life Science field representatives. This system allows users to log interactions with Healthcare Professionals (HCPs) through a conversational AI interface that automatically populates a structured medical form.

🛡️ Security & Stability Note (April 2026)
This project is built with a Security-First mindset to mitigate the supply chain vulnerabilities discovered in March-April 2026.
Deterministic Builds: Uses npm ci and strict pip pinning to ensure no malicious patches are pulled during installation.
Axios Alternative: Uses native fetch (Frontend) and HTTPX (Backend) to avoid recent library-specific vulnerabilities.
Audit Script: Includes security_check.py to verify the integrity of the LangChain/LangGraph stack before execution.

🚀 Tech Stack
Frontend: React 18.2.0, Redux Toolkit, Tailwind CSS.
Backend: Python 3.11.9 (Strict), FastAPI.
AI Orchestration: LangGraph (Multi-agent state machine).
LLM: Groq (Llama-3.3-70b-versatile & gemma2-9b-it).
Database: PostgreSQL/SQLite (SQLAlchemy ORM).
Font: Google Inter.

🛠️ Installation & Setup
Prerequisites
Python 3.11.9 (Strictly required for LangGraph 0.3.5 compatibility).
Node.js 20

1. Backend Setup:

Navigate to the backend directory:
cd backend

Create and activate a virtual environment:
python -m venv venv

On Windows:
venv\Scripts\activate

On macOS/Linux:
source venv/bin/activate

Install pinned dependencies (Security-First):

pip install --upgrade pip
pip install -r requirements.txt --no-cache-dir

Setup Environment Variables. Create a .env file in the backend root:

GROQ_API_KEY=your_groq_api_key_here
DATABASE_URL=sqlite:///./hcp_crm.db

Initialize Database and Seed Data:
python init_db.py
python seed_more.py

Start the Backend Server:
uvicorn app.main:app --reload

2. Frontend Setup
Navigate to the frontend directory:
cd ../frontend

Install dependencies using Clean Install (This respects the package-lock.json exactly to avoid April 2026 NPM vulnerabilities):

npm ci

Start the frontend system:
npm run dev
The app will be running at http://localhost:3000.