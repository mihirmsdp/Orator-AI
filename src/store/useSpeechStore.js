import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

const useSpeechStore = create(
  persist(
    (set, get) => ({
      // --- State ---
      isRecording: false,
      isAnalyzing: false,
      lastResult: null,
      history: [],

      // --- Actions ---
      setRecording: (status) => set({ isRecording: status }),
      setAnalyzing: (status) => set({ isAnalyzing: status }),

      // Save new result
      setLastResult: (result) => {
        const newEntry = {
          id: Date.now(),
          date: new Date().toISOString(),
          ...result,
        };
        set((state) => ({
          lastResult: newEntry,
          history: [newEntry, ...state.history],
        }));
      },

      // Open an old result
      previewResult: (historyItem) => {
        set({ lastResult: historyItem });
      },

      // Close the view
      closeResult: () => set({ lastResult: null }),

      // ✅ NEW: Delete a specific speech
      deleteSpeech: (id) =>
        set((state) => {
          // 1. Remove from history array
          const newHistory = state.history.filter((item) => item.id !== id);

          // 2. If we are currently viewing the deleted item, close the view
          // Otherwise, keep the current view open
          const shouldClose = state.lastResult?.id === id;

          return {
            history: newHistory,
            lastResult: shouldClose ? null : state.lastResult,
          };
        }),

      clearHistory: () => set({ history: [] }),
    }),
    {
      name: "speech-storage",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({ history: state.history }),
    }
  )
);

export default useSpeechStore;
