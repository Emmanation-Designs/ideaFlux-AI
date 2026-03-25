import React, { useState, useEffect } from 'react';
import { useStore } from '../store/useStore';
import { Key, MessageCircle, Zap, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';

export default function Settings() {
  const { plan, usageCount, subscriptionExpiresAt, activatePro } = useStore();
  const [activationKey, setActivationKey] = useState('');
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    if (plan === 'Pro' && subscriptionExpiresAt) {
      const updateTimer = () => {
        const now = new Date();
        const expires = new Date(subscriptionExpiresAt);
        const diff = expires.getTime() - now.getTime();

        if (diff <= 0) {
          setTimeLeft('Expired');
          return;
        }

        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((diff % (1000 * 60)) / 1000);

        setTimeLeft(`${days}d ${hours}h ${minutes}m ${seconds}s`);
      };

      updateTimer();
      const interval = setInterval(updateTimer, 1000);
      return () => clearInterval(interval);
    }
  }, [plan, subscriptionExpiresAt]);

  const handleActivate = (e: React.FormEvent) => {
    e.preventDefault();
    if (activationKey.trim().length < 6) {
      toast.error('Invalid activation key');
      return;
    }
    
    // Simulate activation
    activatePro(30); // 30 days
    setActivationKey('');
    toast.success('Pro plan activated successfully!');
  };

  return (
    <div className="max-w-3xl mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Settings</h1>
        <p className="text-zinc-500 dark:text-zinc-400">
          Manage your account and subscription.
        </p>
      </div>

      <div className="space-y-6">
        {/* Plan Details */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-semibold mb-1">Current Plan</h2>
              <p className="text-zinc-500 dark:text-zinc-400">Your active subscription details</p>
            </div>
            <div className={`px-4 py-1.5 rounded-full text-sm font-semibold flex items-center gap-2 ${
              plan === 'Pro' 
                ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900' 
                : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300'
            }`}>
              {plan === 'Pro' ? <ShieldCheck size={16} /> : <Zap size={16} />}
              {plan}
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-between items-center py-3 border-b border-zinc-100 dark:border-zinc-800">
              <span className="text-zinc-600 dark:text-zinc-400">Daily Usage</span>
              <span className="font-medium">
                {plan === 'Pro' ? 'Unlimited' : `${usageCount} / 15`}
              </span>
            </div>
            
            {plan === 'Pro' && subscriptionExpiresAt && (
              <div className="flex justify-between items-center py-3 border-b border-zinc-100 dark:border-zinc-800">
                <span className="text-zinc-600 dark:text-zinc-400">Pro active</span>
                <span className="font-mono font-medium text-green-600 dark:text-green-400">
                  {timeLeft} remaining
                </span>
              </div>
            )}
          </div>

          {plan === 'Free' && (
            <div className="mt-6">
              <div className="w-full bg-zinc-100 dark:bg-zinc-800 rounded-full h-2 mb-2">
                <div 
                  className="bg-zinc-900 dark:bg-white h-2 rounded-full transition-all duration-500"
                  style={{ width: `${Math.min((usageCount / 15) * 100, 100)}%` }}
                ></div>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 text-right">
                Resets in 24 hours
              </p>
            </div>
          )}
        </div>

        {/* Activation */}
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 shadow-sm">
          <h2 className="text-xl font-semibold mb-1">Activate Pro</h2>
          <p className="text-zinc-500 dark:text-zinc-400 mb-6">Enter your activation key to unlock unlimited features.</p>

          <form onSubmit={handleActivate} className="flex gap-3">
            <div className="relative flex-1">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Key size={18} className="text-zinc-400" />
              </div>
              <input
                type="text"
                value={activationKey}
                onChange={(e) => setActivationKey(e.target.value)}
                placeholder="Enter activation key"
                className="w-full pl-10 pr-4 py-2.5 bg-transparent border border-zinc-300 dark:border-zinc-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100 focus:border-transparent transition-shadow"
              />
            </div>
            <button
              type="submit"
              disabled={!activationKey.trim()}
              className="px-6 py-2.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-900 rounded-xl font-medium transition-colors disabled:opacity-50 whitespace-nowrap"
            >
              Activate Pro
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-zinc-100 dark:border-zinc-800">
            <h3 className="font-medium mb-2">Need a key?</h3>
            <a
              href="https://wa.me/447526596522"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white rounded-lg text-sm font-medium transition-colors"
            >
              <MessageCircle size={16} />
              Upgrade via WhatsApp (+44 7526 596522)
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
