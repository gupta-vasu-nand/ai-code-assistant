'use client';

import { Prism as SyntaxHighlighterPrism } from 'react-syntax-highlighter';
import { vscDarkPlus, vs } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { Check, Copy } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

interface SyntaxHighlighterProps {
    code: string;
    language?: string;
    showLineNumbers?: boolean;
    className?: string;
}

export function SyntaxHighlighter({
    code,
    language = 'javascript',
    showLineNumbers = true,
    className
}: SyntaxHighlighterProps) {
    const [copied, setCopied] = useState(false);
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        
        const checkTheme = () => document.documentElement.classList.contains('dark');
        setIsDarkMode(checkTheme());

        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.attributeName === 'class') {
                    setIsDarkMode(checkTheme());
                }
            });
        });

        observer.observe(document.documentElement, { attributes: true });
        return () => observer.disconnect();
    }, []);

    const handleCopy = async () => {
        await navigator.clipboard.writeText(code);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    // Prevent hydration mismatch by not rendering the highlighter until mounted
    if (!mounted) {
        return (
            <div className={cn('relative rounded-xl overflow-hidden shadow-sm border border-gray-200 dark:border-zinc-800 bg-[#fafafa] dark:bg-black min-h-[4rem]', className)} />
        );
    }

    return (
        <div className={cn('relative group rounded-xl overflow-hidden shadow-sm border border-gray-200 dark:border-zinc-800 bg-[#fafafa] dark:bg-black', className)}>
            <div className="absolute right-3 top-3 opacity-0 group-hover:opacity-100 transition-all duration-200 z-10">
                <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleCopy}
                    className={cn(
                        "flex items-center gap-1.5 h-8 px-3 rounded-lg text-white font-medium border-0 shadow-md transition-all",
                        copied
                            ? "bg-emerald-500 hover:bg-emerald-600"
                            : "bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600"
                    )}
                >
                    {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span className="text-xs tracking-wide">{copied ? 'Copied!' : 'Copy'}</span>
                </Button>
            </div>
            <SyntaxHighlighterPrism
                language={language}
                style={isDarkMode ? vscDarkPlus : vs}
                showLineNumbers={showLineNumbers}
                wrapLines={true}
                customStyle={{
                    margin: 0,
                    padding: '1.25rem 1rem',
                    backgroundColor: 'transparent', // Crucial: Let the parent div handle the background
                    fontSize: '14px',
                    lineHeight: '1.6',
                }}
            >
                {code}
            </SyntaxHighlighterPrism>
        </div>
    );
}