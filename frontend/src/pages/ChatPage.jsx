import { useEffect, useRef } from "react";
import { useChatStore } from "../store/chatStore";
import Sidebar from "../components/chat/Sidebar";
import MessageBubble from "../components/chat/MessageBubble";
import InputBar from "../components/chat/InputBar";

export default function ChatPage({ goSettings }) {
  const { sessions, activeSession } = useChatStore();
  const session = sessions.find((s) => s.id === activeSession);

  const bottomRef = useRef();

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [session?.messages]);

  const noChats = sessions.length === 0;
  const invalidSession = !session;

  return (
    <div className="app">
      <Sidebar goSettings={goSettings} />

      <div className="chat">
        <div className="messages">

          {/* 🚨 SEM CHATS */}
          {noChats && (
            <div className="empty">
              <h2>💬 Nenhuma conversa ainda</h2>
              <p>Clique em <strong>+ Novo Chat</strong> para começar</p>
            </div>
          )}

          {/* 🚨 SESSION INVÁLIDA */}
          {!noChats && invalidSession && (
            <div className="empty">
              <p>⚠️ Sessão não encontrada</p>
            </div>
          )}

          {/* 💬 CHAT EXISTE MAS VAZIO */}
          {session && session.messages.length === 0 && (
            <div className="empty">
              💬 Comece uma conversa...
            </div>
          )}

          {/* 💬 MENSAGENS */}
          {session?.messages?.map((msg, i) => (
            <MessageBubble key={i} msg={msg} />
          ))}

          <div ref={bottomRef} />
        </div>

        {/* ✅ INPUT SÓ QUANDO TEM SESSÃO */}
        {session && <InputBar />}
      </div>
    </div>
  );
}