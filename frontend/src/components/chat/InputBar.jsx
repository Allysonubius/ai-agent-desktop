import { useState } from "react";
import { useChatStore } from "../../store/chatStore";
import { sendMessage } from "../../api/api";

export default function InputBar() {
  const [input, setInput] = useState("");

  // 🔥 selectors (evita re-render a cada chunk)
  const activeSession = useChatStore(s => s.activeSession);
  const sessions = useChatStore(s => s.sessions);

  const newSession = useChatStore(s => s.newSession);
  const addMessage = useChatStore(s => s.addMessage);
  const updateLastMessage = useChatStore(s => s.updateLastMessage);
  const finalizeLastMessage = useChatStore(s => s.finalizeLastMessage);

  const isLoading = useChatStore(s => s.isLoading);
  const setLoading = useChatStore(s => s.setLoading);
  const setAbortController = useChatStore(s => s.setAbortController);
  const stopGeneration = useChatStore(s => s.stopGeneration);

  const handleSend = async () => {
    if (!input.trim()) return;

    let sessionId = activeSession;

    // 🔥 garante sessão válida
    const sessionExists = sessions.some(s => s.id === sessionId);

    if (!sessionId || !sessionExists) {
      newSession();
      sessionId = useChatStore.getState().activeSession;
    }

    const text = input;

    // ⚡ limpa input IMEDIATO
    setInput("");

    // 👤 mensagem do usuário
    addMessage(sessionId, {
      role: "user",
      content: text
    });

    // 🤖 placeholder IA
    addMessage(sessionId, {
      role: "assistant",
      content: "",
      loading: true,
      tokens: 0,
      time: 0
    });

    setTimeout(() => {
      setLoading(true);
    }, 0);

    const controller = new AbortController();
    setAbortController(controller);

    try {
      await sendMessage(text, {
        signal: controller.signal,

        onChunk: (chunk) => {
          // 🔥 suporta string e objetos (file, terminal, etc)
          updateLastMessage(sessionId, (prev) => {
            if (typeof chunk === "string") {
              return prev + chunk;
            }

            // se vier objeto, vira array estruturado
            return [...(Array.isArray(prev) ? prev : [prev]), chunk];
          });
        },

        onDone: ({ tokens, time, stopped }) => {
          finalizeLastMessage(sessionId, {
            tokens,
            time, // já em ms (ajustar no sendMessage se quiser)
            stopped
          });

          setLoading(false);
          setAbortController(null);
        },

        onError: (err) => {
          console.error(err);

          updateLastMessage(sessionId, () => "❌ Erro ao gerar resposta");

          setLoading(false);
          setAbortController(null);
        }
      });

    } catch (err) {
      if (err.name !== "AbortError") {
        console.error(err);
      }

      setLoading(false);
      setAbortController(null);
    }
  };

  return (
    <div className="input-bar">
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        placeholder="Digite sua mensagem..."
        disabled={false}
        autoFocus
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSend();
          }
        }}
      />

      {!isLoading ? (
        <button onClick={handleSend}>
          Enviar
        </button>
      ) : (
        <button className="stop" onClick={stopGeneration}>
          Stop
        </button>
      )}
    </div>
  );
}