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
    # Start ADK web UI using the CLI
    # The programmatic API start_web_ui is not available on the Agent object directly
    import subprocess
    import sys
    
    print("Starting ADK Web UI...")
    try:
        # Run 'adk web .' assuming we are in the backend directory which contains the agent package
        subprocess.run(["adk", "web", "."], check=True)
    except KeyboardInterrupt:
        print("\nStopped ADK Web UI")
    except Exception as e:
        print(f"Error running ADK Web UI: {e}")
