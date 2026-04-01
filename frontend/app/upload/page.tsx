'use client';

import { useState } from 'react';
import { FileUploader } from '@/components/upload/FileUploader';
import { UploadStatus } from '@/components/upload/UploadStatus';
import { logger } from '@/lib/logger';
import { Database, LayoutGrid } from 'lucide-react';

interface UploadHistory {
    id: string;
    name: string;
    status: 'success' | 'failed' | 'uploading';
    timestamp: Date;
    filesProcessed?: number;
    chunksCreated?: number;
    error?: string;
}

export default function UploadPage() {
    const [uploadHistory, setUploadHistory] = useState<UploadHistory[]>([]);

    const handleUploadSuccess = (response: any) => {
        const newUpload: UploadHistory = {
            id: Date.now().toString(),
            name: response.message || 'Code ingestion',
            status: 'success',
            timestamp: new Date(),
            filesProcessed: response.files_processed,
            chunksCreated: response.chunks_created,
        };

        setUploadHistory(prev => [newUpload, ...prev]);
        logger.info('Upload added to history', { uploadId: newUpload.id });
    };

    return (
        /* Added h-full and overflow-y-auto here to fix the scroll bug */
        <div className="h-full overflow-y-auto custom-scrollbar bg-gray-50/30 dark:bg-black w-full">
            <div className="space-y-6 sm:space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
                <div className="flex items-center gap-4 border-b border-gray-200 dark:border-zinc-800 pb-6">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-orange-500 to-red-500 flex items-center justify-center shadow-lg flex-shrink-0">
                        <Database className="w-6 h-6 sm:w-7 sm:h-7 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-300 mb-1">
                            Code Ingestion
                        </h1>
                        <p className="text-sm sm:text-base text-gray-600 dark:text-zinc-400 font-medium">
                            Index your codebase for AI-powered assistance. Provide direct server paths for processing.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
                    <div className="lg:col-span-7 bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-zinc-800/80 rounded-2xl shadow-xl p-5 sm:p-6 lg:p-8">
                        <div className="flex items-center gap-2 mb-6">
                            <LayoutGrid className="w-5 h-5 text-orange-500" />
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                Ingest Code
                            </h2>
                        </div>
                        <FileUploader onUploadSuccess={handleUploadSuccess} />
                    </div>

                    <div className="lg:col-span-5 bg-white dark:bg-[#0a0a0a] border border-gray-200 dark:border-zinc-800/80 rounded-2xl shadow-xl p-5 sm:p-6 lg:p-8 flex flex-col min-h-[500px]">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                                Ingestion History
                            </h2>
                            <span className="bg-gray-100 dark:bg-zinc-900 text-gray-600 dark:text-zinc-400 text-xs font-bold px-2.5 py-1 rounded-full">
                                {uploadHistory.length}
                            </span>
                        </div>

                        <div className="flex-1 overflow-hidden relative">
                            {uploadHistory.length > 0 ? (
                                <div className="absolute inset-0 overflow-y-auto pr-2 custom-scrollbar space-y-4">
                                    {uploadHistory.map((upload) => (
                                        <UploadStatus
                                            key={upload.id}
                                            filename={upload.name}
                                            status={upload.status}
                                            timestamp={upload.timestamp}
                                            filesProcessed={upload.filesProcessed}
                                            chunksCreated={upload.chunksCreated}
                                            error={upload.error}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 border-2 border-dashed border-gray-200 dark:border-zinc-800 rounded-xl bg-gray-50/50 dark:bg-black/50">
                                    <div className="w-16 h-16 rounded-full bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 flex items-center justify-center mb-4 shadow-sm">
                                        <Database className="w-8 h-8 text-gray-300 dark:text-zinc-600" />
                                    </div>
                                    <p className="text-gray-600 dark:text-zinc-300 font-semibold mb-1">
                                        No history yet
                                    </p>
                                    <p className="text-sm text-gray-500 dark:text-zinc-500 max-w-[250px]">
                                        Enter a repository path or file paths to start building your AI index.
                                    </p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}