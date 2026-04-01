import { logger } from './logger';

export interface StreamCallbacks {
    onChunk: (chunk: string) => void;
    onComplete: () => void;
    onError: (error: Error) => void;
}

export class StreamHandler {
    async processStream(
        response: Response,
        callbacks: StreamCallbacks
    ): Promise<void> {
        logger.info('Processing stream started');

        if (!response.body) {
            const error = new Error('Response body is null');
            logger.error('Stream processing failed', error);
            callbacks.onError(error);
            return;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        try {
            while (true) {
                const { done, value } = await reader.read();

                if (done) {
                    logger.info('Stream processing completed');
                    callbacks.onComplete();
                    break;
                }

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop() || '';

                for (const line of lines) {
                    if (line.trim()) {
                        try {
                            const data = JSON.parse(line);
                            logger.debug('Stream chunk received', { type: data.type });
                            callbacks.onChunk(data.content || data.text || '');
                        } catch (e) {
                            // If not JSON, treat as plain text
                            callbacks.onChunk(line);
                        }
                    }
                }
            }
        } catch (error) {
            logger.error('Stream processing error', error as Error);
            callbacks.onError(error as Error);
        } finally {
            reader.releaseLock();
        }
    }
}

export const streamHandler = new StreamHandler();