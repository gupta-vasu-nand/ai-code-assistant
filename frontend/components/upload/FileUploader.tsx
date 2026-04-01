import { useCallback, useState } from 'react';
import { Upload, Folder, File, X, AlertCircle, Info, AlertTriangle, Database } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { useUpload } from '@/hooks/useUpload';
import { cn } from '@/lib/utils';

interface FileUploaderProps {
    onUploadSuccess?: (response: any) => void;
}

export function FileUploader({ onUploadSuccess }: FileUploaderProps) {
    const [dragActive, setDragActive] = useState(false);
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    const [repoPath, setRepoPath] = useState('');
    const [uploadMode, setUploadMode] = useState<'files' | 'repo'>('repo');
    const [validationError, setValidationError] = useState<string | null>(null);
    const [filePaths, setFilePaths] = useState<string[]>([]);
    const { isUploading, progress, error, uploadRepository, uploadFiles } = useUpload();

    const handleDrag = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    }, []);

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        setValidationError(null);

        const files = Array.from(e.dataTransfer.files);
        if (files && files.length > 0) {
            setSelectedFiles(prev => [...prev, ...files]);
            setUploadMode('files');
        }
    }, []);

    const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            setSelectedFiles(prev => [...prev, ...Array.from(files)]);
            setUploadMode('files');
            setValidationError(null);
        }
    }, []);

    const handleFilePathAdd = useCallback(() => {
        const pathInput = prompt('Enter the full file path on the server (e.g., /home/user/projects/main.py):');
        if (pathInput && pathInput.trim()) {
            setFilePaths(prev => [...prev, pathInput.trim()]);
            setUploadMode('files');
            setValidationError(null);
        }
    }, []);

    const handleFilePathRemove = useCallback((index: number) => {
        setFilePaths(prev => prev.filter((_, i) => i !== index));
    }, []);

    const validateRepoPath = (path: string): boolean => {
        if (!path.trim()) {
            setValidationError('Repository path is required');
            return false;
        }

        const hasExtension = /\.\w+$/.test(path);
        if (hasExtension) {
            setValidationError('This appears to be a file path. For single files, use "File Paths" mode instead.');
            return false;
        }

        setValidationError(null);
        return true;
    };

    const handleUpload = useCallback(async () => {
        if (uploadMode === 'files') {
            if (selectedFiles.length === 0 && filePaths.length === 0) {
                setValidationError('Please select files or add file paths');
                return;
            }

            if (selectedFiles.length > 0) {
                setValidationError(
                    'File upload requires the files to be accessible on the server. ' +
                    'Please use "File Paths" mode and enter the actual file paths on the server, ' +
                    'or switch to "Repository Path" mode for directories.'
                );
                return;
            }

            if (filePaths.length > 0) {
                const response = await uploadFiles(filePaths);
                if (response?.success && onUploadSuccess) {
                    onUploadSuccess(response);
                    setFilePaths([]);
                }
            }

        } else if (uploadMode === 'repo') {
            if (!validateRepoPath(repoPath)) {
                return;
            }

            const response = await uploadRepository(repoPath);
            if (response?.success && onUploadSuccess) {
                onUploadSuccess(response);
                setRepoPath('');
            }
        }
    }, [uploadMode, selectedFiles, filePaths, repoPath, uploadRepository, uploadFiles, onUploadSuccess]);

    const handleClearFiles = useCallback(() => {
        setSelectedFiles([]);
        setValidationError(null);
    }, []);

    const handleClearRepoPath = useCallback(() => {
        setRepoPath('');
        setValidationError(null);
    }, []);

    return (
        <div className="space-y-6">
            {/* Tabs */}
            <div className="flex gap-2 border-b border-gray-200 dark:border-zinc-800">
                <button
                    onClick={() => {
                        setUploadMode('repo');
                        setValidationError(null);
                    }}
                    className={cn(
                        'px-5 py-3 text-sm font-bold transition-all duration-200 border-b-2',
                        uploadMode === 'repo'
                            ? 'text-orange-500 border-orange-500'
                            : 'text-gray-500 border-transparent hover:text-gray-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                    )}
                >
                    <Folder className="inline-block w-4 h-4 mr-2 mb-0.5" />
                    Repository Path
                </button>
                <button
                    onClick={() => {
                        setUploadMode('files');
                        setValidationError(null);
                    }}
                    className={cn(
                        'px-5 py-3 text-sm font-bold transition-all duration-200 border-b-2',
                        uploadMode === 'files'
                            ? 'text-orange-500 border-orange-500'
                            : 'text-gray-500 border-transparent hover:text-gray-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                    )}
                >
                    <File className="inline-block w-4 h-4 mr-2 mb-0.5" />
                    File Paths
                </button>
            </div>

            {/* Instructions */}
            <div className="bg-orange-50/80 dark:bg-orange-950/20 border border-orange-100 dark:border-orange-900/30 rounded-xl p-4">
                <div className="flex gap-3">
                    <Info className="h-5 w-5 text-orange-500 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-gray-700 dark:text-zinc-300">
                        <p className="font-bold text-gray-900 dark:text-zinc-100 mb-2">How to index your code:</p>
                        <ul className="list-disc list-inside space-y-1.5 marker:text-orange-500 font-medium">
                            <li><span className="text-gray-900 dark:text-white">Repository Path:</span> Enter the absolute server directory</li>
                            <li><span className="text-gray-900 dark:text-white">File Paths:</span> Target specific files explicitly</li>
                        </ul>
                        <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-900/40 px-2.5 py-1 rounded-md">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            Paths must be absolute and accessible by the backend server.
                        </div>
                    </div>
                </div>
            </div>

            {/* Input Sections */}
            {uploadMode === 'files' ? (
                <div className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <div>
                        <div className="flex items-center justify-between mb-3">
                            <label className="text-sm font-bold text-gray-900 dark:text-zinc-200">
                                Server File Paths
                            </label>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={handleFilePathAdd}
                                disabled={isUploading}
                                className="border-gray-200 dark:border-zinc-700 hover:bg-orange-50 hover:border-orange-200 hover:text-orange-600 dark:hover:bg-zinc-800 dark:hover:text-orange-400 transition-colors"
                            >
                                <PlusIcon /> Add Path
                            </Button>
                        </div>

                        {filePaths.length > 0 ? (
                            <div className="space-y-2">
                                {filePaths.map((path, index) => (
                                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-zinc-900/50 border border-gray-100 dark:border-zinc-800 rounded-lg group transition-colors hover:border-orange-200 dark:hover:border-zinc-700">
                                        <div className="flex items-center gap-3 flex-1 overflow-hidden">
                                            <File className="h-4 w-4 text-orange-500 flex-shrink-0" />
                                            <span className="text-sm font-mono truncate text-gray-700 dark:text-zinc-300">{path}</span>
                                        </div>
                                        {!isUploading && (
                                            <button
                                                onClick={() => handleFilePathRemove(index)}
                                                className="text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 ml-3 p-1.5 rounded-md opacity-0 group-hover:opacity-100 transition-all"
                                                title="Remove path"
                                            >
                                                <X className="h-4 w-4" />
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="border-2 border-dashed border-gray-200 dark:border-zinc-800 rounded-xl p-8 text-center bg-gray-50/50 dark:bg-black/50">
                                <File className="w-8 h-8 text-gray-300 dark:text-zinc-700 mx-auto mb-3" />
                                <p className="text-sm font-semibold text-gray-600 dark:text-zinc-400">
                                    No paths added yet
                                </p>
                                <p className="text-xs text-gray-500 dark:text-zinc-500 mt-1">
                                    Click "Add Path" to declare files manually
                                </p>
                            </div>
                        )}
                    </div>

                    <div className="relative">
                        <div className="absolute inset-0 bg-gray-50/50 dark:bg-zinc-900/50 rounded-xl pointer-events-none" />
                        <div
                            className={cn(
                                'relative border-2 border-dashed rounded-xl p-8 text-center transition-all opacity-40',
                                dragActive ? 'border-orange-500 bg-orange-50/50 dark:bg-orange-900/10' : 'border-gray-200 dark:border-zinc-800'
                            )}
                            onDragEnter={handleDrag}
                            onDragLeave={handleDrag}
                            onDragOver={handleDrag}
                            onDrop={handleDrop}
                        >
                            <input
                                type="file"
                                multiple
                                onChange={handleFileSelect}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-not-allowed"
                                disabled={true}
                            />
                            <Upload className="mx-auto h-8 w-8 text-gray-400 mb-3" />
                            <p className="text-sm font-bold text-gray-500 dark:text-zinc-400">
                                Local upload disabled
                            </p>
                            <p className="text-xs text-gray-400 dark:text-zinc-500 mt-1">
                                Please specify server paths instead
                            </p>
                        </div>
                    </div>

                    {selectedFiles.length > 0 && (
                        <div className="bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                            <div className="flex items-start gap-2">
                                <AlertTriangle className="w-4 h-4 text-orange-500 mt-0.5 flex-shrink-0" />
                                <p className="text-sm text-gray-700 dark:text-zinc-300">
                                    <span className="font-bold">{selectedFiles.length} file(s) selected</span> but cannot be uploaded directly.
                                </p>
                            </div>
                            <Button size="sm" variant="ghost" onClick={handleClearFiles} className="whitespace-nowrap flex-shrink-0 hover:text-red-500">
                                Clear Selection
                            </Button>
                        </div>
                    )}
                </div>
            ) : (
                <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                    <div>
                        <label className="block text-sm font-bold text-gray-900 dark:text-zinc-200 mb-2">
                            Absolute Directory Path
                        </label>
                        <input
                            type="text"
                            value={repoPath}
                            onChange={(e) => {
                                setRepoPath(e.target.value);
                                if (validationError) validateRepoPath(e.target.value);
                            }}
                            placeholder="e.g. /var/www/my-application"
                            className={cn(
                                'w-full rounded-xl border px-4 py-3 text-sm font-mono text-gray-900 dark:text-white transition-all',
                                'focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent shadow-sm',
                                validationError
                                    ? 'border-red-500 dark:border-red-500 bg-red-50/50 dark:bg-red-950/20'
                                    : 'border-gray-300 dark:border-zinc-700 bg-white dark:bg-black hover:border-gray-400 dark:hover:border-zinc-600'
                            )}
                            disabled={isUploading}
                        />
                        <div className="mt-2 flex items-center justify-between min-h-[20px]">
                            <p className="text-xs text-gray-500 dark:text-zinc-500 font-medium">
                                Target the root folder containing your code.
                            </p>
                            {repoPath && !isUploading && !validationError && (
                                <button onClick={handleClearRepoPath} className="text-xs text-orange-500 hover:text-orange-600 font-bold transition-colors">
                                    Clear Path
                                </button>
                            )}
                        </div>
                    </div>

                    {validationError && (
                        <div className="flex items-center gap-2 text-red-600 dark:text-red-400 text-sm bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/30 p-3 rounded-lg font-bold animate-in fade-in">
                            <AlertCircle className="h-4 w-4" />
                            {validationError}
                        </div>
                    )}
                </div>
            )}

            {/* Action Buttons & Feedback */}
            {((uploadMode === 'repo' && repoPath && !validationError) ||
                (uploadMode === 'files' && filePaths.length > 0)) && (
                    <Button
                        onClick={handleUpload}
                        isLoading={isUploading}
                        disabled={isUploading || !!validationError}
                        className="w-full py-6 text-base font-bold bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white border-0 shadow-lg shadow-orange-500/20 hover:shadow-orange-500/40 transition-all rounded-xl mt-6"
                    >
                        {uploadMode === 'files'
                            ? `Ingest ${filePaths.length} Target${filePaths.length > 1 ? 's' : ''}`
                            : 'Start Repository Ingestion'}
                    </Button>
                )}

            {isUploading && (
                <div className="bg-white dark:bg-[#0a0a0a] rounded-xl p-5 border border-gray-100 dark:border-zinc-800 shadow-sm mt-4">
                    <div className="flex justify-between text-sm font-bold mb-3">
                        <span className="text-gray-900 dark:text-white flex items-center gap-2">
                            <Database className="w-4 h-4 text-orange-500 animate-pulse" /> Processing Vectors...
                        </span>
                        <span className="text-orange-500">{Math.round(progress)}%</span>
                    </div>
                    <div className="w-full bg-gray-100 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 rounded-full h-3 overflow-hidden shadow-inner">
                        <div
                            className="bg-gradient-to-r from-orange-500 to-red-500 h-full rounded-full transition-all duration-300 ease-out relative"
                            style={{ width: `${progress}%` }}
                        >
                            <div className="absolute inset-0 bg-white/20 animate-pulse" />
                        </div>
                    </div>
                </div>
            )}

            {error && (
                <div className="bg-red-50 dark:bg-red-900/10 border border-red-200 dark:border-red-900/30 rounded-xl p-4 text-sm text-red-700 dark:text-red-400 mt-4 animate-in slide-in-from-bottom-2">
                    <div className="flex items-start gap-3">
                        <AlertCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
                        <div>
                            <p className="font-extrabold mb-1">Ingestion Failed</p>
                            <p className="text-red-600 dark:text-red-300 font-medium">{error}</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// Small helper component for the Add Path button
function PlusIcon() {
    return (
        <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
    );
}