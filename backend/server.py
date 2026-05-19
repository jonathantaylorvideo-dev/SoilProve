import os
import json
from datetime import datetime
from pydantic import BaseModel
from fastapi import FastAPI, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="Soil Prove Multi-Agent Ingestion Core")

# Enable CORS so your local frontend port can securely stream data to the backend port
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

DATA_FILE_PATH = "./data/telemetry_audit.json"

# Ensure local data ledger path exists to guarantee absolute data sovereignty
os.makedirs("./data", exist_ok=True)
if not os.path.exists(DATA_FILE_PATH):
    with open(DATA_FILE_PATH, "w") as f:
        json.dump([], f)

class ParsedVoiceInsights(BaseModel):
    agronomic_issue: str
    severity_index: str
    scouting_notes: str

# VOICE COMMUNICATOR AGENT: Extracts key operational metadata out of casual spoken transcripts
def voice_communicator_agent_worker(transcript_text: str) -> ParsedVoiceInsights:
    text_lower = transcript_text.lower()
    if "yellow" in text_lower or "deficiency" in text_lower or "nitrogen" in text_lower:
        issue = "Nutrient Deficiency"
        severity = "Critical" if "heavy" in text_lower or "bad" in text_lower else "Medium"
    elif "weed" in text_lower or "breakout" in text_lower or "escape" in text_lower:
        issue = "Weed Escape"
        severity = "Medium"
    elif "bug" in text_lower or "worm" in text_lower or "pest" in text_lower:
        issue = "Pest Pressure"
        severity = "High"
    else:
        issue = "General Field Observation"
        severity = "Low"
    return ParsedVoiceInsights(agronomic_issue=issue, severity_index=severity, scouting_notes=transcript_text)

# ORCHESTRATOR AGENT: Binds geolocation strings to observations, logs to data layer, formatting map payload
def orchestrator_agent_worker(insights: ParsedVoiceInsights, lat: float, lng: float, user_role: str):
    payload_record = {
        "id": f"PIN-{int(datetime.utcnow().timestamp())}",
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "logged_by_role": user_role,
        "latitude": lat,
        "longitude": lng,
        "agronomic_issue": insights.agronomic_issue,
        "severity_index": insights.severity_index,
        "scouting_notes": insights.scouting_notes,
        "applied_to_mrtn": False
    }
    try:
        with open(DATA_FILE_PATH, "r+") as file:
            data = json.load(file)
            data.append(payload_record)
            file.seek(0)
            json.dump(data, file, indent=2)
    except Exception as e:
        print(f"[Orchestrator Failure] Ledger file system write error: {e}")
    return payload_record

@app.post("/api/agents/field_telemetry_stream")
async def handle_field_telemetry_stream(
    latitude: float = Form(...),
    longitude: float = Form(...),
    user_role: str = Form("Farm Hand"),
    audio_blob: UploadFile = File(None)
):
    print(f"[Ingestion Core] Stream active for role [{user_role}] at coordinates: ({latitude}, {longitude})")
    if audio_blob:
        mock_transcript = "Seeing a heavy pocket of yellowing corn leaves out on this boundary section."
    else:
        mock_transcript = "Manual field flag marker dropped by operator."
        
    parsed_insights = voice_communicator_agent_worker(mock_transcript)
    final_payload = orchestrator_agent_worker(insights=parsed_insights, lat=latitude, lng=longitude, user_role=user_role)
    return {"status": "success", "message": "Telemetry stream logged by agent workers.", "record": final_payload}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)