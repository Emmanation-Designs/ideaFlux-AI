import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore, HistorySession, HistoryItem } from '../store/useStore';
import { supabase } from '../lib/supabase';
import { GoogleGenAI } from '@google/genai';
import { Sparkles, Download, ArrowRight, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import LimitModal from '../components/LimitModal';

interface Idea {
  id: string;
  title: string;
  description: string;
}

export default function CreateIdea() {
  const [prompt, setPrompt] = useState('');
  const [ideas, setIdeas] = useState<HistoryItem[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [showLimitModal, setShowLimitModal] = useState(false);
  
  const { usageCount, incrementUsage, plan, addSession } = useStore();
  const navigate = useNavigate();

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    if (plan === 'Free' && usageCount >= 15) {
      setShowLimitModal(true);
      return;
    }

    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Generate 3-5 creative and detailed content ideas for TikTok/YouTube based on this topic: "${prompt}". 
        Return the response strictly as a JSON array of objects, where each object has a "title" (string) and "description" (string).`,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const generatedIdeas = JSON.parse(response.text || '[]');
      
      const sessionId = crypto.randomUUID();
      setCurrentSessionId(sessionId);

      // Assign random IDs for the UI
      const items: HistoryItem[] = generatedIdeas.map((idea: any) => ({
        id: crypto.randomUUID(),
        type: 'idea',
        title: idea.title,
        content: idea.description,
        created_at: new Date().toISOString()
      }));

      const newSession: HistorySession = {
        id: sessionId,
        title: prompt,
        created_at: new Date().toISOString(),
        items: items
      };

      setIdeas(items);
      incrementUsage();
      addSession(newSession);
      
      // Save to Supabase (fire and forget)
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        items.forEach(async (idea: HistoryItem) => {
          await supabase.from('ideas').insert({
            user_id: user.id,
            title: idea.title,
            description: idea.content,
          }).catch(console.error);
        });
      }

      toast.success('Ideas generated successfully!');
    } catch (error: any) {
      console.error('Generation error:', error);
      toast.error('Failed to generate ideas. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = (idea: HistoryItem) => {
    const content = `${idea.title}\n\n${idea.content}`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${idea.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Idea downloaded!');
  };

  const handleTurnIntoScript = (idea: HistoryItem) => {
    navigate('/scripting', { state: { initialIdea: idea, sessionId: currentSessionId } });
  };

  return (
    <div className="flex flex-col h-full max-w-3xl mx-auto py-8">
      <div className="text-center mb-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">Create Idea</h1>
        <p className="text-lg text-zinc-500 dark:text-zinc-400">
          Transform your thoughts into detailed concepts with AI.
        </p>
      </div>

      <form onSubmit={handleGenerate} className="relative mb-12 animate-in fade-in slide-in-from-bottom-6 duration-700">
        <div className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="What's on your mind? (e.g., A sustainable coffee shop)"
            className="flex-1 px-6 py-4 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-sm focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 focus:border-transparent transition-all text-lg placeholder:text-zinc-400"
            disabled={loading}
          />
          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            className="px-8 py-4 bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-900 rounded-2xl font-medium transition-colors disabled:opacity-50 flex items-center justify-center gap-2 shadow-sm shrink-0"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <>
                Generate
                <Sparkles size={18} />
              </>
            )}
          </button>
        </div>
      </form>

      <div className="space-y-6 pb-12">
        {ideas.map((idea, index) => (
          <div 
            key={idea.id} 
            className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow animate-in fade-in slide-in-from-bottom-4"
            style={{ animationDelay: `${index * 100}ms` }}
          >
            <h3 className="text-xl font-semibold mb-3">{idea.title}</h3>
            <p className="text-zinc-600 dark:text-zinc-400 mb-6 leading-relaxed">
              {idea.content}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => handleTurnIntoScript(idea)}
                className="flex items-center gap-2 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-900 rounded-lg text-sm font-medium transition-colors"
              >
                Turn into Script
                <ArrowRight size={16} />
              </button>
              <button
                onClick={() => handleDownload(idea)}
                className="flex items-center gap-2 px-4 py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white rounded-lg text-sm font-medium transition-colors"
              >
                <Download size={16} />
                Download .txt
              </button>
            </div>
          </div>
        ))}
      </div>

      <LimitModal isOpen={showLimitModal} onClose={() => setShowLimitModal(false)} />
    </div>
  );
}
