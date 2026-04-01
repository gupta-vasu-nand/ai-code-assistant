import { CheckCircle, XCircle, Clock, Database, FileCode } from 'lucide-react';
import { cn } from '@/lib/utils';

interface UploadStatusProps {
    filename: string;
    status: 'success' | 'failed' | 'uploading';
    progress?: number;
    error?: string;
    timestamp?: Date;
    filesProcessed?: number;
    chunksCreated?: number;
    className?: string;
}

export function UploadStatus({
    filename,
    status,
    progress = 0,
    error,
    timestamp,
    filesProcessed,
    chunksCreated,
    className
}: UploadStatusProps) {
    const getStatusIcon = () => {
        switch (status) {
            case 'success':
                return <CheckCircle className="h-5 w-5 text-emerald-500" />;
            case 'failed':
                return <XCircle className="h-5 w-5 text-red-500" />;
            case 'uploading':
                return <Clock className="h-5 w-5 text-orange-500 animate-spin-slow" />;
            default:
                return <FileCode className="h-5 w-5 text-gray-500 dark:text-zinc-500" />;
        }
    };

    const getStatusText = () => {
        switch (status) {
            case 'success':
                return 'Index Complete';
            case 'failed':
                return 'Index Failed';
            case 'uploading':
                return `Processing... ${Math.round(progress)}%`;
            default:
                return 'Pending';
        }
    };

    const getStatusColor = () => {
        switch (status) {
            case 'success':
                return 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-900/30 dark:bg-emerald-900/10';
            case 'failed':
                return 'border-red-200 bg-red-50/50 dark:border-red-900/30 dark:bg-red-900/10';
            case 'uploading':
                return 'border-orange-200 bg-orange-50/50 dark:border-orange-900/30 dark:bg-orange-900/10 shadow-sm shadow-orange-500/5';
            default:
                return 'border-gray-200 bg-gray-50 dark:border-zinc-800 dark:bg-zinc-900/50';
        }
    };

    return (
        <div className={cn(
            'border rounded-xl p-4 transition-all duration-300',
            getStatusColor(),
            className
        )}>
            <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                    <div className="mt-0.5 bg-white dark:bg-black p-1.5 rounded-lg shadow-sm border border-gray-100 dark:border-zinc-800 flex-shrink-0">
                        {getStatusIcon()}
                    </div>

                    <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-gray-900 dark:text-zinc-100 truncate" title={filename}>
                            {filename}
                        </p>

                        <p className={cn(
                            'text-xs font-bold mt-1 uppercase tracking-wide',
                            status === 'failed' ? 'text-red-600 dark:text-red-400' :
                                status === 'success' ? 'text-emerald-600 dark:text-emerald-400' :
                                    'text-orange-600 dark:text-orange-400'
                        )}>
                            {getStatusText()}
                        </p>

                        {error && (
                            <div className="mt-2 text-xs font-medium text-red-600 dark:text-red-400 bg-red-100 dark:bg-red-950/40 border border-red-200 dark:border-red-900/50 p-2 rounded-md break-words">
                                {error}
                            </div>
                        )}

                        {status === 'success' && filesProcessed !== undefined && (
                            <div className="flex gap-4 mt-3 pt-3 border-t border-emerald-200 dark:border-emerald-900/30 text-xs font-bold">
                                <span className="flex items-center gap-1.5 text-gray-700 dark:text-zinc-300">
                                    <FileCode className="h-3.5 w-3.5 text-emerald-500" />
                                    {filesProcessed} Files
                                </span>
                                <span className="flex items-center gap-1.5 text-gray-700 dark:text-zinc-300">
                                    <Database className="h-3.5 w-3.5 text-emerald-500" />
                                    {chunksCreated} Vectors
                                </span>
                            </div>
                        )}

                        {timestamp && status === 'success' && (
                            <p className="text-[10px] text-gray-500 dark:text-zinc-500 mt-2 font-bold uppercase tracking-wider">
                                {timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {status === 'uploading' && (
                <div className="mt-4 pt-3 border-t border-orange-200 dark:border-orange-900/30">
                    <div className="w-full bg-white dark:bg-black border border-gray-200 dark:border-zinc-800 rounded-full h-2 overflow-hidden shadow-inner">
                        <div
                            className="bg-gradient-to-r from-orange-500 to-red-500 h-full rounded-full transition-all duration-300 ease-out relative"
                            style={{ width: `${progress}%` }}
                        >
                            <div className="absolute inset-0 bg-white/20 animate-[pulse_1s_ease-in-out_infinite]" />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}