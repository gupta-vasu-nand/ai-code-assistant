'use client';

import { Component, ErrorInfo, ReactNode } from 'react';
import { logger } from '@/lib/logger';
import { ServerCrash, RefreshCw } from 'lucide-react';

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
    error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
    constructor(props: Props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        logger.error('React Error Boundary caught error', error, { componentStack: errorInfo.componentStack });
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen flex items-center justify-center bg-white dark:bg-black p-4">
                    <div className="text-center max-w-md w-full p-8 bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-3xl shadow-2xl">
                        <div className="w-16 h-16 mx-auto mb-6 bg-red-100 dark:bg-red-900/30 rounded-full flex items-center justify-center">
                            <ServerCrash className="w-8 h-8 text-red-500" />
                        </div>

                        <h1 className="text-2xl font-extrabold text-gray-900 dark:text-white mb-3">
                            Something went wrong
                        </h1>

                        <div className="bg-white dark:bg-black border border-gray-200 dark:border-zinc-800 rounded-xl p-4 mb-8 overflow-hidden text-left">
                            <p className="text-sm text-gray-600 dark:text-gray-400 font-mono truncate">
                                {this.state.error?.message || 'An unexpected error occurred during rendering.'}
                            </p>
                        </div>

                        <button
                            onClick={() => window.location.reload()}
                            className="w-full flex items-center justify-center gap-2 px-6 py-3.5 bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-bold rounded-xl transition-all duration-200 shadow-lg hover:shadow-orange-500/25"
                        >
                            <RefreshCw className="w-5 h-5" />
                            Reload Application
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}