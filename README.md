# AI Code Assistant - Documentation

![Screenshot1](/public/Collage.png)

## Overview

The AI Code Assistant is a full-stack application that provides intelligent code analysis, repository-level question answering, and semantic code search capabilities. The system combines a FastAPI backend with Google's Gemini LLM for retrieval-augmented generation (RAG) and a Next.js frontend for an interactive user experience.

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           Frontend (Next.js)                            │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐     │
│  │   Chat UI   │  │  Upload UI  │  │ Conversation│  │ Syntax      │     │
│  │             │  │             │  │  Management │  │ Highlighting│     │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘     │
└─────────────────────────────────────┬───────────────────────────────────┘
                                      │ HTTP/WebSocket
                                      ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                           Backend (FastAPI)                             │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                         API Layer                               │    │
│  │  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────────┐    │    │
│  │  │  /chat   │ │ /ingest  │ │ /health  │ │  Middleware      │    │    │
│  │  └──────────┘ └──────────┘ └──────────┘ └──────────────────┘    │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                      Service Layer                              │    │
│  │  ┌────────────┐ ┌────────────┐ ┌────────────┐ ┌─────────────┐   │    │
│  │  │ RAG        │ │ Embedding  │ │ Vector     │ │ Code        │   │    │
│  │  │ Pipeline   │ │ Service    │ │ Store      │ │ Parser      │   │    │
│  │  └────────────┘ └────────────┘ └────────────┘ └─────────────┘   │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                      LangGraph Workflow                         │    │
│  │  ┌────────────┐      ┌────────────┐      ┌────────────┐         │    │
│  │  │  Retrieve  │ ───► │  Generate  │ ───► │  Validate  │         │    │
│  │  │    Node    │      │    Node    │      │    Node    │         │    │
│  │  └────────────┘      └────────────┘      └────────────┘         │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                      Data Layer                                 │    │
│  │  ┌──────────────────────────────────────────────────────────┐   │    │
│  │  │              FAISS Vector Database                       │   │    │
│  │  └──────────────────────────────────────────────────────────┘   │    │
│  └─────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         External Services                               │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                    Google Gemini API                            │    │
│  │  ┌─────────────────────┐  ┌─────────────────────────────────┐   │    │
│  │  │ gemini-2.5-flash    │  │ gemini-embedding-2-preview      │   │    │
│  │  └─────────────────────┘  └─────────────────────────────────┘   │    │
│  └─────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────┘
```

## Technology Stack

### Backend

| Component | Technology | Version |
|-----------|------------|---------|
| Web Framework | FastAPI | 0.115+ |
| LLM | Google Gemini (gemini-2.0-flash-exp) | - |
| Embedding | Google Gemini (gemini-embedding-2-preview) | - |
| Vector Database | FAISS | 1.7+ |
| Workflow Orchestration | LangGraph | 0.2+ |
| ASGI Server | Uvicorn | 0.34+ |
| Python | Python | 3.11+ |

### Frontend

| Component | Technology | Version |
|-----------|------------|---------|
| Framework | Next.js | 16 (App Router) |
| Language | TypeScript | 5.x |
| Styling | Tailwind CSS | 3.x |
| UI Components | shadcn/ui | Latest |
| Syntax Highlighting | react-syntax-highlighter | 15.x |
| Markdown | react-markdown | 9.x |
| Icons | lucide-react | Latest |

#### Screenshots
![chat_preview](/public/chat_preview.png)
![upload_preview](/public/upload_preview.png)
![input_preview](/public/input_preview.png)
![response_preview](/public/output_preview.png)

## Quick Start Guide

### Prerequisites

- Python 3.11 or higher
- Node.js 18.x or higher
- Google Gemini API key
- Git (optional)

### Backend Setup

1. **Clone and navigate**:
```bash
git clone https://github.com/gupta-vasu-nand/ai-code-assistant.git
cd ai-code-assistant/backend
```

2. **Create virtual environment**:
```bash
python -m venv venv
source venv/bin/activate  # Linux/Mac
venv\Scripts\activate     # Windows
```

3. **Install dependencies**:
```bash
pip install -r requirements.txt
```

4. **Create required directories**:
```bash
mkdir -p logs app/data/raw app/data/processed
```

5. **Configure environment**:
Create `.env` file:
```env
GEMINI_API_KEY=your-api-key-here
DEBUG=true
TOP_K_RESULTS=5
CHUNK_SIZE=1000
LOG_LEVEL=INFO
```

6. **Start backend server**:
```bash
python -m app.main
# or
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend Setup

1. **Navigate to frontend directory**:
```bash
cd ../frontend
```

2. **Install dependencies**:
```bash
npm install
```

3. **Configure environment**:
Create `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_ENV=development
```

4. **Create chat history directory**:
```bash
mkdir chat_history
```

5. **Start frontend development server**:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

## Backend API Documentation

### Base URL
```
http://localhost:8000
```

### Endpoints

#### GET /
Returns basic API information.

**Response**:
```json
{
  "name": "AI Code Assistant",
  "version": "1.0.0",
  "status": "running",
  "docs": "/docs"
}
```

#### GET /api/v1/health
Health check endpoint.

**Response**:
```json
{
  "status": "healthy",
  "version": "1.0.0",
  "services": {
    "vector_store": true,
    "llm": true,
    "embedding": true
  },
  "timestamp": "2026-04-01T10:30:00"
}
```

#### POST /api/v1/ingest/
Ingest code files or repositories for indexing.

**Request Body (Files)**:
```json
{
  "files": ["/path/to/file1.py", "/path/to/file2.py"]
}
```

**Request Body (Repository)**:
```json
{
  "repo_path": "/path/to/repository"
}
```

**Response**:
```json
{
  "success": true,
  "message": "Successfully ingested 5 files",
  "files_processed": 5,
  "chunks_created": 42,
  "timestamp": "2026-04-01T10:30:00"
}
```

#### POST /api/v1/chat/
Process a natural language query about the codebase.

**Request Body**:
```json
{
  "query": "What does the main function do?",
  "conversation_id": "optional-id"
}
```

**Response**:
```json
{
  "success": true,
  "answer": "The main function initializes the application...",
  "sources": [
    {
      "file_path": "app/main.py",
      "content": "def main():\n    app.run()",
      "relevance_score": 0.95
    }
  ],
  "conversation_id": "optional-id",
  "processing_time_ms": 245.6,
  "timestamp": "2026-04-01T10:30:00"
}
```

## Frontend Features

### Chat Interface
- Real-time message exchange with AI assistant
- Markdown support with syntax highlighting for code blocks
- Source references with relevance scores
- Auto-scroll to latest messages
- Stop generation functionality

### Conversation Management
- Automatic saving of conversations to file system
- Conversation title generation from first message
- Delete, export (JSON), and import conversations
- Persistent storage across browser sessions

### Code Ingestion
- Repository path ingestion (directory paths)
- Individual file path ingestion
- Progress tracking and status updates
- Supported file extensions: .py, .js, .ts, .java, .cpp, .c, .go, .rs, .rb, .php

### Syntax Highlighting
- Automatic language detection
- Copy code to clipboard functionality
- Line numbers support
- Dark/light mode adaptation

### Responsive Design
- Mobile-first approach with collapsible sidebar
- Adaptive layouts for desktop, tablet, and mobile
- Touch-friendly interactions

## Project Structure

### Backend Structure
```
backend/
├── app/
│   ├── main.py                 # Application entry point
│   ├── core/                   # Core modules
│   │   ├── config.py          # Configuration management
│   │   ├── logger.py          # Logging configuration
│   │   ├── exceptions.py      # Custom exceptions
│   │   ├── exception_handler.py # Global exception handlers
│   │   └── middleware.py      # Request/response middleware
│   ├── api/                    # API layer
│   │   ├── routes/            # Route handlers
│   │   │   ├── chat.py        # Chat endpoint
│   │   │   ├── ingest.py      # Ingestion endpoint
│   │   │   └── health.py      # Health check endpoint
│   │   └── deps.py            # Dependency injection
│   ├── services/               # Business logic
│   │   ├── embedding_service.py # Embedding generation
│   │   ├── llm_service.py     # LLM interactions
│   │   ├── vector_store.py    # FAISS operations
│   │   ├── rag_pipeline.py    # RAG orchestration
│   │   ├── code_parser.py     # Code parsing
│   │   └── ingestion_service.py # Code ingestion
│   ├── langgraph/              # Workflow orchestration
│   │   ├── graph.py           # LangGraph workflow
│   │   ├── state.py           # State definitions
│   │   └── nodes/             # Workflow nodes
│   │       ├── retrieve_node.py
│   │       ├── generate_node.py
│   │       └── validate_node.py
│   ├── models/                 # Pydantic models
│   │   ├── request.py         # Request schemas
│   │   └── response.py        # Response schemas
│   ├── utils/                  # Utility functions
│   │   ├── chunking.py        # Code chunking
│   │   ├── file_loader.py     # File loading
│   │   └── helpers.py         # Helper functions
│   └── data/                   # Data storage
│       ├── raw/               # Raw uploaded files
│       └── processed/         # Processed data (FAISS index)
├── logs/                       # Application logs
├── tests/                      # Unit tests
├── requirements.txt            # Python dependencies
├── Dockerfile                  # Docker configuration
└── .env                        # Environment variables
```

### Frontend Structure
```
frontend/
├── src/
│   ├── app/                      # Next.js App Router pages
│   │   ├── api/                  # API routes
│   │   │   └── chat-history/     # Conversation management API
│   │   ├── chat/                 # Chat page
│   │   ├── upload/               # Upload page
│   │   ├── layout.tsx            # Root layout
│   │   ├── page.tsx              # Home page (redirects to chat)
│   │   └── globals.css           # Global styles
│   ├── components/               # React components
│   │   ├── chat/                 # Chat components
│   │   │   ├── ChatContainer.tsx
│   │   │   ├── ChatInput.tsx
│   │   │   ├── ConversationSidebar.tsx
│   │   │   ├── MessageBubble.tsx
│   │   │   └── StreamingMessage.tsx
│   │   ├── code/                 # Code components
│   │   │   ├── CodeViewer.tsx
│   │   │   └── SyntaxHighlighter.tsx
│   │   ├── upload/               # Upload components
│   │   │   ├── FileUploader.tsx
│   │   │   └── UploadStatus.tsx
│   │   └── ui/                   # UI components
│   │       ├── Button.tsx
│   │       ├── Loader.tsx
│   │       ├── Toast.tsx
│   │       └── ErrorBoundary.tsx
│   ├── hooks/                    # Custom React hooks
│   │   ├── useChat.ts
│   │   ├── useUpload.ts
│   │   └── useStreaming.ts
│   ├── lib/                      # Utilities and services
│   │   ├── api.ts                # API client
│   │   ├── chatHistory.ts        # Conversation storage
│   │   ├── logger.ts             # Logging utility
│   │   ├── stream.ts             # Streaming handler
│   │   └── utils.ts              # Helper functions
│   ├── types/                    # TypeScript type definitions
│   │   ├── chat.ts
│   │   └── api.ts
│   └── config/                   # Configuration files
│       └── env.ts
├── chat_history/                 # Persistent conversation storage
├── public/                       # Static assets
├── package.json
├── tsconfig.json
├── tailwind.config.ts
└── .env.local
```

## Configuration Reference

### Backend Configuration

| Parameter | Description | Default |
|-----------|-------------|---------|
| `GEMINI_API_KEY` | Google Gemini API key | Required |
| `GEMINI_MODEL` | LLM model to use | `gemini-2.0-flash-exp` |
| `GEMINI_EMBEDDING_MODEL` | Embedding model | `models/gemini-embedding-2-preview` |
| `FAISS_INDEX_PATH` | Path to FAISS index | `app/data/processed/faiss_index` |
| `TOP_K_RESULTS` | Number of context chunks to retrieve | `5` |
| `MAX_FILE_SIZE` | Maximum file size in bytes | `10485760` (10MB) |
| `SUPPORTED_EXTENSIONS` | File extensions to process | `.py,.js,.ts,.java,.cpp,.c,.go,.rs,.rb,.php` |
| `CHUNK_SIZE` | Size of code chunks in characters | `1000` |
| `CHUNK_OVERLAP` | Overlap between chunks | `200` |
| `LOG_LEVEL` | Logging level | `INFO` |
| `DEBUG` | Enable debug mode | `false` |
| `MAX_ITERATIONS` | LangGraph max iterations | `3` |

### Frontend Configuration

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | `http://localhost:8000` |
| `NEXT_PUBLIC_APP_ENV` | Application environment | `development` |

## Docker Deployment

### Backend Docker

**Build image**:
```bash
docker build -t ai-code-assistant-backend .
```

**Run container**:
```bash
docker run -p 8000:8000 \
  -e GEMINI_API_KEY=your-api-key \
  -v $(pwd)/logs:/app/logs \
  -v $(pwd)/app/data:/app/app/data \
  ai-code-assistant-backend
```

### Frontend Docker

**Build image**:
```bash
docker build -t ai-code-assistant-frontend .
```

**Run container**:
```bash
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_API_URL=http://backend:8000 \
  ai-code-assistant-frontend
```

### Docker Compose

Create `docker-compose.yml`:
```yaml
version: '3.8'

services:
  backend:
    build: ./backend
    ports:
      - "8000:8000"
    environment:
      - GEMINI_API_KEY=${GEMINI_API_KEY}
      - DEBUG=false
    volumes:
      - ./backend/logs:/app/logs
      - ./backend/app/data:/app/app/data
    restart: unless-stopped

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_API_URL=http://backend:8000
    depends_on:
      - backend
    restart: unless-stopped
```

Run:
```bash
docker-compose up -d
```

## Testing

### Backend Tests
```bash
cd backend
pytest tests/
```

### Frontend Tests
```bash
cd frontend
npm test
```

### API Testing with cURL

**Health Check**:
```bash
curl http://localhost:8000/api/v1/health/
```

**Ingest Repository**:
```bash
curl -X POST "http://localhost:8000/api/v1/ingest/" \
  -H "Content-Type: application/json" \
  -d '{"repo_path": "/path/to/your/repo"}'
```

**Chat Query**:
```bash
curl -X POST "http://localhost:8000/api/v1/chat/" \
  -H "Content-Type: application/json" \
  -d '{"query": "What does this code do?"}'
```

### PowerShell Testing (Windows)
```powershell
# Health Check
Invoke-RestMethod -Uri "http://localhost:8000/api/v1/health/"

# Ingest Files
$body = @{
    files = @("C:\path\to\file.py")
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8000/api/v1/ingest/" -Method Post -Body $body -ContentType "application/json"

# Chat Query
$body = @{
    query = "What functions are available?"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:8000/api/v1/chat/" -Method Post -Body $body -ContentType "application/json"
```

## Logging

### Backend Logs
- `logs/app.log`: All application logs
- `logs/error.log`: Error-level logs only

Log format:
```
timestamp | level | module | message
2026-04-01 18:19:49,742 | INFO | app.main | Starting AI Code Assistant v1.0.0
```

### Frontend Logs
- Console output with multiple log levels (info, warn, error, debug)
- Stack trace capture for errors
- Environment-aware logging

## Troubleshooting

### Backend Issues

| Issue | Solution |
|-------|----------|
| `GEMINI_API_KEY is not configured` | Set environment variable or add to `.env` file |
| `Dimension mismatch` | Clear FAISS index: `rm -rf app/data/processed/faiss_index*` and re-ingest |
| `File not found` | Use absolute paths for file ingestion |
| `Connection refused` | Verify server is running: `curl http://localhost:8000/api/v1/health/` |
| Permission denied for logs | Ensure logs directory exists: `mkdir -p logs && chmod 755 logs` |

### Frontend Issues

| Issue | Solution |
|-------|----------|
| Backend connection unhealthy | Verify backend is running and `NEXT_PUBLIC_API_URL` is correct |
| Conversations not saving | Ensure `chat_history` folder exists and is writable |
| Syntax highlighting not working | Verify language is correctly detected; check browser console |
| API errors | Check network tab for request/response details |

## Performance Tuning

### Backend
- **Adjust CHUNK_SIZE**: Smaller chunks increase retrieval granularity; larger chunks preserve context
- **Adjust TOP_K_RESULTS**: More results provide better context but increase token usage
- **Batch Processing**: Embeddings processed in batches of 10 to respect rate limits
- **Vector Index**: FAISS IndexFlatL2 for exact search; consider IndexIVFFlat for large datasets

### Frontend
- Debounced input handling for chat
- Lazy loading of components
- Optimized re-renders with React.memo
- Efficient scroll management
- Virtualized conversation list for large histories

## Security Considerations

- API keys stored in environment variables, never committed to version control
- Input sanitization for user messages
- API endpoint validation
- CORS properly configured for production
- No sensitive data stored in localStorage
- File system permissions for chat history directory

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

This project is open source.