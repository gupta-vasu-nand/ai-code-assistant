'use client';

import { useEffect, useState } from 'react';
import { apiClient } from '@/lib/api';
import { logger } from '@/lib/logger';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';

export function HealthStatus() {
    const [status, setStatus] = useState<'checking' | 'healthy' | 'unhealthy'>('checking');
    const [message, setMessage] = useState<string>('');

    useEffect(() => {
        const checkHealth = async () => {
            try {
                const result = await apiClient.healthCheck();
                setStatus('healthy');
                setMessage(`Backend v${result.version} running`);
                logger.info('Backend health check passed', result);
            } catch (err) {
                setStatus('unhealthy');
                setMessage(err instanceof Error ? err.message : 'Backend unreachable');
                logger.error('Backend health check failed', err as Error);
            }
        };

        checkHealth();
        const interval = setInterval(checkHealth, 30000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="fixed bottom-4 left-4 z-50 animate-slide-in">
            <div className={`
                flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-bold shadow-lg border backdrop-blur-sm transition-colors duration-300
                ${status === 'checking' && 'bg-white/90 dark:bg-black/90 border-orange-200 dark:border-orange-900/50 text-orange-600 dark:text-orange-400'}
                ${status === 'healthy' && 'bg-white/90 dark:bg-black/90 border-emerald-200 dark:border-emerald-900/50 text-emerald-600 dark:text-emerald-400'}
                ${status === 'unhealthy' && 'bg-white/90 dark:bg-black/90 border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-400'}
            `}>
                {status === 'checking' && <Loader2 className="h-3.5 w-3.5 animate-spin text-orange-500" />}
                {status === 'healthy' && <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />}
                {status === 'unhealthy' && <XCircle className="h-3.5 w-3.5 text-red-500" />}
                <span className="tracking-wide">
                    {message || (status === 'checking' ? 'Verifying connection...' : 'Status: ' + status)}
                </span>
            </div>
        </div>
    );
}