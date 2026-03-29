from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from backend.agent import analyze_deal

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class LeadRequest(BaseModel):
    name: str
    company: str
    industry: str
    last_reply: str
    days_since_reply: int
    stage: str

# Legacy demo endpoint (if needed)
lead_data = {
    "name": "John Doe",
    "company": "Acme Inc",
    "industry": "Fintech",
    "last_reply": "We are evaluating HubSpot right now",
    "days_since_reply": 5,
    "risk": "LOW",
    "stage": "Discovery",
}

@app.get("/lead")
def get_lead():
    return lead_data

@app.post("/analyze")
async def analyze(lead: LeadRequest):
    # Convert Pydantic model to dict for the agent
    lead_dict = lead.model_dump()
    result = await analyze_deal(lead_dict)
    return result
