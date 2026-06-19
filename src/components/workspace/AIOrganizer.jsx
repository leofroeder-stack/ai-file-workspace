import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Send, Loader2, CheckCircle, AlertCircle, Bot, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { base44 } from '@/api/base44Client';
import ReactMarkdown from 'react-markdown';

const suggestions = [
  "Organize my files by type",
  "Find duplicate files",
  "Suggest a folder structure",
  "Tag all my files automatically",
  "Summarize my documents",
  "Find old files I don't need",
];

export default function AIOrganizer({ files, folders, onRefresh, logActivity }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text) => {
    if (!text.trim() || loading) return;
    const userMsg = { role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const activeFiles = files.filter(f => !f.is_deleted);
      const activeFolders = folders.filter(f => !f.is_deleted);
      const fileList = activeFiles.map(f => `- "${f.name}" (type: ${f.file_type || 'unknown'}, folder: ${f.folder_id || 'root'}, tags: ${(f.tags || []).join(', ') || 'none'}, size: ${f.size || 0} bytes)`).join('\n');
      const folderList = activeFolders.map(f => `- "${f.name}" (id: ${f.id}, parent: ${f.parent_id || 'root'})`).join('\n');

      const prompt = `You are an AI file organizer assistant. The user has these files:\n${fileList || 'No files yet'}\n\nFolders:\n${folderList || 'No folders yet'}\n\nUser request: "${text}"\n\nProvide helpful, actionable advice about organizing their files. If suggesting changes, describe them clearly. Format your response with markdown. Be concise but thorough. If the user asks to organize, suggest specific folder structures and file movements. If they ask to tag, suggest relevant tags for each file. If they ask about duplicates, analyze file names for potential duplicates.`;

      const response = await base44.integrations.Core.InvokeLLM({ prompt });
      setMessages(prev => [...prev, { role: 'assistant', content: response }]);
      await logActivity('ai_organize', 'file', 'AI Organizer', null, `AI query: ${text}`);
    } catch (e) {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error. Please try again.', error: true }]);
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b border-border">
        <div className="flex items-center gap-2 mb-1">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-accent-foreground" />
          </div>
          <div>
            <h2 className="font-heading font-semibold text-sm">AI Organizer</h2>
            <p className="text-xs text-muted-foreground">Ask me to organize your files</p>
          </div>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground text-center py-4">Try one of these commands:</p>
            <div className="grid gap-2">
              {suggestions.map(s => (
                <button
                  key={s}
                  onClick={() => sendMessage(s)}
                  className="text-left text-xs px-3 py-2.5 rounded-lg bg-secondary/70 hover:bg-secondary transition-colors"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-2.5 ${msg.role === 'user' ? 'justify-end' : ''}`}>
            {msg.role === 'assistant' && (
              <div className="w-7 h-7 rounded-lg bg-accent/20 flex items-center justify-center shrink-0 mt-0.5">
                <Bot className="w-3.5 h-3.5 text-accent" />
              </div>
            )}
            <div className={`max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm ${
              msg.role === 'user'
                ? 'bg-primary text-primary-foreground'
                : msg.error
                  ? 'bg-destructive/10 text-destructive'
                  : 'bg-secondary'
            }`}>
              {msg.role === 'assistant' ? (
                <ReactMarkdown className="prose prose-sm dark:prose-invert max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
                  {msg.content}
                </ReactMarkdown>
              ) : (
                <p>{msg.content}</p>
              )}
            </div>
            {msg.role === 'user' && (
              <div className="w-7 h-7 rounded-lg bg-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                <User className="w-3.5 h-3.5 text-primary" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-accent/20 flex items-center justify-center shrink-0">
              <Bot className="w-3.5 h-3.5 text-accent" />
            </div>
            <div className="bg-secondary rounded-xl px-3.5 py-2.5">
              <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
            </div>
          </div>
        )}
      </div>

      <div className="p-3 border-t border-border">
        <form onSubmit={e => { e.preventDefault(); sendMessage(input); }} className="flex gap-2">
          <Input
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Ask AI to organize your files..."
            className="flex-1 h-9 text-sm"
            disabled={loading}
          />
          <Button type="submit" size="icon" className="h-9 w-9 shrink-0" disabled={!input.trim() || loading}>
            <Send className="w-4 h-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}