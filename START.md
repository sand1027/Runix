# 🚀 Resonix - Quick Start Guide

## Start All Services

### 1. Frontend (Next.js)
```bash
cd reasonix
npm run dev
```
Visit: http://localhost:3000

### 2. Backend (Node.js API)
```bash
cd reasonix-backend
npm install
npm run dev
```
Running on: http://localhost:3001

### 3. AI Service (Rust)
```bash
cd reasonix-backend/ai-service
cargo run
```
Running on: http://localhost:8080

### 4. MongoDB
```bash
brew services start mongodb-community
# or
mongod --dbpath=/usr/local/var/mongodb
```

## Chrome Extension

1. Open Chrome: `chrome://extensions/`
2. Enable "Developer mode"
3. Click "Load unpacked"
4. Select `/chrome-extension` folder

## Test the Flow

1. Go to http://localhost:3000
2. Click "Get Started Free" or "Try Free Analysis"
3. Paste a job description
4. Click "Analyze with AI"
5. View comprehensive insights!

## Troubleshooting

**Tailwind not working?**
```bash
cd reasonix
rm -rf .next
npm run dev
```

**Backend not connecting?**
- Check MongoDB is running: `brew services list`
- Check AI service is running: `curl http://localhost:8080/health`
- Check backend is running: `curl http://localhost:3001/health`

**Chrome extension not working?**
- Make sure backend is running on port 3001
- Check console for errors in extension popup
