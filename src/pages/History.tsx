import React, { useState } from 'react';
import { Download, ArrowRight, FolderOpen, ChevronDown, ChevronUp, FileText, Lightbulb } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { useStore, HistoryItem, HistorySession } from '../store/useStore';
import { cn } from '../lib/utils';

export default function History() {
  const { history } = useStore();
  const navigate = useNavigate();
  const [expandedSessions, setExpandedSessions] = useState<Set<string>>(new Set());

  const toggleSession = (sessionId: string) => {
    setExpandedSessions(prev => {
      const next = new Set(prev);
      if (next.has(sessionId)) {
        next.delete(sessionId);
      } else {
        next.add(sessionId);
      }
      return next;
    });
  };

  const handleDownload = (item: HistoryItem) => {
    const content = `${item.title}\n\n${item.content}`;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${item.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(`${item.type === 'idea' ? 'Idea' : 'Script'} downloaded!`);
  };

  const handleTurnIntoScript = (item: HistoryItem, sessionId: string) => {
    navigate('/scripting', { state: { initialIdea: item, sessionId } });
  };

  return (
    <div className="max-w-5xl mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">History</h1>
        <p className="text-zinc-500 dark:text-zinc-400">
          Your previously generated ideas and scripts, grouped by session.
        </p>
      </div>

      {history.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl border-dashed">
          <FolderOpen size={48} className="text-zinc-300 dark:text-zinc-700 mb-4" />
          <h3 className="text-lg font-medium text-zinc-900 dark:text-zinc-100 mb-1">No history yet</h3>
          <p className="text-zinc-500 dark:text-zinc-400 mb-4">Generate your first idea to see it here.</p>
          <button
            onClick={() => navigate('/')}
            className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-900 rounded-lg font-medium transition-colors"
          >
            Create Idea
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {history.map((session) => {
            const isExpanded = expandedSessions.has(session.id);
            return (
              <div 
                key={session.id} 
                className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl overflow-hidden shadow-sm"
              >
                <button
                  onClick={() => toggleSession(session.id)}
                  className="w-full flex items-center justify-between p-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center text-zinc-500 dark:text-zinc-400 shrink-0">
                      <FolderOpen size={20} />
                    </div>
                    <div>
                      <h3 className="font-semibold text-zinc-900 dark:text-zinc-100 line-clamp-1">
                        {session.title || 'Untitled Session'}
                      </h3>
                      <p className="text-sm text-zinc-500 dark:text-zinc-400">
                        {new Date(session.created_at).toLocaleString()} • {session.items.length} items
                      </p>
                    </div>
                  </div>
                  <div className="text-zinc-400">
                    {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                  </div>
                </button>

                {isExpanded && (
                  <div className="p-4 pt-0 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                      {session.items.map((item) => (
                        <div 
                          key={item.id}
                          className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 shadow-sm flex flex-col"
                        >
                          <div className="flex items-center gap-2 mb-3">
                            <span className={cn(
                              "px-2.5 py-1 rounded-full text-xs font-medium flex items-center gap-1.5",
                              item.type === 'idea' 
                                ? "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                                : "bg-purple-50 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400"
                            )}>
                              {item.type === 'idea' ? <Lightbulb size={12} /> : <FileText size={12} />}
                              {item.type === 'idea' ? 'Idea' : 'Script'}
                            </span>
                          </div>
                          <h4 className="text-lg font-semibold mb-2 line-clamp-1">{item.title}</h4>
                          <p className="text-zinc-600 dark:text-zinc-400 mb-4 text-sm leading-relaxed line-clamp-3 flex-1">
                            {item.content}
                          </p>
                          <div className="flex items-center justify-between mt-auto pt-4 border-t border-zinc-100 dark:border-zinc-800">
                            <span className="text-xs text-zinc-400 dark:text-zinc-500">
                              {new Date(item.created_at).toLocaleDateString()}
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => handleDownload(item)}
                                className="p-2 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
                                title="Download .txt"
                              >
                                <Download size={18} />
                              </button>
                              {item.type === 'idea' && (
                                <button
                                  onClick={() => handleTurnIntoScript(item, session.id)}
                                  className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-900 rounded-lg text-sm font-medium transition-colors"
                                >
                                  Script
                                  <ArrowRight size={16} />
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
