# AI Code Assistant Backend

A production-ready FastAPI backend for an AI-powered code assistant that understands entire codebases, answers repository-level questions, explains code, detects bugs, suggests refactoring, and performs semantic code search using RAG (Retrieval-Augmented Generation) and LangGraph workflows.

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Features](#features)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Docker Deployment](#docker-deployment)
- [Project Structure](#project-structure)
- [Troubleshooting](#troubleshooting)

## Overview

This backend powers an intelligent code assistant that leverages Google's Gemini Flash 2.5 LLM and embedding models with a RAG (Retrieval-Augmented Generation) pipeline. The system ingests code repositories, creates embeddings, stores them in a FAISS vector database, and provides intelligent responses to natural language queries about the codebase.

### Technology Stack

- **FastAPI**: High-performance Python web framework
- **Google Gemini**: LLM (gemini-2.0-flash-exp) and embedding models (gemini-embedding-2-preview)
- **LangGraph**: Agent workflow orchestration
- **FAISS**: Local vector database for semantic search
- **Pydantic**: Data validation and settings management
- **Uvicorn**: ASGI server

## Architecture

The system follows clean architecture principles with clear separation of concerns:

```
User Query → Embedding Generation → FAISS Retrieval → LangGraph Workflow → LLM Generation → Response
```

### Core Components

1. **Code Ingestion Pipeline**
   - File loading and parsing
   - Code chunking with semantic boundaries
   - Embedding generation
   - Vector storage in FAISS

2. **Semantic Retrieval**
   - FAISS-based similarity search
   - Cosine similarity scoring
   - Top-K context retrieval

3. **LangGraph Workflow**
   - Retrieve node: Fetches relevant code context
   - Generate node: Creates LLM responses
   - Validate node: Ensures response quality

4. **RAG Pipeline**
   - Orchestrates embedding → retrieval → generation
   - Handles error cases gracefully

## Features

- **Code Ingestion**: Upload files or entire repositories for indexing
- **Semantic Code Search**: Find relevant code based on meaning, not keywords
- **Intelligent Q&A**: Ask natural language questions about your codebase
- **Context-Aware Responses**: LLM responses grounded in actual code context
- **Source References**: Responses include references to source files
- **Comprehensive Logging**: Detailed logging with file rotation
- **Error Handling**: Global exception handling with standardized responses
- **Request Tracking**: Unique request IDs for debugging
- **Health Monitoring**: Endpoint for service health checks

## Prerequisites

- Python 3.11 or higher
- Google Gemini API key
- Git (optional, for version control)

## Installation

### Clone the Repository

```bash
git clone https://github.com/gupta-vasu-nand/ai-code-assistant.git
cd ai-code-assistant/backend
```

### Create Virtual Environment

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# Linux/Mac
python3 -m venv venv
source venv/bin/activate
```

### Install Dependencies

```bash
pip install -r requirements.txt
```

### Create Required Directories

```bash
mkdir -p logs app/data/raw app/data/processed
```

## Configuration

### Environment Variables

Create a `.env` file in the backend directory with the following configuration:

```env
# API Configuration
APP_NAME=AI Code Assistant
APP_VERSION=1.0.0
DEBUG=true
API_PREFIX=/api/v1

# Gemini Configuration
GEMINI_API_KEY=your-api-key-here
GEMINI_MODEL=gemini-2.0-flash-exp
GEMINI_EMBEDDING_MODEL=models/gemini-embedding-2-preview

# FAISS Configuration
FAISS_INDEX_PATH=app/data/processed/faiss_index
TOP_K_RESULTS=5

# File Processing
MAX_FILE_SIZE=10485760
SUPPORTED_EXTENSIONS=.py,.js,.ts,.java,.cpp,.c,.go,.rs,.rb,.php
CHUNK_SIZE=1000
CHUNK_OVERLAP=200

# Logging
LOG_LEVEL=INFO
LOG_FILE=logs/app.log
ERROR_LOG_FILE=logs/error.log

# LangGraph
MAX_ITERATIONS=3
```

### Configuration Parameters

| Parameter | Description | Default |
|-----------|-------------|---------|
| `GEMINI_API_KEY` | Your Google Gemini API key | Required |
| `DEBUG` | Enable debug mode and API docs | `false` |
| `TOP_K_RESULTS` | Number of context chunks to retrieve | `5` |
| `CHUNK_SIZE` | Size of code chunks in characters | `1000` |
| `LOG_LEVEL` | Logging level (DEBUG, INFO, WARNING, ERROR) | `INFO` |

## Running the Application

### Development Mode

```bash
# With auto-reload
python -m app.main

# Or using uvicorn directly
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Production Mode

```bash
# Without auto-reload
uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

The server will start at `http://localhost:8000`

## API Documentation

### Base URL

```
http://localhost:8000
```

### Endpoints

#### GET /

Returns basic API information.

**Response**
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

**Response**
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

Ingest code files or repositories.

**Request Body (Files)**
```json
{
  "files": ["/path/to/file1.py", "/path/to/file2.py"]
}
```

**Request Body (Repository)**
```json
{
  "repo_path": "/path/to/repository"
}
```

**Response**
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

**Request Body**
```json
{
  "query": "What does the main function do?",
  "conversation_id": "optional-id"
}
```

**Response**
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

### Interactive Documentation

When `DEBUG=true`, interactive API documentation is available at:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Testing

### Run Unit Tests

```bash
pytest tests/
```

### Test with Curl

**Health Check**
```bash
curl http://localhost:8000/api/v1/health/
```

**Ingest Repository**
```bash
curl -X POST "http://localhost:8000/api/v1/ingest/" \
  -H "Content-Type: application/json" \
  -d '{"repo_path": "/path/to/your/repo"}'
```

**Chat Query**
```bash
curl -X POST "http://localhost:8000/api/v1/chat/" \
  -H "Content-Type: application/json" \
  -d '{"query": "What does this code do?"}'
```

### Test with PowerShell (Windows)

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

## Docker Deployment

### Build Docker Image

```bash
docker build -t ai-code-assistant .
```

### Run Docker Container

```bash
docker run -p 8000:8000 \
  -e GEMINI_API_KEY=your-api-key \
  -v $(pwd)/logs:/app/logs \
  -v $(pwd)/app/data:/app/app/data \
  ai-code-assistant
```

### Docker Compose

Create `docker-compose.yml`:

```yaml
version: '3.8'

services:
  backend:
    build: .
    ports:
      - "8000:8000"
    environment:
      - GEMINI_API_KEY=${GEMINI_API_KEY}
      - DEBUG=false
    volumes:
      - ./logs:/app/logs
      - ./app/data:/app/app/data
    restart: unless-stopped
```

Run with:

```bash
docker-compose up -d
```

## Project Structure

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

## Troubleshooting

### Common Issues

#### API Key Not Configured

**Error**: `GEMINI_API_KEY is not configured`

**Solution**: Set the environment variable or add to `.env` file:

```bash
export GEMINI_API_KEY=your-key-here
# Windows
set GEMINI_API_KEY=your-key-here
```

#### Embedding Dimension Mismatch

**Error**: `Dimension mismatch: expected X, got Y`

**Solution**: The system automatically detects the correct dimension. Clear the FAISS index and re-ingest:

```bash
rm -rf app/data/processed/faiss_index*
# Windows
del app\data\processed\faiss_index*
```

#### File Not Found During Ingestion

**Error**: `File not found: /path/to/file`

**Solution**: Ensure the file path exists and is accessible from the backend server. Use absolute paths.

#### Connection Refused

**Error**: `Connection refused` when calling API

**Solution**: Verify the server is running and the port is correct:

```bash
curl http://localhost:8000/api/v1/health/
```

#### Log File Permission Issues

**Error**: Permission denied when writing to logs

**Solution**: Ensure the logs directory exists and has write permissions:

```bash
mkdir -p logs
chmod 755 logs
```

### Logging

Logs are stored in:
- `logs/app.log`: All application logs
- `logs/error.log`: Error-level logs only

Log format:
```
timestamp | level | module | message
```

Example:
```
2026-04-01 18:19:49,742 | INFO | app.main | Starting AI Code Assistant v1.0.0
```

### Performance Tuning

- **Adjust CHUNK_SIZE**: Smaller chunks increase retrieval granularity but may lose context
- **Adjust TOP_K_RESULTS**: More results provide better context but increase token usage
- **Batch Processing**: Embeddings are processed in batches of 10 to respect rate limits
- **Vector Index**: FAISS IndexFlatL2 provides exact search; consider IndexIVFFlat for large datasets

### Support

For issues, check:
1. Application logs in `logs/`
2. Error logs in `logs/error.log`
3. API documentation at `/docs`
4. Health check endpoint for service status

## License

This project is open source.