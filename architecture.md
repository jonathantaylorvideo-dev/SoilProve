# Soil Prove: Architecture Overview

Soil Prove is a specialized "Tractor-Cab OS" designed for high-precision agronomic data ingestion and ROI justification. It follows a **Local-First, Cloud-Synced** philosophy to ensure operational resilience in connectivity-constrained environments.

## 1. Design Principles

*   **Data Sovereignty**: Every observation is committed to a local JSON ledger (`telemetry_audit.json`) before cloud synchronization.
*   **Justification Logic**: Uses a local Justification Agent to compare real-time evidence against historical/peer data to provide ROI proof.
*   **Spatial Grounding**: Dual-track GPS stabilization (Satellite vs. Network) providing sub-meter accuracy (feet).
*   **Financial Proof**: Accumulative financial ledger calculating real-time "Field Financial Recovery" (ROI).

## 2. System Sequence Flow

This diagram depicts the "Integrated Flow" from hardware capture to financial justification.

```mermaid
sequenceDiagram
    autonumber
    participant Op as Operator
    participant UI as Capture UI
    participant Orch as DataOrchestrator
    participant Core as Justification Agent (Local)
    participant Store as Financial Ledger (Zustand)
    participant HUD as Accumulative HUD
    participant Cloud as Supabase / External APIs

    Op->>UI: Push Capture (Media + Context)
    UI->>Orch: executeFieldOrchestration(idKey, mediaFile)
    
    activate Orch
    
    rect rgb(31, 90, 91)
        Note right of Orch: API Boundary: External Grounding
        Orch->>Cloud: GET api.soilweb.gov/query
        Orch->>Cloud: GET api.weather.gov/forecast
    end
    
    Orch->>Core: Analyze(Media + Historical Context + SoilWeb)
    
    note over Core: Justification Logic:<br/>1. Compare real-time vs historical.<br/>2. Calculate ROI.<br/>3. Generate textual evidence.
    
    Core-->>Orch: FieldReport {savings: X, justification: Y, mediaRef: Z}
    
    Orch->>Store: addReport(report)
    
    note over Store: LEDGER UPDATE:<br/>1. Save report to array.<br/>2. Reduce array to calculate<br/>sum(savings).
    
    Store-->>HUD: Trigger State Update
    HUD-->>Op: Refresh HUD Counter: "$ +X,XXX"
    
    rect rgb(31, 90, 91)
        Note right of Orch: API Boundary: Cloud Sync
        Orch->>Cloud: POST /rest/v1/telemetry_sync
    end
    
    deactivate Orch
```

## 3. Frontend Layering (Absolute Viewport Orchestration)

The UI uses an absolute layering strategy to ensure the map foundation remains interactive while the technical HUD floats on top.

*   **Layer 0: Spatial Foundation (`FieldMap.tsx`)**
    *   Full-screen Leaflet instance with dual-track coordinate smoothing.
    *   Field construction mode for defining digital boundaries.
*   **Layer 1: Technical HUD (`NitrogenOptimizationEngine.tsx`)**
    *   The primary state orchestrator and parallax engine.
    *   Houses the **FloatingCommandDock** (Unified Camera/Voice triggers).
*   **Layer 2: Command & Control (`ControlDock.tsx`)**
    *   **Accumulative HUD**: Real-time financial readout strip showing Traditional vs. Optimized spend.

## 4. The Justification Agent (Backend)

Located in `backend/server.py`, the core utilizes Gemini 3.5 Flash to perform agentic reasoning.

| Agent | Model | Responsibility |
| :--- | :--- | :--- |
| **Multimodal Agent** | Gemini 3.5 Flash | Analyzes visual field evidence (e.g., Nitrogen yellowing). |
| **Voice Communicator** | Gemini 3.5 Flash | Extracts agronomic intent from hands-busy transcripts. |
| **Speech Generator** | Gemini 3.1 TTS | Converts AI rationale into audio feedback. |
| **Data Orchestrator** | Python Logic | Writes to the local audit ledger to ensure sovereignty. |

## 5. Access Control (Operator Roles)

| Role | Permissions |
| :--- | :--- |
| **Administrator** | Full system config, chaos testing, field building, ID renaming. |
| **Farm Manager** | Operational settings, field building, financial oversight. |
| **Farm Hand** | Data ingestion (Capture/Telemetry), Map navigation. |
| **Stakeholder** | Read-only observation, high-level financial summary. |
```

This document is now ready to serve as the "Technical Soul" of your repository. It explains the "Why" and the "How" of the system, making it very accessible for anyone reviewing the code.

<!--
[PROMPT_SUGGESTION]How can I update the 'ReportModal' to display the results from the Justification Agent, including peer and historical benchmarks?[/PROMPT_SUGGESTION]
[PROMPT_SUGGESTION]Can you help me implement a 'Syncing' pulse animation on the HUD navigation when the API Boundary sync is active?[/PROMPT_SUGGESTION]
