import { Conversation } from '@/lib/chatHistory';
import { MessageSquare, Plus, Trash2, Download, Upload, X, History } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';
import { useState, useRef } from 'react';

interface ConversationSidebarProps {
    conversations: Conversation[];
    currentConversationId?: string;
    onSelectConversation: (id: string) => void;
    onNewConversation: () => void;
    onDeleteConversation: (id: string) => void;
    onExportConversation: () => Promise<string | null>;
    onImportConversation: (jsonData: string) => Promise<boolean>;
    isOpen: boolean;
    onClose: () => void;
}

export function ConversationSidebar({
    conversations,
    currentConversationId,
    onSelectConversation,
    onNewConversation,
    onDeleteConversation,
    onExportConversation,
    onImportConversation,
    isOpen,
    onClose,
}: ConversationSidebarProps) {
    const [importing, setImporting] = useState(false);
    const fileInputRef = useRef<HTMLInputElement | null>(null);

    const formatDate = (date: Date) => {
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (days === 0) {
            return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        }
        if (days === 1) return 'Yesterday';
        if (days < 7) return `${days} days ago`;
        return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    };

    const handleExport = async () => {
        const data = await onExportConversation();
        if (!data) return;

        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `conversation_${new Date().toISOString()}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) {
            setImporting(false);
            return;
        }

        const reader = new FileReader();
        reader.onload = async (e) => {
            const content = e.target?.result as string;
            const success = await onImportConversation(content);
            if (success) {
                console.log('Conversation imported successfully');
            } else {
                console.error('Failed to import conversation. Invalid format.');
            }
            setImporting(false);
            if (fileInputRef.current) fileInputRef.current.value = '';
        };
        reader.readAsText(file);
    };

    const triggerFileInput = () => {
        setImporting(true);
        setTimeout(() => {
            fileInputRef.current?.click();
        }, 0);
    };

    return (
        <>
            {/* Overlay for mobile */}
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden transition-opacity"
                    onClick={onClose}
                />
            )}

            {/* Sidebar */}
            <div
                className={cn(
                    'fixed lg:relative lg:translate-x-0 z-50 w-80 h-full bg-gray-50 dark:bg-zinc-950 border-r border-gray-200 dark:border-zinc-800 transition-transform duration-300 shadow-2xl lg:shadow-none flex-shrink-0',
                    isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0 lg:w-0 lg:overflow-hidden lg:border-r-0'
                )}
            >
                <div className="flex flex-col h-full">
                    {/* Header */}
                    <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-zinc-800 bg-gray-100/50 dark:bg-black/50">
                        <div className="flex items-center gap-2">
                            <History className="h-4 w-4 text-orange-500" />
                            <h2 className="text-sm font-semibold text-gray-900 dark:text-white tracking-wide uppercase">
                                Conversation History
                            </h2>
                        </div>
                        <div className="flex gap-1.5">
                            <Button
                                size="icon"
                                variant="ghost"
                                onClick={handleExport}
                                disabled={!currentConversationId}
                                title="Export current conversation"
                                className="h-8 w-8 text-gray-500 dark:text-zinc-400 hover:text-orange-500 dark:hover:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/10"
                            >
                                <Download className="h-4 w-4" />
                            </Button>
                            <Button
                                size="icon"
                                variant="ghost"
                                onClick={triggerFileInput}
                                title="Import conversation"
                                className="h-8 w-8 text-gray-500 dark:text-zinc-400 hover:text-orange-500 dark:hover:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/10"
                            >
                                <Upload className="h-4 w-4" />
                            </Button>
                            <Button
                                size="icon"
                                variant="ghost"
                                onClick={onNewConversation}
                                title="New conversation"
                                className="h-8 w-8 text-orange-500 bg-orange-50 hover:bg-orange-100 dark:bg-orange-900/10 dark:hover:bg-orange-900/20"
                            >
                                <Plus className="h-4 w-4" />
                            </Button>
                            <Button
                                size="icon"
                                variant="ghost"
                                onClick={onClose}
                                className="h-8 w-8 lg:hidden text-gray-500 dark:text-zinc-400"
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>

                    {/* Hidden file input for import */}
                    <input
                        type="file"
                        accept=".json"
                        onChange={handleImport}
                        ref={fileInputRef}
                        className="hidden"
                    />

                    {/* Conversations List */}
                    <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
                        {conversations.length === 0 ? (
                            <div className="text-center py-10 px-4">
                                <div className="w-12 h-12 rounded-full bg-white dark:bg-black border border-gray-200 dark:border-zinc-800 flex items-center justify-center mx-auto mb-3">
                                    <MessageSquare className="h-5 w-5 text-gray-400 dark:text-zinc-500" />
                                </div>
                                <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                                    No conversations yet
                                </p>
                                <p className="text-xs text-gray-500 dark:text-zinc-400 mb-4">
                                    Your previous conversations will appear here
                                </p>
                                <Button
                                    size="sm"
                                    onClick={onNewConversation}
                                    className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white border-0"
                                >
                                    Start new conversation
                                </Button>
                            </div>
                        ) : (
                            conversations.map((conv) => (
                                <div
                                    key={conv.id}
                                    className={cn(
                                        'group relative p-3 rounded-xl cursor-pointer transition-all duration-200 border',
                                        currentConversationId === conv.id
                                            ? 'bg-white dark:bg-black border-orange-300 dark:border-orange-500/50 shadow-sm'
                                            : 'bg-white/50 dark:bg-black/50 border-transparent hover:border-gray-300 dark:hover:border-zinc-700 hover:bg-white dark:hover:bg-black'
                                    )}
                                    onClick={() => onSelectConversation(conv.id)}
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex-1 min-w-0">
                                            <p className={cn(
                                                "text-sm font-semibold truncate",
                                                currentConversationId === conv.id
                                                    ? "text-orange-700 dark:text-orange-400"
                                                    : "text-gray-900 dark:text-gray-100"
                                            )}>
                                                {conv.title}
                                            </p>

                                            {conv.lastMessage && (
                                                <p className="text-xs text-gray-500 dark:text-zinc-400 truncate mt-1">
                                                    {conv.lastMessage}
                                                </p>
                                            )}

                                            <div className="flex items-center gap-2 mt-2">
                                                <span className="text-[10px] font-medium text-gray-400 dark:text-zinc-500">
                                                    {formatDate(conv.updatedAt)}
                                                </span>
                                                <span className="w-1 h-1 rounded-full bg-gray-300 dark:bg-zinc-700" />
                                                <span className="text-[10px] font-medium text-gray-400 dark:text-zinc-500">
                                                    {conv.messages.length} message{conv.messages.length !== 1 ? 's' : ''}
                                                </span>
                                            </div>
                                        </div>

                                        <Button
                                            size="icon"
                                            variant="ghost"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (window.confirm('Delete this conversation?')) {
                                                    onDeleteConversation(conv.id);
                                                }
                                            }}
                                            className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20"
                                            title="Delete conversation"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}