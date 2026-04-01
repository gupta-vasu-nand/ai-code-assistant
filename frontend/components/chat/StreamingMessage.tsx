'use client';

import { useEffect, useState, useRef } from 'react';
import { Bot } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { SyntaxHighlighter } from '@/components/code/SyntaxHighlighter';
import { cn } from '@/lib/utils';

interface StreamingMessageProps {
    content: string;
    className?: string;
}

export function StreamingMessage({ content, className }: StreamingMessageProps) {
    const messageEndRef = useRef<HTMLDivElement>(null);
    const [isTyping, setIsTyping] = useState(true);

    useEffect(() => {
        messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });

        const timer = setTimeout(() => {
            setIsTyping(false);
        }, 500);

        return () => clearTimeout(timer);
    }, [content]);

    return (
        <div className={cn('flex gap-3 sm:gap-4 justify-start', className)}>
            <div className="flex-shrink-0">
                <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-full bg-gradient-to-br from-zinc-800 to-black border border-zinc-700 flex items-center justify-center shadow-md mt-1">
                    <Bot className="h-4 w-4 sm:h-5 sm:w-5 text-orange-500" />
                </div>
            </div>

            <div className="max-w-[85%] sm:max-w-[80%] rounded-2xl rounded-tl-sm px-4 py-3 sm:px-6 sm:py-5 bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 text-gray-900 dark:text-gray-100 shadow-sm">
                <div className="relative">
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
                                    <code className={cn('bg-black/10 dark:bg-white/10 rounded px-1.5 py-0.5 text-sm font-mono', className)} {...props}>
                                        {children}
                                    </code>
                                );
                            },
                        }}
                    >
                        {content || ' '}
                    </ReactMarkdown>

                    {isTyping && content && (
                        <span className="inline-block w-1.5 h-4 ml-1 align-middle bg-orange-500 animate-pulse rounded-sm" />
                    )}

                    {!content && (
                        <div className="flex space-x-1.5 items-center h-6">
                            <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" />
                            <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '0.15s' }} />
                            <div className="w-2 h-2 bg-orange-500 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }} />
                        </div>
                    )}
                </div>

                <div className="text-[10px] sm:text-xs text-orange-500 font-medium mt-3">
                    Generating response...
                </div>
            </div>

            <div ref={messageEndRef} />
        </div>
    );
}