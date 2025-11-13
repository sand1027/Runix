# Resonix Chrome Extension

## Installation (Developer Mode)

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top-right)
3. Click "Load unpacked"
4. Select this folder (`chrome-extension`)
5. The extension will appear in your toolbar

## Usage

1. Click the Resonix icon in your Chrome toolbar
2. Paste a job description
3. Click "Analyze with AI"
4. View your ATS score instantly
5. Click "Open Full Dashboard" for detailed analysis

## Requirements

- Backend server running on `http://localhost:3001`
- Make sure the Resonix backend is started before using the extension

## Features

- ✨ Instant ATS score analysis
- 📊 Skills matching metrics
- 🚀 Quick job description analysis
- 🔗 Direct link to full dashboard

## Troubleshooting

**Extension not working?**
- Make sure backend is running: `cd reasonix-backend && npm run dev`
- Check if `http://localhost:3001/health` returns `{"status":"ok"}`

**Can't see the extension?**
- Click the puzzle icon in Chrome toolbar
- Pin the Resonix extension for easy access
