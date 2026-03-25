import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { GoogleGenAI } from '@google/genai';
import { Send, Bot, User, Loader2, Download } from 'lucide-react';
import { cn } from '../lib/utils';
import { toast } from 'sonner';
import { supabase } from '../lib/supabase';
import { useStore, HistoryItem } from '../store/useStore';

interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
}

export default function Scripting() {
  const location = useLocation();
  const initialIdea = location.state?.initialIdea as HistoryItem | undefined;
  const sessionId = location.state?.sessionId as string | undefined;
  
  const { addSession, addItemToSession } = useStore();
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatRef = useRef<any>(null);

  useEffect(() => {
    if (initialIdea && messages.length === 0) {
      const initialPrompt = `I want to turn this idea into a script:\n\nTitle: ${initialIdea.title}\nDescription: ${initialIdea.content}\n\nPlease write a detailed, engaging script for a short-form video (TikTok/YouTube Shorts).`;
      handleSend(initialPrompt);
    }
  }, [initialIdea]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async (text: string = input) => {
    if (!text.trim()) return;

    const newUserMsg: Message = { id: crypto.randomUUID(), role: 'user', content: text };
    setMessages((prev) => [...prev, newUserMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      if (!chatRef.current) {
        chatRef.current = ai.chats.create({
          model: 'gemini-3-flash-preview',
          config: {
            systemInstruction: 'You are an expert scriptwriter for TikTok and YouTube Shorts. Write engaging, concise, and highly retentive scripts. Format with clear sections like [Hook], [Body], [Call to Action].',
          }
        });
      }

      const stream = await chatRef.current.sendMessageStream({ message: text });
      
      const newModelMsg: Message = { id: crypto.randomUUID(), role: 'model', content: '' };
      setMessages((prev) => [...prev, newModelMsg]);

      let fullText = '';
      for await (const chunk of stream) {
        fullText += chunk.text;
        setMessages((prev) => 
          prev.map((msg) => 
            msg.id === newModelMsg.id 
              ? { ...msg, content: fullText } 
              : msg
          )
        );
      }

      // Save script to local history
      if (fullText) {
        const scriptItem: HistoryItem = {
          id: crypto.randomUUID(),
          type: 'script',
          title: initialIdea ? `Script: ${initialIdea.title}` : 'New Script',
          content: fullText,
          created_at: new Date().toISOString()
        };
        
        if (sessionId) {
          addItemToSession(sessionId, scriptItem);
        } else {
          // create a new session
          const newSessionId = crypto.randomUUID();
          addSession({
            id: newSessionId,
            title: 'Scripting Session',
            created_at: new Date().toISOString(),
            items: [scriptItem]
          });
        }
      }

      // Save script to Supabase
      const { data: { user } } = await supabase.auth.getUser();
      if (user && fullText) {
        await supabase.from('scripts').insert({
          user_id: user.id,
          content: fullText,
        }).catch(console.error);
      }

    } catch (error: any) {
      console.error('Chat error:', error);
      toast.error('Failed to generate response. Please try again.');
    } finally {
      setIsTyping(false);
    }
  };

  const handleDownload = (content: string) => {
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `script_${new Date().getTime()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Script downloaded!');
  };

  return (
    <div className="flex flex-col h-full max-w-4xl mx-auto bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm overflow-hidden">
      <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50 flex items-center justify-between">
        <div>
          <h2 className="font-semibold text-lg">Scripting Assistant</h2>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">Chat with AI to refine your script</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.length === 0 && !isTyping && (
          <div className="h-full flex flex-col items-center justify-center text-zinc-500 dark:text-zinc-400 space-y-4">
            <Bot size={48} className="opacity-20" />
            <p>Start a conversation to generate your script.</p>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={cn(
              "flex gap-4 max-w-[85%] animate-in fade-in slide-in-from-bottom-2",
              msg.role === 'user' ? "ml-auto flex-row-reverse" : ""
            )}
          >
            <div className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
              msg.role === 'user' 
                ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900" 
                : "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white"
            )}>
              {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
            </div>
            <div className={cn(
              "px-4 py-3 rounded-2xl whitespace-pre-wrap leading-relaxed",
              msg.role === 'user' 
                ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-tr-sm" 
                : "bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 rounded-tl-sm"
            )}>
              {msg.content}
              {msg.role === 'model' && msg.content && !isTyping && (
                <button
                  onClick={() => handleDownload(msg.content)}
                  className="mt-4 flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 hover:bg-zinc-50 dark:hover:bg-zinc-800 rounded-lg text-xs font-medium transition-colors"
                >
                  <Download size={14} />
                  Download Script
                </button>
              )}
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex gap-4 max-w-[85%]">
            <div className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white flex items-center justify-center shrink-0">
              <Bot size={16} />
            </div>
            <div className="px-4 py-3 rounded-2xl bg-zinc-100 dark:bg-zinc-800 rounded-tl-sm flex items-center gap-2">
              <Loader2 className="animate-spin text-zinc-500" size={16} />
              <span className="text-zinc-500 text-sm">Generating...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950/50">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="relative flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type your message..."
            className="flex-1 pl-4 pr-4 py-3 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 focus:border-transparent transition-shadow"
            disabled={isTyping}
          />
          <button
            type="submit"
            disabled={!input.trim() || isTyping}
            className="p-3 bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-900 rounded-xl transition-colors disabled:opacity-50 shrink-0"
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}
