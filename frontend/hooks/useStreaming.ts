import { useState, useCallback, useRef } from "react";
import { streamHandler } from "@/lib/stream";
import { logger } from "@/lib/logger";

interface UseStreamingOptions {
  onChunk?: (chunk: string) => void;
  onComplete?: () => void;
  onError?: (error: Error) => void;
}

export function useStreaming(options: UseStreamingOptions = {}) {
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const startStream = useCallback(
    async (response: Response) => {
      setIsStreaming(true);
      setError(null);

      logger.info("Starting stream");

      try {
        await streamHandler.processStream(response, {
          onChunk: (chunk) => {
            options.onChunk?.(chunk);
          },
          onComplete: () => {
            setIsStreaming(false);
            options.onComplete?.();
            logger.info("Stream completed");
          },
          onError: (err) => {
            setIsStreaming(false);
            setError(err);
            options.onError?.(err);
            logger.error("Stream error", err);
          },
        });
      } catch (err) {
        setIsStreaming(false);
        setError(err as Error);
        options.onError?.(err as Error);
        logger.error("Stream failed", err as Error);
      }
    },
    [options],
  );

  const stopStream = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
      setIsStreaming(false);
      logger.info("Stream stopped by user");
    }
  }, []);

  return {
    isStreaming,
    error,
    startStream,
    stopStream,
  };
}
