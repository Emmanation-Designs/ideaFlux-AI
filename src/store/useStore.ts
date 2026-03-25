import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface HistoryItem {
  id: string;
  type: 'idea' | 'script';
  title: string;
  content: string;
  created_at: string;
}

export interface HistorySession {
  id: string;
  title: string;
  created_at: string;
  items: HistoryItem[];
}

interface UserState {
  isDark: boolean;
  toggleTheme: () => void;
  usageCount: number;
  incrementUsage: () => void;
  addUsage: (amount: number) => void;
  plan: 'Free' | 'Pro';
  subscriptionExpiresAt: string | null;
  activatePro: (days: number) => void;
  hasSeenWelcome: boolean;
  setHasSeenWelcome: (seen: boolean) => void;
  history: HistorySession[];
  addSession: (session: HistorySession) => void;
  addItemToSession: (sessionId: string, item: HistoryItem) => void;
}

export const useStore = create<UserState>()(
  persist(
    (set) => ({
      isDark: true,
      toggleTheme: () => set((state) => ({ isDark: !state.isDark })),
      usageCount: 0,
      incrementUsage: () => set((state) => ({ usageCount: state.usageCount + 1 })),
      addUsage: (amount) => set((state) => ({ usageCount: Math.max(0, state.usageCount - amount) })),
      plan: 'Free',
      subscriptionExpiresAt: null,
      activatePro: (days) => {
        const expiresAt = new Date();
        expiresAt.setDate(expiresAt.getDate() + days);
        set({ plan: 'Pro', subscriptionExpiresAt: expiresAt.toISOString() });
      },
      hasSeenWelcome: false,
      setHasSeenWelcome: (seen) => set({ hasSeenWelcome: seen }),
      history: [],
      addSession: (session) => set((state) => ({ history: [session, ...state.history] })),
      addItemToSession: (sessionId, item) => set((state) => ({
        history: state.history.map(session => 
          session.id === sessionId 
            ? { ...session, items: [item, ...session.items] }
            : session
        )
      })),
    }),
    {
      name: 'ideaflux-storage',
    }
  )
);
