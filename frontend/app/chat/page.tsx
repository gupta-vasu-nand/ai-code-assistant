'use client';

import { useState, useEffect } from 'react';
import { ChatContainer } from '@/components/chat/ChatContainer';
import { ChatInput } from '@/components/chat/ChatInput';
import { ConversationSidebar } from '@/components/chat/ConversationSidebar';
import { useChat } from '@/hooks/useChat';
import { Menu, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

export default function ChatPage() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [showError, setShowError] = useState(false);
    const {
        messages,
        isLoading,
        currentStreamingMessage,
        conversations,
        currentConversationId,
        sendMessage,
        startNewConversation,
        loadConversation,
        deleteConversation,
        exportConversation,
        importConversation,
        error,
        clearError,
    } = useChat();

    // Auto-hide error after 5 seconds
    useEffect(() => {
        if (error) {
            setShowError(true);
            const timer = setTimeout(() => {
                setShowError(false);
                clearError();
            }, 5000);
            return () => clearTimeout(timer);
        }
    }, [error, clearError]);

    return (
        <div className="flex h-full w-full bg-white dark:bg-black overflow-hidden transition-colors duration-200">
            {/* Sidebar */}
            <ConversationSidebar
                conversations={conversations}
                currentConversationId={currentConversationId}
                onSelectConversation={loadConversation}
                onNewConversation={startNewConversation}
                onDeleteConversation={deleteConversation}
                onExportConversation={exportConversation}
                onImportConversation={importConversation}
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            {/* Main Chat Area */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-white dark:bg-black relative">
                {/* Error Banner */}
                {error && showError && (
                    <div className="flex-shrink-0 bg-red-50 dark:bg-red-900/20 border-b border-red-200 dark:border-red-800 p-3 animate-slide-in">
                        <div className="max-w-4xl mx-auto flex items-start gap-3">
                            <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
                            <div className="flex-1">
                                <p className="text-sm text-red-700 dark:text-red-400 font-medium">Connection Error</p>
                                <p className="text-xs text-red-600 dark:text-red-500 mt-1">{error}</p>
                            </div>
                            <button
                                onClick={() => {
                                    setShowError(false);
                                    clearError();
                                }}
                                className="flex-shrink-0 text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300"
                            >
                                Dismiss
                            </button>
                        </div>
                    </div>
                )}

                {/* Floating Mobile Sidebar Toggle */}
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setSidebarOpen(true)}
                    className={cn(
                        "lg:hidden fixed top-4 left-4 z-20 h-10 w-10 text-gray-600 dark:text-zinc-300 bg-white/80 dark:bg-black/80 backdrop-blur-md border border-gray-200 dark:border-zinc-800 shadow-sm hover:text-orange-500 dark:hover:text-orange-400 transition-all duration-200",
                        sidebarOpen ? "opacity-0 pointer-events-none" : "opacity-100"
                    )}
                    title="Open sidebar"
                >
                    <Menu className="h-5 w-5" />
                </Button>

                {/* Chat Container */}
                <div className="flex-1 overflow-hidden relative">
                    <ChatContainer
                        messages={messages}
                        currentStreamingMessage={currentStreamingMessage}
                        isLoading={isLoading}
                    />
                </div>

                {/* Chat Input */}
                <div className="flex-shrink-0 border-t border-gray-200 dark:border-zinc-800 bg-white dark:bg-black z-10">
                    <ChatInput
                        onSendMessage={sendMessage}
                        isLoading={isLoading}
                        disabled={!!error}
                    />
                </div>
            </div>
        </div>
    );
}