
"use client";

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface Message {
  role: "user" | "model";
  content: string;
}

interface ChatHistoryState {
    messages: Message[];
    addMessage: (message: Message) => void;
    clearHistory: () => void;
}

export const useChatHistory = create<ChatHistoryState>()(
  persist(
    (set) => ({
      messages: [],
      addMessage: (message) => {
        set((state) => ({ 
            messages: [...state.messages, message]
        }));
      },
      clearHistory: () => {
        set({ messages: [] });
      },
    }),
    {
      name: 'chat-history-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
