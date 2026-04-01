type LogLevel = 'info' | 'warn' | 'error' | 'debug';

interface LogEntry {
    level: LogLevel;
    message: string;
    timestamp: string;
    data?: any;
    stack?: string;
}

class Logger {
    private isDevelopment = process.env.NEXT_PUBLIC_APP_ENV === 'development';

    private formatMessage(level: LogLevel, message: string, data?: any): LogEntry {
        return {
            level,
            message,
            timestamp: new Date().toISOString(),
            data: this.isDevelopment ? data : undefined,
        };
    }

    private log(entry: LogEntry) {
        const logMethod = entry.level === 'error' ? console.error :
            entry.level === 'warn' ? console.warn :
                console.log;

        const prefix = `[${entry.timestamp}] [${entry.level.toUpperCase()}]`;

        if (entry.data) {
            logMethod(prefix, entry.message, entry.data);
        } else {
            logMethod(prefix, entry.message);
        }
    }

    info(message: string, data?: any) {
        this.log(this.formatMessage('info', message, data));
    }

    warn(message: string, data?: any) {
        this.log(this.formatMessage('warn', message, data));
    }

    error(message: string, error?: Error | any, data?: any) {
        const entry = this.formatMessage('error', message, {
            ...data,
            errorMessage: error?.message,
            stack: this.isDevelopment ? error?.stack : undefined,
        });
        this.log(entry);
    }

    debug(message: string, data?: any) {
        if (this.isDevelopment) {
            this.log(this.formatMessage('debug', message, data));
        }
    }
}

export const logger = new Logger();