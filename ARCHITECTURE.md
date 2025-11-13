# Resonix Architecture

## System Overview

```mermaid
graph TB
    subgraph "Client Layer"
        CE[Chrome Extension<br/>Manifest V3]
        WA[Next.js Web App<br/>Vercel]
    end
    
    subgraph "Backend - EC2"
        API[Node.js API Server<br/>Express/Fastify]
        RS[Rust AI Service<br/>Port 8080]
    end
    
    subgraph "Data Layer"
        MDB[(MongoDB Atlas)]
        REDIS[(Redis Cache)]
    end
    
    subgraph "AWS Services"
        S3[S3 Storage]
        SES[SES Email]
    end
    
    CE -->|REST API| API
    WA -->|REST API| API
    API --> RS
    API --> MDB
    API --> REDIS
    API --> S3
    API --> SES
    RS --> MDB
    
    style CE fill:#b3e5fc
    style WA fill:#00e5ff
    style API fill:#039be5
    style RS fill:#1976d2
    style MDB fill:#1976d2
```

## Deployment Strategy

### Frontend (Vercel)
- **reasonix/** - Next.js app deployed to Vercel
- Auto-deploy on git push
- Environment variables in Vercel dashboard

### Backend (EC2)
- **reasonix-backend/** - Node.js API server
- **ai-service/** - Rust microservice for AI processing
- PM2 for process management
- Nginx as reverse proxy

### Chrome Extension
- **chrome-extension/** - Standalone extension
- Published to Chrome Web Store

## API Communication
- Frontend → Backend: `https://api.resonix.com`
- Backend → AI Service: `http://localhost:8080`
- All external calls from frontend go through backend API
