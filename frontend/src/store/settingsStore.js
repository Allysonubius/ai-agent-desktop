import { create } from "zustand";

export const useSettingsStore = create((set) => ({
  llmUrl: "http://127.0.0.1:1234",
  model: "gemma",
  workspace: "E:/meu-projeto",

  setConfig: (config) =>
    set((state) => ({
      ...state,
      ...config
    }))
}));