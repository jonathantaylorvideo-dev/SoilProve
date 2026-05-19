import streamlit as st
import pandas as pd
import requests
import json
import base64
from supabase import create_client
from streamlit_folium import st_folium
import folium

# --- 1. PAGE CONFIGURATION ---
st.set_page_config(
    page_title="Fiji Infrastructure Voice-to-GIS Tracker",
    layout="wide",
    initial_sidebar_state="expanded"
)

# --- 2. SECURE ENVIRONMENT & SECRETS CONFIGURATION ---
try:
    SUPABASE_URL = st.secrets["SUPABASE_URL"]
    SUPABASE_KEY = st.secrets["SUPABASE_KEY"]
    OPENAI_API_KEY = st.secrets["OPENAI_API_KEY"]
except Exception as e:
    st.error("🚨 CRITICAL METRIC ERROR: Missing Core Configuration Secrets! Please provision SUPABASE_URL, SUPABASE_KEY, and OPENAI_API_KEY inside Replit Secrets / Streamlit Settings.")
    st.stop()

# Initialize Database Engine Client
db = create_client(SUPABASE_URL, SUPABASE_KEY)

# Official Project Registries
OFFICIAL_PROJECT_REGISTRY = [
    "Koro Island Water Catchment", 
    "Lau Group Solar Array", 
    "Taveuni Agricultural Hub", 
    "Vanua Levu Roadworks", 
    "Suva Port Expansion"
]

PROJECT_LOCATIONS = {
    "Koro Island Water Catchment": {"lat": -17.3106, "lon": 179.4067},
    "Lau Group Solar Array": {"lat": -18.2000, "lon": 181.2000}, # Handles the 180° Longitude Map Boundary Unwrapping Logic
    "Taveuni Agricultural Hub": {"lat": -16.8286, "lon": 179.9431},
    "Vanua Levu Roadworks": {"lat": -16.4333, "lon": 179.3333},
    "Suva Port Expansion": {"lat": -18.1416, "lon": 178.4419}
}

# --- 3. HARDWARE-ACCELERATED ISOMETRIC 3D CANVAS & GLASS HUD ENGINE INJESTION ---
st.markdown(
    """
    <style>
    /* Fixed Map Clicks & Canvas Isolation Block */
    div[data-testid="stMainBlockContainer"] {
        position: relative !important;
        background-color: #0D3A3B !important;
        z-index: 1 !important;
        overflow: visible !important;
    }

    div[data-testid="stMainBlockContainer"]::before {
        content: "";
        position: fixed;
        top: -20%;
        left: -20%;
        width: 140%;
        height: 140%;
        z-index: -1; /* Drops back floor to prevent intercepting pointer metrics */
        pointer-events: none !important;

        /* Accelerated Isometric Matrix Transform Layer */
        transform: perspective(1200px) rotateX(50deg) rotateZ(-18deg) scale(1.1);
        transform-style: preserve-3d;
        backface-visibility: hidden;

        /* Brand Color Grid Core Blueprint: Spruce (#0D3A3B) & Muted Teal (#1F5A5B) */
        background-color: #0D3A3B;
        background-image: 
            linear-gradient(rgba(31, 90, 91, 0.25) 2px, transparent 2px),
            linear-gradient(90deg, rgba(31, 90, 91, 0.25) 2px, transparent 2px);
        background-size: 40px 40px;
        background-position: center center;
        opacity: 0.9;
    }

    /* Isolate native layout layers from canvas grid distortion */
    [data-testid="stHeader"], [data-testid="stSidebar"], div[data-testid="stVerticalBlock"] {
        position: relative !important;
        z-index: 2 !important;
    }

    /* Glassmorphism Panel Blocks: Frost Glass Container Design with Left Crimson Accent Line */
    div[data-testid="stForm"], div[data-testid="stExpander"], .stCard, div[data-testid="elementBlock"] {
        background: rgba(31, 90, 91, 0.65) !important;
        backdrop-filter: blur(12px) !important;
        -webkit-backdrop-filter: blur(12px) !important;
        border: 1px solid rgba(255, 255, 255, 0.08) !important;
        border-left: 4px solid #C1392B !important; /* Crimson Red Outline Accent Line */
        border-radius: 14px !important;
        padding: 1.5rem !important;
        margin-bottom: 1.25rem !important;
        box-shadow: 0 10px 32px 0 rgba(13, 58, 59, 0.4) !important;
        transition: border-color 0.2s ease, box-shadow 0.2s ease;
    }

    div[data-testid="stForm"]:hover, div[data-testid="stExpander"]:hover {
        border-right: 1px solid rgba(255, 255, 255, 0.18) !important;
        border-top: 1px solid rgba(255, 255, 255, 0.18) !important;
        border-bottom: 1px solid rgba(255, 255, 255, 0.18) !important;
        box-shadow: 0 16px 48px 0 rgba(13, 58, 59, 0.55) !important;
    }

    /* High-Contrast Telemetry Typography Structure (Electric Lime // Monospace) */
    h1, h2, h3, h4, h5, h6, label, [data-testid="stMetricLabel"] p, .stWidgetLabel p {
        color: #CCFF00 !important;
        font-family: 'Courier New', Courier, monospace !important;
        font-weight: 900 !important;
        letter-spacing: -0.03em !important;
        text-transform: uppercase !important;
    }

    /* Transmission Data Log Neutralization - Insulates text area to avoid forced upper-casing */
    .stMarkdown p, .stMarkdown li, div[data-testid="stDataFrame"] text, textarea, .stSubheader p {
        color: #E6F2F2 !important;
        font-family: 'Courier New', Courier, monospace !important;
        font-weight: 700 !important;
        text-transform: none !important;
        letter-spacing: normal !important;
    }

    /* Form Fields Styling Sync */
    input, textarea, select {
        background-color: #0D3A3B !important;
        border: 1px solid rgba(255, 255, 255, 0.1) !important;
        color: #E6F2F2 !important;
    }
    </style>
    """,
    unsafe_allow_html=True
)

# --- 4. DECOUPLED AUDIO TEXT-BRIDGE PROCESSING PIPELINE ---
def process_voice_transmission(audio_bytes):
    """
    Two-Step Tactical Pipeline:
    Step 1: Outsource raw binary voice data stream directly to Whisper STT Endpoint.
    Step 2: Stream extracted plain-text transcript to a Structured LLM JSON parser.
    """
    try:
        with st.status("📡 Initializing Field Tactical Uplink...", state="running") as status:

            # --- STEP 1: VOICE-TO-TEXT BRIDGE ---
            status.update(label="🎙️ Text-Bridge Active: Transcribing Raw Audio Stream...")
            whisper_url = "https://api.openai.com/v1/audio/transcriptions"
            whisper_headers = {"Authorization": f"Bearer {OPENAI_API_KEY}"}
            files = {"file": ("report.wav", audio_bytes, "audio/wav")}
            whisper_data = {"model": "whisper-1"}

            whisper_response = requests.post(whisper_url, headers=whisper_headers, files=files, data=whisper_data)
            if whisper_response.status_code != 200:
                raise Exception(f"Whisper Bridge Matrix Refused Payload: {whisper_response.text}")

            transcript_text = whisper_response.json().get("text", "")
            if not transcript_text:
                raise Exception("The Text-Bridge resolved an empty or broken transcription stream.")

            # --- STEP 2: STRUCTURED SCHEMA DATA EXTRACTION ---
            status.update(label="🧠 Extraction Engine Active: Restructuring Geospatial Payload...")
            llm_url = "https://api.openai.com/v1/chat/completions"
            llm_headers = {
                "Content-Type": "application/json",
                "Authorization": f"Bearer {OPENAI_API_KEY}"
            }

            system_instruction = (
                "You are an expert GIS routing agent for the Ministry of Rural and Maritime Development, Fiji.\n"
                "Analyze the provided text report and parse data elements into a strict, single JSON object layout.\n"
                "The JSON schema MUST container exactly these keys: 'project_name', 'status', 'notes', 'agent', and 'original_transcript'.\n"
                f"The value for 'project_name' MUST strictly match one of these verified registry strings: {OFFICIAL_PROJECT_REGISTRY}.\n"
                f"Populate the 'original_transcript' key precisely with this text parameter: \"{transcript_text}\""
            )

            payload = {
                "model": "gpt-4o-mini", # Keeps computational weight and execution duration locked to a minimum
                "messages": [
                    {"role": "system", "content": system_instruction},
                    {"role": "user", "content": f"Parse this operational field report transcript: {transcript_text}"}
                ],
                "response_format": { "type": "json_object" } # Guard rails locking structural output formatting
            }

            llm_response = requests.post(llm_url, headers=llm_headers, json=payload)
            if llm_response.status_code != 200:
                raise Exception(f"Extraction Model Drop Event: {llm_response.text}")

            clean_json_payload = json.loads(llm_response.json()['choices'][0]['message']['content'])

            # --- STEP 3: PERSISTENCE & COMPONENT STATE FORCED RE-SYNCHRONIZATION ---
            status.update(label="💾 Writing Structured Metadata Elements to Supabase Node...")
            db.table("reports").insert(clean_json_payload).execute()

            status.update(label="✅ GIS Pipeline Synchronization Complete!", state="complete")
            st.balloons()

            # Direct runtime reset loop to dynamically force structural frame re-evaluation
            st.rerun()

    except Exception as e:
        st.error(f"⚠️ Tactical Transmission Interruption: {e}")

# --- 5. DATA AQUISITION LAYER (SUPABASE) ---
try:
    res = db.table("reports").select("*").execute()
    # Safely unpack data into rows list
    rows = res.data if hasattr(res, 'data') else res
    df = pd.DataFrame(rows)
except Exception as e:
    df = pd.DataFrame()
    st.error(f"Database Query Collision: {e}")

# --- 6. CORE COMMAND COCKPIT UI LAYOUT ---
st.title("🇫🇯 Fiji Infrastructure Voice-to-GIS Tracker")
st.subheader("Tactical Command Console // Ministry of Rural and Maritime Development")

# Primary Split Layout Grid Frame
left_pane, right_pane = st.columns([1, 1])

with left_pane:
    # Outer Spatial Anchor Container mapping to Glassmorphism formatting
    with st.container(border=False):
        st.write("### 🎙️ Audio Ingestion Portal")
        st.write("Field operators report system observations directly via standard encrypted radio WAV streams.")

        audio_file = st.file_uploader("Upload Tactical Audio Report File (.WAV)", type=["wav"])
        if audio_file is not None:
            audio_bytes = audio_file.read()
            if st.button("🚀 Process & Dispatch Audio Pipeline"):
                process_voice_transmission(audio_bytes)

    with st.container(border=False):
        st.write("### 📊 Active Node Telemetry Metrics")
        if not df.empty:
            total_transmissions = len(df)
            latest_agent = df.iloc[-1]['agent'] if 'agent' in df.columns else "UNKNOWN"

            m_col1, m_col2 = st.columns(2)
            with m_col1:
                st.metric(label="🛰️ Synchronized Reports", value=str(total_transmissions), delta="Live Feed Online")
            with m_col2:
                st.metric(label="🧑‍💻 Latest Reporting Agent", value=str(latest_agent))
        else:
            st.info("System running in listening mode. Awaiting incoming field audio payloads.")

with right_pane:
    with st.container(border=False):
        st.write("### 🗺️ Real-Time Regional GIS Geospatial Canvas")

        # Initialize Folium Canvas centered cleanly on the center coordinate group of Fiji
        m = folium.Map(location=[-17.7134, 178.0650], zoom_start=7, tiles="OpenStreetMap")

        # Render dynamic vector coordinate overlays if live rows exist inside database
        if not df.empty:
            for _, row in df.iterrows():
                proj_name = row.get('project_name', '')
                if proj_name in PROJECT_LOCATIONS:
                    loc = PROJECT_LOCATIONS[proj_name]
                    status_text = row.get('status', 'Unverified')
                    agent_id = row.get('agent', 'Unknown')

                    # Tooltip/Popup markup compilation
                    popup_content = f"""
                    <div style='font-family: monospace; color:#0D3A3B; font-size:12px;'>
                        <b>PROJECT:</b> {proj_name}<br>
                        <b>STATUS:</b> <span style='color:#C1392B;'>{status_text}</span><br>
                        <b>AGENT:</b> {agent_id}
                    </div>
                    """

                    folium.Marker(
                        location=[loc['lat'], loc['lon']],
                        popup=folium.Popup(popup_content, max_width=250),
                        tooltip=f"{proj_name} [{status_text}]",
                        icon=folium.Icon(color="darkblue" if "Solar" in proj_name else "orange", icon="info-sign")
                    ).add_to(m)

        # Reactive state frame lockdown injection forcing immediate map canvas key redraws on row modifications
        st_folium(m, width="100%", height=420, key=f"map_viewport_node_{len(df)}")

# --- 7. TABULAR METADATA LOG STREAM ---
st.write("### 📋 Historic Registry Log Transmission Data Stream")
with st.container(border=False):
    if not df.empty:
        # Re-index table layout sequence for readable telemetry review
        ordered_columns = [col for col in ['project_name', 'status', 'agent', 'notes', 'original_transcript'] if col in df.columns]
        st.dataframe(df[ordered_columns], use_container_width=True)
    else:
        st.warning("No tabular logs found inside active database nodes.")