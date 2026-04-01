import { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { Send, Square, Paperclip, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { logger } from '@/lib/logger';

interface ChatInputProps {
    onSendMessage: (message: string) => void;
    onStopGeneration?: () => void;
    isLoading: boolean;
    disabled?: boolean;
    className?: string;
}

export function ChatInput({
    onSendMessage,
    onStopGeneration,
    isLoading,
    disabled = false,
    className
}: ChatInputProps) {
    const [message, setMessage] = useState('');
    const [error, setError] = useState<string | null>(null);
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            const scrollHeight = textareaRef.current.scrollHeight;
            const newHeight = Math.min(scrollHeight, 150);
            textareaRef.current.style.height = `${newHeight}px`;
        }
    }, [message]);

    const handleSend = () => {
        if (!message.trim()) {
            setError('Please enter a message');
            setTimeout(() => setError(null), 3000);
            return;
        }

        if (isLoading) {
            setError('Please wait for the current response to complete');
            setTimeout(() => setError(null), 3000);
            return;
        }

        if (disabled) {
            setError('Cannot send message while disconnected');
            setTimeout(() => setError(null), 3000);
            return;
        }

        setError(null);
        logger.info('Sending message from input', { messageLength: message.length });
        onSendMessage(message.trim());
        setMessage('');

        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
        }
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleStop = () => {
        if (onStopGeneration) {
            logger.info('Stopping generation');
            onStopGeneration();
        }
    };

    const handleFileUpload = () => {
        logger.info('File upload triggered from chat input');
        window.location.href = '/upload';
    };

    return (
        <div className={cn('py-3 sm:py-5 bg-white dark:bg-black w-full', className)}>
            <div className="max-w-4xl mx-auto w-full px-4 sm:px-0">
                {error && (
                    <div className="mb-3 flex items-center gap-2 text-red-600 dark:text-red-400 text-sm bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 p-2.5 rounded-lg font-medium">
                        <AlertCircle className="h-4 w-4 flex-shrink-0" />
                        <p>{error}</p>
                    </div>
                )}

                <div className="flex gap-2 sm:gap-3 items-end">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={handleFileUpload}
                        disabled={isLoading || disabled}
                        className="flex-shrink-0 mb-1 hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-500 dark:text-gray-400 rounded-full h-10 w-10 sm:h-11 sm:w-11 transition-colors"
                        title="Upload file or repository"
                    >
                        <Paperclip className="h-5 w-5" />
                    </Button>

                    <div className="flex-1 relative">
                        <textarea
                            ref={textareaRef}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder={disabled ? "Reconnecting..." : "Ask me anything... (Shift + Enter for new line)"}
                            disabled={isLoading || disabled}
                            rows={1}
                            className={cn(
                                'w-full resize-none rounded-2xl border px-4 py-3 sm:py-3.5 text-sm sm:text-base transition-all duration-200 shadow-sm',
                                'focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent',
                                'disabled:bg-gray-100 dark:disabled:bg-zinc-900 disabled:cursor-not-allowed disabled:opacity-70',
                                error
                                    ? 'border-red-500 dark:border-red-500 bg-red-50/30 dark:bg-red-900/10 text-gray-900 dark:text-gray-100'
                                    : 'border-gray-300 dark:border-zinc-700 bg-gray-50 dark:bg-zinc-900 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-500'
                            )}
                            style={{
                                minHeight: '48px',
                                maxHeight: '150px',
                            }}
                        />

                        {message.length > 0 && (
                            <div className="absolute bottom-2.5 right-4 text-[10px] sm:text-xs font-medium text-gray-400 dark:text-zinc-500 bg-gray-50 dark:bg-zinc-900 px-1 rounded">
                                {message.length} chars
                            </div>
                        )}
                    </div>

                    {isLoading && onStopGeneration ? (
                        <Button
                            size="icon"
                            onClick={handleStop}
                            className="flex-shrink-0 mb-1 h-10 w-10 sm:h-11 sm:w-11 rounded-full bg-red-500 hover:bg-red-600 text-white shadow-md transition-transform active:scale-95"
                        >
                            <Square className="h-4 w-4 fill-current" />
                        </Button>
                    ) : (
                        <Button
                            size="icon"
                            onClick={handleSend}
                            disabled={!message.trim() || isLoading || disabled}
                            className="flex-shrink-0 mb-1 h-10 w-10 sm:h-11 sm:w-11 rounded-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white shadow-md disabled:opacity-50 border-0 transition-transform active:scale-95"
                        >
                            <Send className="h-4 w-4 ml-0.5" />
                        </Button>
                    )}
                </div>

                <div className="mt-2 text-[10px] sm:text-xs text-center text-gray-500 dark:text-zinc-500 font-medium tracking-wide">
                    Press Enter to send, Shift + Enter for new line
                </div>
            </div>
        </div>
    );
}