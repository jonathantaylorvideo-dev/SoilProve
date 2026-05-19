import streamlit as st
import pandas as pd
import json
import anthropic
import requests
from supabase import create_client
from streamlit_folium import st_folium
import folium

# --- 1. CONFIG & REGISTRY ---
db = create_client("https://yarbkqemwkeyinaynngy.supabase.co", st.secrets["SUPABASE_KEY"])
client = anthropic.Anthropic(api_key=st.secrets["CLAUDE_KEY"])

PARCEL_PERIMETERS = {
    "South Slope": {"lat": 38.736834, "lon": -90.413056},
    "Central Field": {"lat": 38.737181, "lon": -90.412931},
    "West Shed": {"lat": 38.737345, "lon": -90.412957},
    "Oak Ridge": {"lat": 38.737502, "lon": -90.412907},
    "North Field": {"lat": 38.737496, "lon": -90.412734},
    "East Orchard": {"lat": 38.737344, "lon": -90.412705}
} 

# --- 2. PIPELINE FUNCTIONS ---
def process_voice_transmission(audio_bytes):
    # Step A: Transcription
    whisper_res = requests.post("https://api.openai.com/v1/audio/transcriptions", 
                                headers={"Authorization": f"Bearer {st.secrets['OPENAI_API_KEY']}"},
                                files={"file": ("report.wav", audio_bytes, "audio/wav")},
                                data={"model": "whisper-1"})
    transcript = whisper_res.json().get("text", "")

    # Step B: Extraction via Claude
    prompt = f"""
    Extract agricultural telemetry for the Bridgeton site from this transcript.
    JSON Schema: {{"project_name": "Must be one of {list(PARCEL_PERIMETERS.keys())}", "status": "Operational/Degraded/Critical", "total_elemental_target": 0.0, "boom_width": 0.0, "notes": "string"}}
    Transcript: {transcript}
    """
    message = client.messages.create(
        model="claude-3-5-sonnet-20240620",
        max_tokens=1000,
        temperature=0,
        messages=[{"role": "user", "content": prompt}]
    )
    
    # Store in session state for Human-in-the-Loop review
    st.session_state['draft_data'] = json.loads(message.content[0].text)
    st.rerun()

# --- 3. MAP ENGINE ---
def render_tactical_map(df):
    m = folium.Map(location=[38.737, -90.413], zoom_start=18, 
                   tiles="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}", 
                   attr="Esri")
    for _, row in df.iterrows():
        name = row.get('project_name')
        loc = PARCEL_PERIMETERS.get(name)
        if loc:
            folium.Marker([loc['lat'], loc['lon']], 
                          popup=f"Target: {row.get('total_elemental_target')} lbs N", 
                          icon=folium.Icon(color="red" if row.get('status') == 'Critical' else 'blue')).add_to(m)
    return st_folium(m, width=1200, height=600, key=f"map_{len(df)}")

# --- 4. UI LAYOUT ---
st.title("🚜 SoilProve // Field Ops (HITL Verified)")
col1, col2 = st.columns([1, 2])

with col1:
    audio_file = st.file_uploader("Upload Tactical Audio Report", type=["wav"])
    if audio_file and st.button("🚀 Execute Pipeline"):
        process_voice_transmission(audio_file.read())

    # Human-in-the-Loop Verification Block
    if 'draft_data' in st.session_state:
        st.warning("⚠️ Pending Verification")
        st.json(st.session_state['draft_data'])
        if st.button("✅ Approve & Sync"):
            db.table("reports").insert(st.session_state['draft_data']).execute()
            del st.session_state['draft_data']
            st.rerun()
        if st.button("❌ Discard"):
            del st.session_state['draft_data']
            st.rerun()

with col2:
    try:
        response = db.table("reports").select("*").execute()
        df = pd.DataFrame(response.data)
        if not df.empty: render_tactical_map(df)
    except Exception as e:
        st.error(f"DB Error: {e}")