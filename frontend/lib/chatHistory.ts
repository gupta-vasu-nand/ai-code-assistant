import { Message } from '@/types/chat';
import { logger } from './logger';

export interface Conversation {
    id: string;
    title: string;
    messages: Message[];
    createdAt: Date;
    updatedAt: Date;
    lastMessage?: string;
}

class ChatHistoryService {
    private currentConversationId: string | null = null;
    private conversations: Conversation[] = [];

    private getBaseUrl() {
        if (typeof window === 'undefined') {
            // Server-side
            return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';
        }
        // Client-side
        return '';
    }

    private async fetchAPI(endpoint: string, options?: RequestInit) {
        const baseUrl = this.getBaseUrl();
        const url = baseUrl ? `${baseUrl}${endpoint}` : endpoint;

        try {
            const response = await fetch(url, options);
            return await response.json();
        } catch (error) {
            logger.error(`Failed to fetch ${endpoint}`, error as Error);
            throw error;
        }
    }

    async loadConversations() {
        try {
            const data = await this.fetchAPI('/api/chat-history');
            if (data.success) {
                this.conversations = data.conversations.map((conv: any) => ({
                    ...conv,
                    createdAt: new Date(conv.createdAt),
                    updatedAt: new Date(conv.updatedAt),
                    messages: conv.messages.map((msg: any) => ({
                        ...msg,
                        timestamp: new Date(msg.timestamp)
                    }))
                }));
                logger.info('Loaded conversations from server', { count: this.conversations.length });
            }
        } catch (error) {
            logger.error('Failed to load conversations', error as Error);
        }
    }

    async saveToServer(conversation: Conversation) {
        try {
            const data = await this.fetchAPI('/api/chat-history', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    id: conversation.id,
                    title: conversation.title,
                    messages: conversation.messages,
                    createdAt: conversation.createdAt.toISOString(),
                    updatedAt: conversation.updatedAt.toISOString(),
                }),
            });

            if (!data.success) {
                throw new Error(data.error);
            }

            logger.debug('Conversation saved to server', { id: conversation.id });
        } catch (error) {
            logger.error('Failed to save conversation to server', error as Error);
        }
    }

    generateConversationTitle(messages: Message[]): string {
        const firstUserMessage = messages.find(m => m.role === 'user');
        if (firstUserMessage) {
            let title = firstUserMessage.content.slice(0, 50);
            if (title.length < firstUserMessage.content.length) {
                title += '...';
            }
            return title;
        }
        return 'New Conversation';
    }

    async createNewConversation(): Promise<Conversation> {
        const newConversation: Conversation = {
            id: Date.now().toString(),
            title: 'New Conversation',
            messages: [],
            createdAt: new Date(),
            updatedAt: new Date(),
        };

        await this.saveToServer(newConversation);
        this.conversations.unshift(newConversation);
        this.currentConversationId = newConversation.id;

        logger.info('Created new conversation', { id: newConversation.id });
        return newConversation;
    }

    async saveConversation(conversationId: string, messages: Message[]): Promise<void> {
        const index = this.conversations.findIndex(c => c.id === conversationId);

        if (index >= 0) {
            this.conversations[index].messages = messages;
            this.conversations[index].updatedAt = new Date();
            this.conversations[index].title = this.generateConversationTitle(messages);

            const lastMessage = messages[messages.length - 1];
            if (lastMessage) {
                this.conversations[index].lastMessage = lastMessage.content.slice(0, 100);
            }

            await this.saveToServer(this.conversations[index]);
            logger.debug('Conversation saved', { conversationId, messageCount: messages.length });
        } else {
            const newConversation: Conversation = {
                id: conversationId,
                title: this.generateConversationTitle(messages),
                messages,
                createdAt: new Date(),
                updatedAt: new Date(),
                lastMessage: messages[messages.length - 1]?.content.slice(0, 100)
            };
            this.conversations.unshift(newConversation);
            await this.saveToServer(newConversation);
            logger.info('Created and saved new conversation', { conversationId });
        }
    }

    async getConversation(conversationId: string): Promise<Conversation | null> {
        let conversation = this.conversations.find(c => c.id === conversationId);

        if (!conversation) {
            await this.loadConversations();
            conversation = this.conversations.find(c => c.id === conversationId);
        }

        return conversation || null;
    }

    getAllConversations(): Conversation[] {
        return this.conversations;
    }

    async deleteConversation(conversationId: string): Promise<void> {
        try {
            const data = await this.fetchAPI(`/api/chat-history?id=${conversationId}`, {
                method: 'DELETE',
            });

            if (data.success) {
                this.conversations = this.conversations.filter(c => c.id !== conversationId);

                if (this.currentConversationId === conversationId) {
                    this.currentConversationId = null;
                }

                logger.info('Conversation deleted', { conversationId });
            }
        } catch (error) {
            logger.error('Failed to delete conversation', error as Error);
        }
    }

    updateCurrentConversationId(id: string | null) {
        this.currentConversationId = id;
    }

    getCurrentConversationId(): string | null {
        return this.currentConversationId;
    }

    async exportConversation(conversationId: string): Promise<string | null> {
        const conversation = await this.getConversation(conversationId);
        if (!conversation) return null;

        const exportData = {
            ...conversation,
            exportDate: new Date().toISOString(),
            version: '1.0'
        };

        return JSON.stringify(exportData, null, 2);
    }

    async importConversation(jsonData: string): Promise<boolean> {
        try {
            const imported = JSON.parse(jsonData);

            if (!imported.id || !imported.messages || !Array.isArray(imported.messages)) {
                throw new Error('Invalid conversation format');
            }

            const validMessages = imported.messages.every((msg: any) =>
                msg.id && msg.role && msg.content && msg.timestamp
            );

            if (!validMessages) {
                throw new Error('Invalid message format');
            }

            const conversation: Conversation = {
                ...imported,
                createdAt: new Date(imported.createdAt),
                updatedAt: new Date(imported.updatedAt),
                messages: imported.messages.map((msg: any) => ({
                    ...msg,
                    timestamp: new Date(msg.timestamp)
                }))
            };

            const existingIndex = this.conversations.findIndex(c => c.id === conversation.id);

            if (existingIndex >= 0) {
                this.conversations[existingIndex] = conversation;
            } else {
                this.conversations.unshift(conversation);
            }

            await this.saveToServer(conversation);
            logger.info('Conversation imported successfully', { id: conversation.id });
            return true;
        } catch (error) {
            logger.error('Failed to import conversation', error as Error);
            return false;
        }
    }

    async refresh() {
        await this.loadConversations();
    }

    clearError() {
        // Clear error state if needed
    }
}

export const chatHistory = new ChatHistoryService();