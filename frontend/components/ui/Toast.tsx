import { useEffect } from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ToastProps {
    message: string;
    type?: 'success' | 'error' | 'info' | 'warning';
    onClose: () => void;
    duration?: number;
}

export function Toast({ message, type = 'info', onClose, duration = 5000 }: ToastProps) {
    useEffect(() => {
        if (duration === 0) return; // Allow persistent toast if duration is set to 0
        const timer = setTimeout(onClose, duration);
        return () => clearTimeout(timer);
    }, [onClose, duration]);

    const styles = {
        success: {
            wrapper: 'bg-emerald-50 border-emerald-200 dark:bg-black dark:border-emerald-900/50',
            text: 'text-emerald-800 dark:text-emerald-400',
            icon: <CheckCircle className="h-5 w-5 text-emerald-500" />
        },
        error: {
            wrapper: 'bg-red-50 border-red-200 dark:bg-black dark:border-red-900/50',
            text: 'text-red-800 dark:text-red-400',
            icon: <AlertCircle className="h-5 w-5 text-red-500" />
        },
        info: {
            wrapper: 'bg-orange-50 border-orange-200 dark:bg-black dark:border-orange-900/50',
            text: 'text-orange-800 dark:text-orange-400',
            icon: <Info className="h-5 w-5 text-orange-500" />
        },
        warning: {
            wrapper: 'bg-yellow-50 border-yellow-200 dark:bg-black dark:border-yellow-900/50',
            text: 'text-yellow-800 dark:text-yellow-400',
            icon: <AlertTriangle className="h-5 w-5 text-yellow-500" />
        },
    };

    const currentStyle = styles[type];

    return (
        <div
            className={cn(
                'fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[100] flex items-start gap-3 w-[calc(100%-2rem)] sm:w-auto max-w-sm',
                'rounded-xl border p-4 shadow-2xl transition-all duration-300 animate-in slide-in-from-bottom-8 fade-in-50',
                currentStyle.wrapper
            )}
            role="alert"
        >
            <div className="flex-shrink-0 mt-0.5">
                {currentStyle.icon}
            </div>

            <div className="flex-1 mr-2">
                <span className={cn('text-sm font-semibold leading-relaxed tracking-wide', currentStyle.text)}>
                    {message}
                </span>
            </div>

            <button
                onClick={onClose}
                className={cn(
                    "flex-shrink-0 rounded-lg p-1 transition-colors duration-200",
                    "hover:bg-black/10 dark:hover:bg-white/10 text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                )}
                aria-label="Close notification"
            >
                <X className="h-4 w-4" />
            </button>
        </div>
    );
}