import { logger } from "./logger";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export class ApiClient {
    private baseUrl: string;

    constructor() {
        this.baseUrl = API_URL;
        logger.info("API Client initialized", { baseUrl: this.baseUrl });
    }

    private async request<T>(
        endpoint: string,
        options: RequestInit = {},
    ): Promise<T> {
        const url = `${this.baseUrl}${endpoint}`;

        try {
            logger.debug(`Making ${options.method || "GET"} request to ${url}`);

            const response = await fetch(url, {
                ...options,
                headers: {
                    "Content-Type": "application/json",
                    ...options.headers,
                },
            });

            // Read response as text first
            const responseText = await response.text();

            let data: any;
            try {
                data = responseText ? JSON.parse(responseText) : {};
            } catch (parseError) {
                logger.warn("Response is not valid JSON", {
                    responseText: responseText.substring(0, 200),
                });
                data = { message: responseText || "No response body" };
            }

            if (!response.ok) {
                const errorMsg =
                    data.error ||
                    data.detail ||
                    data.message ||
                    `HTTP ${response.status}: ${response.statusText}`;
                logger.error(`API request failed: ${endpoint}`, {
                    status: response.status,
                    statusText: response.statusText,
                    error: errorMsg,
                    data,
                });

                throw new Error(errorMsg);
            }

            return data as T;
        } catch (error) {
            if (error instanceof TypeError && error.message === "Failed to fetch") {
                logger.error("Network error - backend might be down", {
                    url,
                    error: error.message,
                });
                throw new Error(
                    "Cannot connect to backend server. Please make sure the server is running at " +
                    this.baseUrl,
                );
            }

            logger.error(`Request failed for ${endpoint}`, {
                error: error instanceof Error ? error.message : "Unknown error",
                stack: error instanceof Error ? error.stack : undefined,
            });
            throw error;
        }
    }

    async ingestCode(ingestRequest: {
        files?: string[];
        repo_path?: string;
    }): Promise<any> {
        logger.info("Ingesting code", { request: ingestRequest });

        return this.request("/api/v1/ingest/", {
            method: "POST",
            body: JSON.stringify(ingestRequest),
        });
    }

    async chat(query: string, conversationId?: string): Promise<any> {
        logger.info("Sending chat query", {
            queryLength: query.length,
            hasConversationId: !!conversationId,
        });

        const requestBody: any = { query: query.trim() };
        if (conversationId) {
            requestBody.conversation_id = conversationId;
        }

        return this.request("/api/v1/chat/", {
            method: "POST",
            body: JSON.stringify(requestBody),
        });
    }

    async healthCheck(): Promise<any> {
        return this.request("/api/v1/health/");
    }
}

export const apiClient = new ApiClient();
