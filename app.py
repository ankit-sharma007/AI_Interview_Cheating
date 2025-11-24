"""
VoiceAI Desktop Application
A modern voice-powered AI assistant for Windows
"""

import eel
import sys
import os

# Initialize Eel with the web folder
eel.init('web')

# Python functions that can be called from JavaScript
@eel.expose
def get_app_version():
    """Return the application version"""
    return "1.0.0"

@eel.expose
def save_settings_to_file(settings):
    """Save settings to a local file (optional enhancement)"""
    try:
        import json
        with open('settings.json', 'w') as f:
            json.dump(settings, f, indent=2)
        return True
    except Exception as e:
        print(f"Error saving settings: {e}")
        return False

@eel.expose
def load_settings_from_file():
    """Load settings from a local file (optional enhancement)"""
    try:
        import json
        if os.path.exists('settings.json'):
            with open('settings.json', 'r') as f:
                return json.load(f)
        return None
    except Exception as e:
        print(f"Error loading settings: {e}")
        return None

def main():
    """Main application entry point"""
    try:
        # Start the application
        eel.start(
            'index.html',
            size=(1400, 900),
            port=8080,
            mode='chrome',  # Uses Chrome/Edge in app mode
            close_callback=lambda page, sockets: sys.exit(0)
        )
    except (SystemExit, KeyboardInterrupt):
        print("Application closed")
    except Exception as e:
        print(f"Error starting application: {e}")
        sys.exit(1)

if __name__ == '__main__':
    main()
