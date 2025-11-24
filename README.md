# VoiceAI Desktop Application

A modern, voice-powered AI assistant with a beautiful glassmorphism UI, now available as a Windows desktop application.

## Features

- 🎤 **Voice Recognition** - Speak naturally to interact with AI
- 💬 **Normal Chat Mode** - Traditional text-based conversation
- 🔄 **Continuous Mode** - Always-on listening for hands-free operation
- 🎨 **Modern UI** - Beautiful glassmorphism design with dark/light themes
- 💾 **History** - Save and load conversation history
- 🌍 **Multi-language** - Support for 11+ languages
- 📱 **Responsive** - Works on all screen sizes

## Installation

### Prerequisites

- **Python 3.8 or higher** - [Download Python](https://www.python.org/downloads/)
- **Windows 10/11** - Required for desktop application
- **Chrome or Edge browser** - Used for rendering (installed automatically with Windows)

### Quick Start

1. **Install Dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

2. **Run the Application:**
   ```bash
   python app.py
   ```
   
   Or simply double-click `run.bat`

## Building Standalone Executable

To create a standalone `.exe` file that doesn't require Python:

1. **Run the build script:**
   ```bash
   build.bat
   ```

2. **Find your executable:**
   - Location: `dist\VoiceAI.exe`
   - This file can be distributed and run on any Windows PC without Python installed

## Configuration

### API Setup

1. Get your OpenRouter API key from [openrouter.ai/keys](https://openrouter.ai/keys)
2. Open the application
3. Click the Settings icon (⚙️)
4. Enter your API key and preferred model
5. Click "Save Settings"

### Microphone Access

The application will request microphone access on first use. Click "Grant Access" to enable voice features.

## Project Structure

```
voiceai/
├── app.py              # Main Python application
├── requirements.txt    # Python dependencies
├── setup.py           # Setup configuration
├── build.bat          # Build script for Windows
├── run.bat            # Quick run script
├── README.md          # This file
└── web/               # Web application files
    ├── index.html     # Main HTML
    ├── styles.css     # Styles
    └── app.js         # JavaScript logic
```

## Usage

### Normal Chat Mode

1. Type your message in the input box
2. Or click the microphone button to speak
3. Press Enter or click Send

### Continuous Mode

1. Click the "Continuous" tab
2. Click "Start" to begin always-on listening
3. Speak naturally - your speech appears in real-time
4. Use "Pause" to temporarily stop listening
5. Use "Stop" to end the session

## Keyboard Shortcuts

- **Enter** - Send message
- **Ctrl+/** - Toggle settings
- **Esc** - Close settings/modals

## Troubleshooting

### Application won't start

- Ensure Python 3.8+ is installed: `python --version`
- Install dependencies: `pip install -r requirements.txt`
- Check if port 8080 is available

### Microphone not working

- Grant microphone permissions in Windows Settings
- Check browser permissions (Chrome/Edge)
- Ensure microphone is set as default device

### API errors

- Verify your API key is correct
- Check your internet connection
- Ensure you have credits on OpenRouter

## Development

### Running in Development Mode

```bash
python app.py
```

The application will open in a Chrome/Edge window. Changes to HTML/CSS/JS files will require a restart.

### Adding Python Backend Features

You can add Python functions that JavaScript can call:

```python
@eel.expose
def my_python_function(data):
    # Process data
    return result
```

Call from JavaScript:
```javascript
eel.my_python_function(data)((result) => {
    console.log(result);
});
```

## Building for Distribution

### Create Installer (Optional)

Use Inno Setup or NSIS to create a professional installer:

1. Install [Inno Setup](https://jrsoftware.org/isinfo.php)
2. Create an installer script
3. Include the `dist\VoiceAI.exe` file

## Technologies Used

- **Python** - Backend and desktop wrapper
- **Eel** - Python-JavaScript bridge
- **HTML/CSS/JavaScript** - Frontend UI
- **Web Speech API** - Voice recognition
- **OpenRouter API** - AI responses

## License

This project is provided as-is for personal use.

## Support

For issues or questions:
1. Check the Troubleshooting section
2. Review OpenRouter documentation
3. Ensure all dependencies are installed

## Credits

Built with modern web technologies and Python for a seamless desktop experience.

---

**Enjoy your VoiceAI Desktop Application! 🎉**
