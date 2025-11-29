"""
ADK Web UI for testing Salez AI Agent
Run this file to start the ADK web interface.
"""
import os
from dotenv import load_dotenv

load_dotenv()

# Import the ADK agent
from agent.salez_adk_agent import salez_adk_agent

if __name__ == "__main__":
    # Start ADK web UI
    # This will launch a web interface at http://localhost:8000
    salez_adk_agent.start_web_ui(
        host="0.0.0.0",
        port=8000,
        debug=True
    )
