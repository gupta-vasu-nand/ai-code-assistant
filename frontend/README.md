# AI Code Assistant Frontend

## Overview

A production-grade Next.js frontend for an AI-powered code assistant that provides intelligent code analysis, real-time streaming responses, syntax highlighting, and conversation history management. Built with Next.js 16 (App Router), TypeScript, Tailwind CSS, and shadcn/ui components.

## Features

- **Real-time Chat Interface**: Interactive chat with AI assistant for code-related queries
- **Streaming Responses**: Token-by-token response rendering for better user experience
- **Syntax Highlighting**: Beautiful code block rendering with language detection and copy functionality
- **Conversation History**: Persistent storage of chat conversations in local file system
- **Code Ingestion**: Upload repositories or individual file paths for indexing
- **Responsive Design**: Fully responsive interface optimized for desktop, tablet, and mobile devices
- **Dark Mode**: Automatic dark mode support with system preference detection
- **Comprehensive Logging**: Detailed logging system for debugging and monitoring
- **Error Handling**: Graceful error handling with user-friendly error messages
- **Import/Export**: Export conversations as JSON files and import them back

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **Syntax Highlighting**: react-syntax-highlighter
- **Markdown Rendering**: react-markdown
- **Icons**: lucide-react
- **State Management**: React Hooks
- **Storage**: File system (Node.js) + LocalStorage fallback

## Prerequisites

- Node.js 18.x or higher
- npm or yarn package manager
- Backend API server running (AI Code Assistant API)

## Installation

1. Clone the repository:

```bash
git clone https://github.com/gupta-vasu-nand/ai-code-assistant.git
cd ai-code-assistant/frontend
```

2. Install dependencies:

```bash
npm install
```

3. Create environment configuration file:

```bash
cp .env.example .env.local
```

4. Update the environment variables:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_APP_ENV=development
```

5. Create the chat history directory:

```bash
mkdir chat_history
```

## Development

Run the development server:

```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

### Development Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with Turbopack |
| `npm run build` | Create production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint for code quality |

## Project Structure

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

## API Integration

The frontend communicates with the backend API at `http://localhost:8000` by default. Update `NEXT_PUBLIC_API_URL` in `.env.local` to point to your backend instance.

### API Endpoints Used

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/v1/health` | GET | Health check |
| `/api/v1/chat/` | POST | Send chat messages |
| `/api/v1/ingest/` | POST | Ingest code files or repositories |

## Features in Detail

### Chat Interface

- Real-time message exchange with AI assistant
- Markdown support for rich text formatting
- Code block detection and syntax highlighting
- Auto-scroll to latest messages
- Source references with relevance scores

### Streaming Responses

- Token-by-token response rendering
- Typing animation indicator
- Smooth scrolling during streaming
- Stop generation functionality

### Conversation Management

- Automatic saving of conversations
- Persistent storage in `chat_history` folder
- Conversation title generation from first message
- Delete conversations
- Export conversations as JSON
- Import previously exported conversations

### Code Ingestion

- Repository path ingestion (directory paths)
- Individual file path ingestion
- Progress tracking
- Ingestion status and statistics
- History of previous ingests

### Syntax Highlighting

- Support for multiple programming languages
- Language detection
- Copy code to clipboard
- Line numbers
- Dark/light mode adaptation

### Responsive Design

- Mobile-first approach
- Collapsible sidebar on mobile
- Adaptive layouts for all screen sizes
- Touch-friendly interactions

### Error Handling

- Global error boundary for UI crashes
- API error handling with user-friendly messages
- Network error detection
- Toast notifications for transient errors
- Detailed console logging for debugging

### Logging System

- Centralized logging utility
- Multiple log levels (info, warn, error, debug)
- Stack trace capture for errors
- Environment-aware logging (development vs production)

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | `http://localhost:8000` |
| `NEXT_PUBLIC_APP_ENV` | Application environment | `development` |

## Usage Guide

### Starting a Conversation

1. Navigate to the chat page (`/chat`)
2. Type your question in the input field
3. Press Enter or click the send button
4. View the AI's response with source references

### Uploading Code

1. Navigate to the upload page (`/upload`)
2. Select either Repository Path or File Paths mode
3. Enter the absolute path to your code directory or individual files
4. Click "Ingest Repository" or "Ingest File Paths"
5. Monitor the progress and status

### Managing Conversations

1. Open the conversation sidebar (click the menu button on mobile)
2. View all saved conversations with titles and timestamps
3. Click any conversation to load it
4. Use the export button to save a conversation as JSON
5. Use the import button to load a previously exported conversation
6. Delete unwanted conversations using the delete button

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Performance Optimizations

- Debounced input handling
- Lazy loading of components
- Optimized re-renders with React.memo
- Efficient scroll management
- Virtualized conversation list (for large histories)

## Security Considerations

- Input sanitization for user messages
- API endpoint validation
- Environment variable protection
- No sensitive data stored in localStorage

## Troubleshooting

### Backend Connection Issues

If the health status indicator shows "unhealthy":

1. Verify the backend server is running
2. Check `NEXT_PUBLIC_API_URL` in `.env.local`
3. Ensure CORS is configured on the backend
4. Check firewall settings

### Conversation Not Saving

1. Verify the `chat_history` folder exists and is writable
2. Check browser console for errors
3. Ensure file system permissions are correct

### Syntax Highlighting Not Working

1. Verify the language is correctly detected
2. Check that the code block uses the correct markdown syntax
3. Ensure the language is supported by react-syntax-highlighter

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Run tests and linting
5. Submit a pull request

## License

This project is open source.

## Support

For issues, questions, or contributions, please contact the development team.