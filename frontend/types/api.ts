export interface ApiResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}

export interface UploadResponse {
    fileId: string;
    filename: string;
    size: number;
    status: 'success' | 'failed';
}

export interface HealthResponse {
    status: 'healthy' | 'unhealthy';
    version: string;
    timestamp: string;
}