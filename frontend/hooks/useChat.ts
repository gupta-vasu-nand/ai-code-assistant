import { useState, useCallback, useEffect } from 'react';
import { Message, ChatState } from '@/types/chat';
import { apiClient } from '@/lib/api';
import { logger } from '@/lib/logger';
import { chatHistory, Conversation } from '@/lib/chatHistory';

export function useChat(initialConversationId?: string) {
  const [state, setState] = useState<ChatState>({
    messages: [],
    isLoading: false,
    error: null,
    currentStreamingMessage: '',
  });

  const [conversationId, setConversationId] = useState<string | undefined>(initialConversationId);
  const [conversations, setConversations] = useState<Conversation[]>([]);

  // Load conversations on mount
  useEffect(() => {
    const loadConversations = async () => {
      await chatHistory.refresh();
      setConversations(chatHistory.getAllConversations());
    };
    loadConversations();
  }, []);

  // Load conversation when ID changes
  useEffect(() => {
    const loadConversation = async () => {
      if (conversationId) {
        const conversation = await chatHistory.getConversation(conversationId);
        if (conversation) {
          setState(prev => ({
            ...prev,
            messages: conversation.messages,
          }));
          logger.info('Loaded conversation', { conversationId, messageCount: conversation.messages.length });
        }
      } else if (conversationId === undefined) {
        setState(prev => ({ ...prev, messages: [] }));
      }
    };
    
    loadConversation();
  }, [conversationId]);

  // Save messages whenever they change
  useEffect(() => {
    const saveMessages = async () => {
      if (state.messages.length > 0 && conversationId) {
        await chatHistory.saveConversation(conversationId, state.messages);
        setConversations(chatHistory.getAllConversations());
      }
    };
    
    saveMessages();
  }, [state.messages, conversationId]);

  const startNewConversation = useCallback(async () => {
    const newConversation = await chatHistory.createNewConversation();
    setConversationId(newConversation.id);
    setState({
      messages: [],
      isLoading: false,
      error: null,
      currentStreamingMessage: '',
    });
    setConversations(chatHistory.getAllConversations());
    logger.info('Started new conversation', { id: newConversation.id });
  }, []);

  const loadConversation = useCallback(async (id: string) => {
    setConversationId(id);
    chatHistory.updateCurrentConversationId(id);
    logger.info('Loading conversation', { id });
  }, []);

  const deleteConversation = useCallback(async (id: string) => {
    await chatHistory.deleteConversation(id);
    setConversations(chatHistory.getAllConversations());
    
    if (conversationId === id) {
      await startNewConversation();
    }
    
    logger.info('Deleted conversation', { id });
  }, [conversationId, startNewConversation]);

  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim()) {
      logger.warn('Attempted to send empty message');
      return;
    }

    // Create or get conversation ID
    let currentId = conversationId;
    if (!currentId) {
      const newConversation = await chatHistory.createNewConversation();
      currentId = newConversation.id;
      setConversationId(currentId);
      setConversations(chatHistory.getAllConversations());
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: content.trim(),
      timestamp: new Date(),
    };

    setState(prev => ({
      ...prev,
      messages: [...prev.messages, userMessage],
      isLoading: true,
      error: null,
    }));

    logger.info('Sending message', { 
      messageId: userMessage.id, 
      conversationId: currentId
    });

    try {
      const response = await apiClient.chat(content, currentId);
      
      if (response.success && response.answer) {
        if (response.conversation_id) {
          setConversationId(response.conversation_id);
        }
        
        let formattedAnswer = response.answer;
        if (response.sources && response.sources.length > 0) {
          formattedAnswer += '\n\n---\n**Sources:**\n';
          response.sources.forEach((source: any) => {
            formattedAnswer += `- \`${source.file_path}\` (relevance: ${(source.relevance_score * 100).toFixed(1)}%)\n`;
          });
        }
        
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: formattedAnswer,
          timestamp: new Date(),
        };
        
        setState(prev => ({
          ...prev,
          messages: [...prev.messages, assistantMessage],
          isLoading: false,
          currentStreamingMessage: '',
        }));
        
        setConversations(chatHistory.getAllConversations());
        
        logger.info('Message completed', { 
          messageId: assistantMessage.id,
          conversationId: currentId
        });
      } else {
        throw new Error(response.error || 'Invalid response from server');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to send message';
      logger.error('Send message failed', { 
        error: errorMessage,
        conversationId: currentId
      });
      
      const errorAssistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `**Error:** ${errorMessage}\n\nPlease check if the backend server is running and try again.`,
        timestamp: new Date(),
        error: "true",
      };
      
      setState(prev => ({
        ...prev,
        messages: [...prev.messages, errorAssistantMessage],
        isLoading: false,
        error: errorMessage,
        currentStreamingMessage: '',
      }));
    }
  }, [conversationId]);

  const clearMessages = useCallback(async () => {
    if (conversationId) {
      await chatHistory.saveConversation(conversationId, []);
    }
    setState(prev => ({
      ...prev,
      messages: [],
      isLoading: false,
      error: null,
      currentStreamingMessage: '',
    }));
    logger.info('Messages cleared', { conversationId });
  }, [conversationId]);

  const clearError = useCallback(() => {
    setState(prev => ({ ...prev, error: null }));
  }, []);

  const exportConversation = useCallback(async (): Promise<string | null> => {
    if (!conversationId) return null;
    const data = await chatHistory.exportConversation(conversationId);
    return data;
  }, [conversationId]);

  const importConversation = useCallback(async (jsonData: string): Promise<boolean> => {
    const success = await chatHistory.importConversation(jsonData);
    if (success) {
      setConversations(chatHistory.getAllConversations());
      logger.info('Conversation imported');
    }
    return success;
  }, []);

  return {
    messages: state.messages,
    isLoading: state.isLoading,
    error: state.error,
    currentStreamingMessage: state.currentStreamingMessage,
    conversations,
    currentConversationId: conversationId,
    sendMessage,
    clearMessages,
    clearError,
    startNewConversation,
    loadConversation,
    deleteConversation,
    exportConversation,
    importConversation,
  };
}