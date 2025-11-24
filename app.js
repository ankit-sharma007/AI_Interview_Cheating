// App State
let isListening = false;
let recognition = null;
let apiKey = '';
let modelName = 'openai/gpt-4o';
let userRole = '';
let responseLength = 'medium';
let language = 'en';
let saveHistory = true;
let voiceEnabled = false;
let conversationHistory = [];
let isDarkTheme = false;
let continuousMode = false;
let isSpeaking = false;
let fullConversationHistory = [];
let shouldAutoRestart = true; // Flag to control auto-restart in continuous mode

// Initialize Speech Recognition
function initSpeechRecognition() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        console.error('Speech recognition not supported');
        alert('Speech recognition is not supported in your browser. Please use Chrome or Edge.');
        return null;
    }

    const recognitionInstance = new SpeechRecognition();
    recognitionInstance.continuous = continuousMode;
    recognitionInstance.interimResults = continuousMode;
    recognitionInstance.lang = 'en-US';

    recognitionInstance.onresult = (event) => {
        const transcript = event.results[event.results.length - 1][0].transcript;
        const isFinal = event.results[event.results.length - 1].isFinal;

        if (continuousMode) {
            // In continuous mode, show interim results
            if (!isFinal) {
                showInterimTranscript(transcript);
            } else {
                handleUserInput(transcript);
            }
        } else {
            handleUserInput(transcript);
        }
    };

    recognitionInstance.onerror = (event) => {
        console.error('Speech recognition error:', event.error);

        if (event.error === 'aborted' || event.error === 'no-speech') {
            if (continuousMode && isListening) {
                // Restart in continuous mode
                setTimeout(() => {
                    if (continuousMode && isListening) {
                        try {
                            recognition.start();
                        } catch (e) {
                            console.log('Could not restart recognition');
                        }
                    }
                }, 100);
            } else {
                stopListening();
            }
        } else if (event.error === 'not-allowed') {
            alert('Microphone access denied. Please allow microphone access in your browser settings.');
            stopListening();
            if (continuousMode) {
                stopContinuousListening();
            }
        } else {
            stopListening();
        }
    };

    recognitionInstance.onend = () => {
        if (continuousMode && isListening && !isSpeaking && shouldAutoRestart) {
            // Auto-restart in continuous mode
            setTimeout(() => {
                if (continuousMode && isListening && !isSpeaking && shouldAutoRestart) {
                    try {
                        recognition.start();
                    } catch (e) {
                        console.log('Could not restart recognition');
                    }
                }
            }, 100);
        } else if (isListening) {
            stopListening();
        }
    };

    recognitionInstance.onstart = () => {
        console.log('Speech recognition started');
    };

    return recognitionInstance;
}

// Show interim transcript
function showInterimTranscript(text) {
    const indicator = document.getElementById('listeningIndicator');
    if (indicator) {
        indicator.innerHTML = `<span class="pulse-dot"></span> "${text}"`;
    }
    
    // Update continuous mode transcript display
    const transcriptDisplay = document.getElementById('continuousTranscript');
    if (transcriptDisplay && continuousMode) {
        transcriptDisplay.textContent = text;
    }
}



// Save settings to localStorage
function saveSettings() {
    apiKey = document.getElementById('apiKey').value.trim();
    modelName = document.getElementById('modelName').value.trim();
    userRole = document.getElementById('userRole').value.trim();
    responseLength = document.getElementById('responseLength').value;
    language = document.getElementById('language').value;
    saveHistory = document.getElementById('saveHistory').checked;

    if (!apiKey || !modelName) {
        showStatus('Please fill in API key and model name', 'error');
        return;
    }

    localStorage.setItem('openrouter_api_key', apiKey);
    localStorage.setItem('openrouter_model', modelName);
    localStorage.setItem('user_role', userRole);
    localStorage.setItem('response_length', responseLength);
    localStorage.setItem('language', language);
    localStorage.setItem('save_history', saveHistory);

    showStatus('Settings saved successfully!', 'success');
}

// Test API connection
async function testConnection() {
    const testApiKey = document.getElementById('apiKey').value.trim();
    const testModel = document.getElementById('modelName').value.trim();

    if (!testApiKey || !testModel) {
        showStatus('Please fill in all fields', 'error');
        return;
    }

    showStatus('Testing connection...', 'success');

    try {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${testApiKey}`,
                'HTTP-Referer': window.location.href,
                'X-Title': 'VoiceAI Chat',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: testModel,
                messages: [{
                    role: 'user',
                    content: 'Hi',
                }],
            }),
        });

        if (response.ok) {
            showStatus('✓ Connection successful!', 'success');
        } else {
            const error = await response.json();
            showStatus(`✗ Connection failed: ${error.error?.message || 'Unknown error'}`, 'error');
        }
    } catch (error) {
        showStatus(`✗ Connection failed: ${error.message}`, 'error');
    }
}

// Show status message
function showStatus(message, type) {
    const statusEl = document.getElementById('connectionStatus');
    statusEl.textContent = message;
    statusEl.className = `status-message ${type}`;
}

// Toggle settings panel
function toggleSettings() {
    const panel = document.getElementById('settingsPanel');
    panel.classList.toggle('active');
}

// Toggle listening
function toggleListening() {
    if (!apiKey) {
        alert('Please configure your API key in settings first!');
        toggleSettings();
        return;
    }

    // Initialize recognition only once
    if (!recognition) {
        recognition = initSpeechRecognition();
        if (!recognition) return;
    }

    if (isListening) {
        try {
            recognition.stop();
        } catch (e) {
            console.log('Recognition already stopped');
            stopListening();
        }
    } else {
        try {
            startListening();
            recognition.start();
        } catch (e) {
            console.error('Failed to start recognition:', e);
            stopListening();
            // If it fails, try to reinitialize
            recognition = null;
            setTimeout(() => toggleListening(), 100);
        }
    }
}

// Start listening
function startListening() {
    isListening = true;
    
    // Update normal mode UI
    const listenBtn = document.getElementById('listenBtn');
    const listenText = document.getElementById('listenText');
    const listeningIndicator = document.getElementById('listeningIndicator');
    
    if (listenBtn) listenBtn.classList.add('listening');
    if (listenText) listenText.textContent = 'Listening...';
    if (listeningIndicator) listeningIndicator.classList.remove('hidden');
}

// Stop listening
function stopListening() {
    isListening = false;
    
    // Update normal mode UI
    const listenBtn = document.getElementById('listenBtn');
    const listenText = document.getElementById('listenText');
    const listeningIndicator = document.getElementById('listeningIndicator');
    
    if (listenBtn) listenBtn.classList.remove('listening');
    if (listenText) listenText.textContent = 'Click to Speak';
    if (listeningIndicator) listeningIndicator.classList.add('hidden');
}

// Handle user input
async function handleUserInput(text) {
    if (!text.trim()) return;

    // Clear continuous mode transcript display
    const transcriptDisplay = document.getElementById('continuousTranscript');
    if (transcriptDisplay && continuousMode) {
        transcriptDisplay.textContent = '';
    }

    // Add user message to chat
    addMessage(text, 'user');

    // Send to AI and get response
    await sendToAI(text);
}

// Add message to chat
function addMessage(text, sender, isTyping = false) {
    const chatMessages = document.getElementById('chatMessages');

    // Remove welcome message if exists
    const welcomeMsg = chatMessages.querySelector('.welcome-screen');
    if (welcomeMsg) {
        welcomeMsg.remove();
    }

    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}`;

    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = sender === 'user' ? 'U' : 'AI';

    const content = document.createElement('div');
    content.className = 'message-content';

    if (isTyping) {
        content.innerHTML = '<div class="typing-indicator"><span></span><span></span><span></span></div>';
    } else {
        content.textContent = text;

        // Add copy button for AI messages
        if (sender === 'ai') {
            const copyBtn = document.createElement('button');
            copyBtn.className = 'copy-btn';
            copyBtn.innerHTML = '📋';
            copyBtn.title = 'Copy message';
            copyBtn.onclick = () => copyToClipboard(text, copyBtn);
            content.appendChild(copyBtn);
        }
    }

    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);
    chatMessages.appendChild(messageDiv);

    // Save to history
    if (saveHistory && !isTyping) {
        conversationHistory.push({ sender, text, timestamp: Date.now() });
        saveConversationHistory();
    }

    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;

    return messageDiv;
}

// Type text letter by letter
async function typeMessage(messageDiv, text) {
    const content = messageDiv.querySelector('.message-content');
    content.textContent = '';

    const words = text.split(' ');
    for (let i = 0; i < words.length; i++) {
        content.textContent += (i > 0 ? ' ' : '') + words[i];

        // Scroll to bottom
        const chatMessages = document.getElementById('chatMessages');
        chatMessages.scrollTop = chatMessages.scrollHeight;

        // Delay between words (faster typing)
        await new Promise(resolve => setTimeout(resolve, 30));
    }
}

// Build system prompt based on settings
function buildSystemPrompt() {
    const lengthInstructions = {
        short: 'Keep responses brief and concise (1-2 sentences).',
        medium: 'Provide moderate length responses (2-4 sentences).',
        long: 'Give detailed and comprehensive responses.'
    };

    const languageNames = {
        en: 'English', es: 'Spanish', fr: 'French', de: 'German',
        it: 'Italian', pt: 'Portuguese', zh: 'Chinese', ja: 'Japanese',
        ko: 'Korean', ar: 'Arabic', hi: 'Hindi'
    };

    let systemPrompt = lengthInstructions[responseLength] || lengthInstructions.medium;

    if (continuousMode) {
        systemPrompt = 'You are a helpful, friendly AI assistant in a natural voice conversation. Respond conversationally and naturally, as if speaking to someone. Keep responses concise and engaging. Be warm and personable.';
    }

    if (language !== 'en') {
        systemPrompt += ` Always respond in ${languageNames[language]}.`;
    }

    if (userRole) {
        systemPrompt = `You are a ${userRole}. ${systemPrompt}`;
    }

    return systemPrompt;
}

// Send message to AI
async function sendToAI(userMessage) {
    // Show loading indicator
    const loadingMsg = addMessage('', 'ai', true);

    try {
        const messages = [];

        // Add system prompt
        const systemPrompt = buildSystemPrompt();
        if (systemPrompt) {
            messages.push({
                role: 'system',
                content: systemPrompt
            });
        }

        // In continuous mode, include conversation context
        if (continuousMode && fullConversationHistory.length > 0) {
            // Include last 10 messages for context
            const recentHistory = fullConversationHistory.slice(-10);
            messages.push(...recentHistory);
        }

        messages.push({
            role: 'user',
            content: userMessage
        });

        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'HTTP-Referer': window.location.href,
                'X-Title': 'VoiceAI Chat',
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: modelName,
                messages: messages,
            }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error?.message || 'API request failed');
        }

        const data = await response.json();
        const aiResponse = data.choices[0].message.content;

        // Save to full conversation history
        if (continuousMode) {
            fullConversationHistory.push({ role: 'user', content: userMessage });
            fullConversationHistory.push({ role: 'assistant', content: aiResponse });
        }

        // Remove loading indicator and type the response
        if (continuousMode) {
            // Faster display in continuous mode - no voice
            loadingMsg.remove();
            addMessage(aiResponse, 'ai');
        } else {
            await typeMessage(loadingMsg, aiResponse);
            // Speak the response only in normal mode
            await speakTextAsync(aiResponse);
        }

    } catch (error) {
        console.error('Error sending to AI:', error);
        loadingMsg.remove();
        addMessage(`Error: ${error.message}`, 'ai');
    }
}

// Text to speech
function speakText(text) {
    if (voiceEnabled && !continuousMode && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        utterance.volume = 1.0;
        window.speechSynthesis.speak(utterance);
    }
}

// Async version for normal mode
async function speakTextAsync(text) {
    if (voiceEnabled && !continuousMode && 'speechSynthesis' in window) {
        isSpeaking = true;
        window.speechSynthesis.cancel();

        return new Promise((resolve) => {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 1.1;
            utterance.pitch = 1.0;
            utterance.volume = 1.0;

            utterance.onend = () => {
                isSpeaking = false;
                resolve();
            };

            utterance.onerror = () => {
                isSpeaking = false;
                resolve();
            };

            window.speechSynthesis.speak(utterance);
        });
    }
    isSpeaking = false;
    return Promise.resolve();
}



// Toggle voice
function toggleVoice() {
    voiceEnabled = !voiceEnabled;
    localStorage.setItem('voice_enabled', voiceEnabled);
    updateVoiceStatus();
}

function updateVoiceStatus() {
    const statusEl = document.getElementById('voiceStatus');
    if (statusEl) {
        statusEl.textContent = voiceEnabled ? 'Voice On' : 'Voice Off';
    }
    
    // Update button visual state
    const voiceBtn = document.getElementById('voiceToggle');
    if (voiceBtn) {
        voiceBtn.classList.toggle('active', voiceEnabled);
    }
}

// Toggle theme
function toggleTheme() {
    isDarkTheme = !isDarkTheme; // Variable name kept for compatibility but logic inverted visually
    // If isDarkTheme is false (default), we are in Dark Mode (default CSS).
    // If isDarkTheme is true, we switch to Light Mode.
    // Wait, let's rename the logic to be clearer.
    // Default CSS is Dark. We want to toggle Light.
    // So let's use a new variable or just invert the logic.

    // Let's assume isDarkTheme means "Is Light Theme Active" to avoid renaming everywhere, 
    // OR better, let's just use the class presence.

    const body = document.body;
    body.classList.toggle('light-theme');
    const isLight = body.classList.contains('light-theme');

    // Save preference (we'll save 'light_theme' now)
    localStorage.setItem('light_theme', isLight);

    // Update legacy variable for other functions if needed
    isDarkTheme = !isLight;
    localStorage.setItem('dark_theme', !isLight); // Keep legacy for compatibility

    updateThemeStatus();
}

function updateThemeStatus() {
    const statusEl = document.getElementById('themeStatus');
    if (statusEl) {
        const isLight = document.body.classList.contains('light-theme');
        statusEl.textContent = isLight ? 'Dark' : 'Light'; // Button says what to switch TO
        // Or if it's a status label:
        // statusEl.textContent = isLight ? 'Light Mode' : 'Dark Mode';
        // The original code had "Dark" or "Light" as the status text.
        // Let's make it say the CURRENT mode.
        statusEl.textContent = isLight ? 'Light' : 'Dark';
    }
}

// Send text message
function sendTextMessage() {
    const input = document.getElementById('textInput');
    const text = input.value.trim();
    if (text) {
        handleUserInput(text);
        input.value = '';
    }
}

// Handle key press
function handleKeyPress(event) {
    if (event.key === 'Enter') {
        sendTextMessage();
    }
}

// Send quick message
function sendQuickMessage(message) {
    if (!apiKey) {
        alert('Please configure your API key in settings first!');
        toggleSettings();
        return;
    }
    handleUserInput(message);
}

// Copy to clipboard
function copyToClipboard(text, button) {
    navigator.clipboard.writeText(text).then(() => {
        button.innerHTML = '✓';
        setTimeout(() => {
            button.innerHTML = '📋';
        }, 2000);
    });
}

// Export chat
function exportChat() {
    if (conversationHistory.length === 0) {
        alert('No conversation to export!');
        return;
    }

    let exportText = 'VoiceAI Chat Export\n';
    exportText += '===================\n\n';

    conversationHistory.forEach(msg => {
        const date = new Date(msg.timestamp).toLocaleString();
        exportText += `[${date}] ${msg.sender.toUpperCase()}: ${msg.text}\n\n`;
    });

    const blob = new Blob([exportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `voiceai-chat-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
}

// Save conversation history
function saveConversationHistory() {
    if (saveHistory) {
        localStorage.setItem('conversation_history', JSON.stringify(conversationHistory));
    }
}

// Load conversation history
function loadHistory() {
    const saved = localStorage.getItem('conversation_history');
    if (saved) {
        conversationHistory = JSON.parse(saved);
        const chatMessages = document.getElementById('chatMessages');
        chatMessages.innerHTML = '';

        conversationHistory.forEach(msg => {
            addMessage(msg.text, msg.sender);
        });

        alert('Previous conversation loaded!');
    } else {
        alert('No saved conversation found!');
    }
}

// Clear chat
function clearChat() {
    if (conversationHistory.length > 0) {
        if (!confirm('Clear all messages?')) return;
    }

    const chatMessages = document.getElementById('chatMessages');
    chatMessages.innerHTML = `
        <div class="welcome-screen">
            <div class="welcome-icon">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                    <line x1="12" y1="19" x2="12" y2="23"/>
                </svg>
            </div>
            <h1>Welcome to VoiceAI</h1>
            <p>Your intelligent voice assistant. Start a conversation by speaking or typing.</p>
            <div class="quick-prompts">
                <button class="prompt-chip" onclick="sendQuickMessage('Tell me a joke')">
                    <span class="emoji">😄</span>
                    <span>Tell me a joke</span>
                </button>
                <button class="prompt-chip" onclick="sendQuickMessage('What can you help me with?')">
                    <span class="emoji">💡</span>
                    <span>What can you do?</span>
                </button>
                <button class="prompt-chip" onclick="sendQuickMessage('Give me a productivity tip')">
                    <span class="emoji">⚡</span>
                    <span>Productivity tip</span>
                </button>
            </div>
        </div>
    `;

    conversationHistory = [];
    localStorage.removeItem('conversation_history');
}

// Show temporary message
function showMessage(text) {
    addMessage(text, 'ai');
}

// Load settings from localStorage
function loadSettings() {
    apiKey = localStorage.getItem('openrouter_api_key') || '';
    modelName = localStorage.getItem('openrouter_model') || 'openai/gpt-4o';
    userRole = localStorage.getItem('user_role') || '';
    responseLength = localStorage.getItem('response_length') || 'medium';
    language = localStorage.getItem('language') || 'en';
    saveHistory = localStorage.getItem('save_history') !== 'false';
    voiceEnabled = localStorage.getItem('voice_enabled') === 'true';
    // Check for light theme preference
    const isLight = localStorage.getItem('light_theme') === 'true';

    // Legacy support: if dark_theme was explicitly false, it might mean light?
    // But default was false (which meant light in old app, but dark in new app).
    // Let's rely on the new 'light_theme' key.

    if (isLight) {
        document.body.classList.add('light-theme');
    }

    document.getElementById('apiKey').value = apiKey;
    document.getElementById('modelName').value = modelName;
    document.getElementById('userRole').value = userRole;
    document.getElementById('responseLength').value = responseLength;
    document.getElementById('language').value = language;
    document.getElementById('saveHistory').checked = saveHistory;

    updateVoiceStatus();
    updateThemeStatus();
}

// Request microphone permission
async function requestMicPermission() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        // Stop the stream immediately - we just needed permission
        stream.getTracks().forEach(track => track.stop());

        updateMicPermissionStatus('granted');
        alert('✓ Microphone access granted! You can now use voice features.');

        // Initialize recognition after permission granted
        if (!recognition) {
            recognition = initSpeechRecognition();
        }
    } catch (error) {
        console.error('Microphone permission denied:', error);
        updateMicPermissionStatus('denied');
        alert('❌ Microphone access denied. Please check your browser settings and allow microphone access for this site.');
    }
}

// Check microphone permission status
async function checkMicPermission() {
    try {
        if (navigator.permissions && navigator.permissions.query) {
            const result = await navigator.permissions.query({ name: 'microphone' });
            updateMicPermissionStatus(result.state);

            // Listen for permission changes
            result.onchange = () => {
                updateMicPermissionStatus(result.state);
            };
        } else {
            // Fallback for browsers that don't support permissions API
            updateMicPermissionStatus('unknown');
        }
    } catch (error) {
        console.error('Error checking microphone permission:', error);
        updateMicPermissionStatus('unknown');
    }
}

// Update microphone permission status UI
function updateMicPermissionStatus(state) {
    const dot = document.getElementById('permissionDot');
    const text = document.getElementById('permissionText');

    if (!dot || !text) return;

    switch (state) {
        case 'granted':
            dot.className = 'status-dot granted';
            text.textContent = 'Microphone access granted ✓';
            break;
        case 'denied':
            dot.className = 'status-dot denied';
            text.textContent = 'Microphone access denied ✗';
            break;
        case 'prompt':
            dot.className = 'status-dot prompt';
            text.textContent = 'Microphone permission needed';
            break;
        default:
            dot.className = 'status-dot unknown';
            text.textContent = 'Microphone status unknown';
    }
}

// Tab switching
function switchTab(tabName) {
    // Update tab buttons
    document.querySelectorAll('.mode-tab').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

    // Switch input areas
    const normalInput = document.getElementById('normalInput');
    const continuousInput = document.getElementById('continuousInput');

    if (tabName === 'continuous') {
        // Hide normal input first
        normalInput.style.display = 'none';
        
        // Show continuous input
        continuousInput.style.display = 'block';
        continuousInput.classList.remove('hidden');
        continuousInput.classList.add('continuous-mode');
        
        // Stop normal mode listening if active
        if (isListening && !continuousMode) {
            toggleListening();
        }
    } else {
        // Show normal input
        normalInput.style.display = 'block';
        normalInput.classList.remove('hidden');
        
        // Hide continuous input
        continuousInput.style.display = 'none';
        continuousInput.classList.add('hidden');
        continuousInput.classList.remove('continuous-mode');
        
        // Stop continuous mode if active
        if (continuousMode) {
            stopContinuousListening();
        }
    }
}

// Start continuous listening
function startContinuousListening() {
    if (!apiKey) {
        alert('Please configure your API key in settings first!');
        toggleSettings();
        return;
    }

    // Enable continuous mode
    if (!continuousMode) {
        continuousMode = true;
        localStorage.setItem('continuous_mode', continuousMode);
        
        // Reinitialize recognition with continuous mode
        recognition = initSpeechRecognition();
    }

    // Enable auto-restart
    shouldAutoRestart = true;

    // Start or resume listening
    try {
        // If already listening, don't start again
        if (isListening) {
            return;
        }
        
        startListening();
        recognition.start();
        updateContinuousUI('listening');
    } catch (e) {
        console.error('Failed to start recognition:', e);
        // If start fails, try reinitializing
        recognition = initSpeechRecognition();
        try {
            startListening();
            recognition.start();
            updateContinuousUI('listening');
        } catch (e2) {
            console.error('Failed to restart recognition:', e2);
            stopListening();
            updateContinuousUI('stopped');
        }
    }
}

// Pause continuous listening
function pauseContinuousListening() {
    // Disable auto-restart
    shouldAutoRestart = false;
    
    if (isListening) {
        try {
            recognition.stop();
        } catch (e) {
            console.log('Recognition already stopped');
        }
        stopListening();
    }
    
    // Reinitialize recognition for clean resume
    setTimeout(() => {
        recognition = initSpeechRecognition();
        updateContinuousUI('paused');
    }, 100);
}

// Stop continuous listening
function stopContinuousListening() {
    // Disable auto-restart
    shouldAutoRestart = false;
    
    if (isListening) {
        try {
            recognition.stop();
        } catch (e) {
            console.log('Recognition already stopped');
        }
    }
    
    stopListening();
    continuousMode = false;
    localStorage.setItem('continuous_mode', continuousMode);
    
    // Reinitialize recognition for normal mode
    recognition = initSpeechRecognition();
    
    updateContinuousUI('stopped');
    
    // Clear transcript display
    const transcriptDisplay = document.getElementById('continuousTranscript');
    if (transcriptDisplay) {
        transcriptDisplay.textContent = '';
    }
}

// Update continuous mode UI
function updateContinuousUI(state) {
    const startBtn = document.getElementById('continuousStartBtn');
    const pauseBtn = document.getElementById('continuousPauseBtn');
    const stopBtn = document.getElementById('continuousStopBtn');
    const statusText = document.getElementById('continuousStatusText');
    const statusBadge = document.getElementById('statusBadge');

    if (!startBtn || !pauseBtn || !stopBtn || !statusText) return;

    switch (state) {
        case 'listening':
            startBtn.classList.add('hidden');
            pauseBtn.classList.remove('hidden');
            stopBtn.classList.remove('hidden');
            statusText.textContent = 'Listening...';
            if (statusBadge) statusBadge.classList.add('active');
            break;
        case 'paused':
            startBtn.classList.remove('hidden');
            startBtn.querySelector('span').textContent = 'Resume Listening';
            pauseBtn.classList.add('hidden');
            stopBtn.classList.remove('hidden');
            statusText.textContent = 'Paused';
            if (statusBadge) statusBadge.classList.remove('active');
            break;
        case 'stopped':
            startBtn.classList.remove('hidden');
            startBtn.querySelector('span').textContent = 'Start Listening';
            pauseBtn.classList.add('hidden');
            stopBtn.classList.add('hidden');
            statusText.textContent = '';
            if (statusBadge) statusBadge.classList.remove('active');
            break;
    }
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadSettings();
    checkMicPermission();
    // Initialize speech recognition once on page load
    recognition = initSpeechRecognition();
    
    // Initialize continuous UI
    updateContinuousUI('stopped');
});
