import { useState, useCallback } from 'react';
import { apiClient } from '@/lib/api';
import { logger } from '@/lib/logger';

interface UploadState {
    isUploading: boolean;
    progress: number;
    error: string | null;
    success: boolean;
    filesProcessed?: number;
    chunksCreated?: number;
    message?: string;
}

export function useUpload() {
    const [state, setState] = useState<UploadState>({
        isUploading: false,
        progress: 0,
        error: null,
        success: false,
    });

    const uploadRepository = useCallback(async (repoPath: string) => {
        setState({
            isUploading: true,
            progress: 0,
            error: null,
            success: false,
        });

        logger.info('Starting repository ingestion', { repoPath });

        try {
            // Simulate progress for better UX
            const progressInterval = setInterval(() => {
                setState(prev => ({
                    ...prev,
                    progress: Math.min(prev.progress + 10, 90)
                }));
            }, 500);

            const response = await apiClient.ingestCode({ repo_path: repoPath });

            clearInterval(progressInterval);

            setState({
                isUploading: false,
                progress: 100,
                error: null,
                success: response.success,
                filesProcessed: response.files_processed,
                chunksCreated: response.chunks_created,
                message: response.message,
            });

            logger.info('Repository ingestion successful', {
                filesProcessed: response.files_processed,
                chunksCreated: response.chunks_created,
                message: response.message
            });

            return response;
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'Repository ingestion failed';
            logger.error('Repository ingestion failed', error as Error);

            setState({
                isUploading: false,
                progress: 0,
                error: errorMessage,
                success: false,
            });

            throw error;
        }
    }, []);

    const uploadFiles = useCallback(async (filePaths: string[]) => {
        setState({
            isUploading: true,
            progress: 0,
            error: null,
            success: false,
        });

        logger.info('Starting file ingestion', { fileCount: filePaths.length, filePaths });

        try {
            // Simulate progress for better UX
            const progressInterval = setInterval(() => {
                setState(prev => ({
                    ...prev,
                    progress: Math.min(prev.progress + 10, 90)
                }));
            }, 300);

            // Send as files array, NOT as repo_path
            const response = await apiClient.ingestCode({ files: filePaths });

            clearInterval(progressInterval);

            setState({
                isUploading: false,
                progress: 100,
                error: null,
                success: response.success,
                filesProcessed: response.files_processed,
                chunksCreated: response.chunks_created,
                message: response.message,
            });

            logger.info('File ingestion successful', {
                filesProcessed: response.files_processed,
                chunksCreated: response.chunks_created,
                message: response.message
            });

            return response;
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : 'File ingestion failed';
            logger.error('File ingestion failed', error as Error);

            setState({
                isUploading: false,
                progress: 0,
                error: errorMessage,
                success: false,
            });

            throw error;
        }
    }, []);

    const reset = useCallback(() => {
        setState({
            isUploading: false,
            progress: 0,
            error: null,
            success: false,
        });
    }, []);

    return {
        ...state,
        uploadFiles,
        uploadRepository,
        reset,
    };
}