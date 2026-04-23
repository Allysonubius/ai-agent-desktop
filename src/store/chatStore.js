import { create } from "zustand";

export const useChatStore = create((set, get) => ({
  sessions: [],
  activeSession: null,
  isLoading: false,
  abortController: null,

  // =========================
  // SESSION
  // =========================
  newSession: () => {
    const id = crypto.randomUUID();

    set((state) => ({
      sessions: [
        ...state.sessions,
        {
          id,
          title: "Nova conversa",
          messages: []
        }
      ],
      activeSession: id,
      isLoading: false, // 🔥 libera input
      abortController: null // 🔥 evita travas antigas
    }));
  },

  setActiveSession: (id) => set({ activeSession: id }),

  // =========================
  // LOADING / CONTROL
  // =========================
  setLoading: (value) => set({ isLoading: value }),

  setAbortController: (controller) =>
    set({ abortController: controller }),

  stopGeneration: () => {
    const controller = get().abortController;

    if (controller) {
      controller.abort();
    }

    const sessionId = get().activeSession;

    if (sessionId) {
      get().finalizeLastMessage(sessionId, {
        tokens: 0,
        time: 0,
        stopped: true
      });
    }

    set({ isLoading: false, abortController: null });
  },

  // =========================
  // MESSAGES
  // =========================
  addMessage: (sessionId, message) =>
    set((state) => ({
      sessions: state.sessions.map((s) => {
        if (s.id !== sessionId) return s;

        const updatedMessages = [...s.messages, message];

        let title = s.title;

        // 🔥 define título com primeira pergunta
        if (message.role === "user" && s.messages.length === 0) {
          title =
            message.content.length > 40
              ? message.content.slice(0, 40) + "..."
              : message.content;
        }

        return {
          ...s,
          title,
          messages: updatedMessages
        };
      })
    })),

  // =========================
  // STREAM UPDATE
  // =========================
  updateLastMessage: (sessionId, updater) =>
    set((state) => ({
      sessions: state.sessions.map((s) => {
        if (s.id !== sessionId) return s;

        const msgs = [...s.messages];
        const last = msgs[msgs.length - 1];

        if (!last) return s;

        msgs[msgs.length - 1] = {
          ...last,
          content: updater(last.content || "")
        };

        return { ...s, messages: msgs };
      })
    })),

  // =========================
  // DELETE SESSION
  // =========================
  deleteSession: (id) =>
    set((state) => {
      const filtered = state.sessions.filter((s) => s.id !== id);

      let newActive = state.activeSession;

      if (state.activeSession === id) {
        newActive = filtered.length > 0 ? filtered[0].id : null;
      }

      return {
        sessions: filtered,
        activeSession: newActive,
        isLoading: false,       // 🔥 libera input
        abortController: null  // 🔥 evita bug de stream antigo
      };
    }),

  // =========================
  // FINALIZE
  // =========================
  finalizeLastMessage: (sessionId, meta) =>
    set((state) => ({
      sessions: state.sessions.map((s) => {
        if (s.id !== sessionId) return s;

        const msgs = [...s.messages];
        const last = msgs[msgs.length - 1];

        if (!last) return s;

        msgs[msgs.length - 1] = {
          ...last,
          loading: false,
          tokens: meta.tokens,
          time: meta.time
        };

        return { ...s, messages: msgs };
      })
    }))
}));