import { useEffect, useRef } from 'react';
import { MessageBubble } from './MessageBubble';
import { StreamingMessage } from './StreamingMessage';
import { Message } from '@/types/chat';
import { Terminal, ChevronRight, MessageSquare } from 'lucide-react';

interface ChatContainerProps {
    messages: Message[];
    currentStreamingMessage: string;
    isLoading: boolean;
}

export function ChatContainer({ messages, currentStreamingMessage, isLoading }: ChatContainerProps) {
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, currentStreamingMessage]);

    return (
        <div
            ref={containerRef}
            className="h-full overflow-y-auto overflow-x-hidden p-4 sm:p-6 scroll-smooth"
        >
            <div className="max-w-4xl mx-auto space-y-6 pb-4">
                {messages.length === 0 && (
                    <div className="flex items-center justify-center min-h-[50vh] pt-10">
                        <div className="text-center w-full max-w-md mx-auto p-6 sm:p-8 rounded-2xl bg-gray-50 dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800">
                            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center shadow-lg">
                                <Terminal className="w-8 h-8 text-white" />
                            </div>
                            <h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-3">
                                AI Code Assistant
                            </h3>
                            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 mb-6 leading-relaxed">
                                Ask questions about your codebase. Get explanations, debug issues, and receive intelligent insights.
                            </p>
                            <div className="text-sm text-left bg-white dark:bg-black p-4 rounded-xl border border-gray-200 dark:border-zinc-800">
                                <span className="font-semibold text-gray-900 dark:text-gray-200 block mb-3 flex items-center gap-2">
                                    <MessageSquare className="h-4 w-4 text-orange-500" />
                                    Try asking:
                                </span>
                                <ul className="space-y-2 text-gray-600 dark:text-gray-400">
                                    <li className="flex items-center gap-2 group cursor-pointer hover:text-orange-500 dark:hover:text-orange-400 transition-colors">
                                        <ChevronRight className="w-4 h-4 text-orange-500 group-hover:translate-x-0.5 transition-transform" />
                                        <span>What does the main function do?</span>
                                    </li>
                                    <li className="flex items-center gap-2 group cursor-pointer hover:text-orange-500 dark:hover:text-orange-400 transition-colors">
                                        <ChevronRight className="w-4 h-4 text-orange-500 group-hover:translate-x-0.5 transition-transform" />
                                        <span>Explain the authentication flow</span>
                                    </li>
                                    <li className="flex items-center gap-2 group cursor-pointer hover:text-orange-500 dark:hover:text-orange-400 transition-colors">
                                        <ChevronRight className="w-4 h-4 text-orange-500 group-hover:translate-x-0.5 transition-transform" />
                                        <span>How is error handling implemented?</span>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>
                )}

                {messages.map((message) => (
                    <div key={message.id} className="animate-slide-in">
                        <MessageBubble message={message} />
                    </div>
                ))}

                {currentStreamingMessage && (
                    <div className="animate-slide-in">
                        <StreamingMessage content={currentStreamingMessage} />
                    </div>
                )}

                {isLoading && !currentStreamingMessage && (
                    <div className="flex justify-start">
                        <div className="bg-gray-100 dark:bg-zinc-900 rounded-2xl px-5 py-4 border border-gray-200 dark:border-zinc-800">
                            <div className="flex space-x-2 items-center">
                                <div className="w-2.5 h-2.5 bg-orange-500 rounded-full animate-bounce" />
                                <div className="w-2.5 h-2.5 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
                                <div className="w-2.5 h-2.5 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
                            </div>
                        </div>
                    </div>
                )}

                <div ref={messagesEndRef} className="h-2" />
            </div>
        </div>
    );
}