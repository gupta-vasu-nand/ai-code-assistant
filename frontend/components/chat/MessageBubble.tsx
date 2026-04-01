import { Message } from '@/types/chat';
import { User, Bot } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { SyntaxHighlighter } from '@/components/code/SyntaxHighlighter';
import { cn } from '@/lib/utils';

interface MessageBubbleProps {
    message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
    const isUser = message.role === 'user';

    return (
        <div className={cn('flex gap-3 sm:gap-4', isUser ? 'justify-end' : 'justify-start')}>
            {!isUser && (
                <div className="flex-shrink-0">
                    <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-gradient-to-br from-zinc-800 to-black border border-zinc-700 flex items-center justify-center shadow-md mt-1">
                        <Bot className="h-4 w-4 sm:h-5 sm:w-5 text-orange-500" />
                    </div>
                </div>
            )}

            <div className={cn(
                'max-w-[85%] sm:max-w-[80%] rounded-2xl px-4 py-3 sm:px-6 sm:py-5 shadow-sm',
                isUser
                    ? 'bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-tr-sm'
                    : 'bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 text-gray-900 dark:text-gray-100 rounded-tl-sm'
            )}>
                {message.error ? (
                    <div className="text-red-500 dark:text-red-400 font-medium">{message.error}</div>
                ) : (
                    <ReactMarkdown
                        components={{
                            code({ node, className, children, ...props }) {
                                const match = /language-(\w+)/.exec(className || '');
                                const language = match ? match[1] : '';
                                const codeContent = String(children).replace(/\n$/, '');

                                return match ? (
                                    <div className="my-3 overflow-hidden rounded-lg shadow-sm border border-zinc-200 dark:border-zinc-800">
                                        <SyntaxHighlighter
                                            code={codeContent}
                                            language={language}
                                            showLineNumbers={true}
                                        />
                                    </div>
                                ) : (
                                    <code className={cn(
                                        'bg-black/10 dark:bg-white/10 rounded px-1.5 py-0.5 text-sm font-mono',
                                        className
                                    )} {...props}>
                                        {children}
                                    </code>
                                );
                            },
                        }}
                    >
                        {message.content}
                    </ReactMarkdown>
                )}

                <div className={cn(
                    'text-[10px] sm:text-xs mt-3',
                    isUser ? 'text-orange-100 text-right' : 'text-gray-500 dark:text-zinc-500'
                )}>
                    {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
            </div>

            {isUser && (
                <div className="flex-shrink-0">
                    <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-gradient-to-r from-orange-500 to-red-500 flex items-center justify-center shadow-md mt-1">
                        <User className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                    </div>
                </div>
            )}
        </div>
    );
}