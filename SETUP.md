# 🚀 Resonix Setup Guide

## Quick Start

### 1. Start Frontend
```bash
cd reasonix
npm run dev
```
Visit: http://localhost:3000

### 2. Start Backend
```bash
cd reasonix-backend
npm install
npm run dev
```

### 3. Start AI Service
```bash
cd reasonix-backend/ai-service
cargo run
```

### 4. Start MongoDB
```bash
brew services start mongodb-community
```

## Chrome Extension Setup

### Development Testing
1. Open Chrome: `chrome://extensions/`
2. Enable "Developer mode" (top right toggle)
3. Click "Load unpacked"
4. Select: `/Users/sandeepv/Desktop/Resonix/chrome-extension`
5. Extension loaded! Click icon to test

### Publishing to Chrome Web Store
1. Create ZIP:
```bash
cd chrome-extension
zip -r resonix-extension.zip . -x "*.DS_Store"
```

2. Go to: https://chrome.google.com/webstore/devconsole
3. Pay $5 one-time developer fee
4. Click "New Item" → Upload ZIP
5. Fill store listing details
6. Submit for review (1-3 days)

## Features
✅ Animated landing page with particle effects
✅ Resume upload with drag & drop
✅ Job description analysis
✅ ATS scoring
✅ Skills gap analysis
✅ AI recommendations
✅ Chrome extension
