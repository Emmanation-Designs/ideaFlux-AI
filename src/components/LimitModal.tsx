import { X, Play, MessageCircle } from 'lucide-react';
import { cn } from '../lib/utils';
import { useState } from 'react';
import { useStore } from '../store/useStore';
import { toast } from 'sonner';

interface LimitModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LimitModal({ isOpen, onClose }: LimitModalProps) {
  const [isWatching, setIsWatching] = useState(false);
  const [timeLeft, setTimeLeft] = useState(10);
  const { addUsage } = useStore();

  if (!isOpen) return null;

  const handleWatchVideo = () => {
    setIsWatching(true);
    setTimeLeft(10);
    
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsWatching(false);
          addUsage(3); // Free up 3 uses
          toast.success('You earned +3 uses!');
          onClose();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl relative animate-in fade-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
        >
          <X size={20} />
        </button>

        <div className="p-8 text-center">
          <div className="w-16 h-16 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-2xl font-bold">15/15</span>
          </div>
          
          <h2 className="text-2xl font-bold mb-2">Daily limit reached</h2>
          <p className="text-zinc-500 dark:text-zinc-400 mb-8">
            You've used all your free generations for today. Upgrade to Pro for unlimited access or watch a short video to get more.
          </p>

          <div className="space-y-3">
            <button
              onClick={handleWatchVideo}
              disabled={isWatching}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white rounded-xl font-medium transition-colors disabled:opacity-50"
            >
              {isWatching ? (
                <span>Watching... {timeLeft}s</span>
              ) : (
                <>
                  <Play size={18} />
                  Watch short video for +3 uses
                </>
              )}
            </button>

            <a
              href="https://wa.me/447526596522"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-100 rounded-xl font-medium transition-colors"
            >
              <MessageCircle size={18} />
              Upgrade to Pro via WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
