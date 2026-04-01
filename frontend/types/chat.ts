export interface Message {
    id: string;
    role: "user" | "assistant" | "system";
    content: string;
    timestamp: Date;
    isStreaming?: boolean;
    error?: string;
}

export interface ChatRequest {
    message: string;
    context?: string;
    files?: File[];
}

export interface StreamingChunk {
    type: "text" | "code" | "error" | "done";
    content: string;
    language?: string;
}

export interface ChatState {
    messages: Message[];
    isLoading: boolean;
    error: string | null;
    currentStreamingMessage: string;
}
