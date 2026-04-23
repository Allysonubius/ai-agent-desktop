import { useChatStore } from "../../store/chatStore";
import { Trash2 } from "lucide-react";

export default function Sidebar({ goSettings }) {
  const {
    sessions,
    newSession,
    setActiveSession,
    activeSession,
    deleteSession
  } = useChatStore();

  const getLastUserMessage = (messages) => {
    if (!messages || messages.length === 0) return "Nova conversa";

    const lastUser = [...messages]
      .reverse()
      .find((m) => m.role === "user");

    if (!lastUser) return "Nova conversa";

    return lastUser.content.length > 40
      ? lastUser.content.slice(0, 40) + "..."
      : lastUser.content;
  };

  const handleDelete = (e, id) => {
    e.stopPropagation();

    const confirmDelete = window.confirm("Excluir este chat?");
    if (!confirmDelete) return;

    deleteSession(id);
  };

  return (
    <div className="sidebar">
      {/* ➕ NOVO CHAT */}
      <button className="new-chat" onClick={newSession}>
        + Novo Chat
      </button>

      {/* 📜 HISTÓRICO */}
      <div className="history">
        {sessions.length === 0 ? (
          <div className="empty-history">
            Nenhum chat ainda
          </div>
        ) : (
          sessions.map((s) => (
            <div
              key={s.id}
              className={`chat-item ${
                activeSession === s.id ? "active" : ""
              }`}
              onClick={() => setActiveSession(s.id)}
            >
              {/* 📝 TÍTULO */}
              <span className="chat-title">
                {getLastUserMessage(s.messages)}
              </span>

              {/* 🗑 DELETE */}
              <button
                className="delete-btn"
                onClick={(e) => handleDelete(e, s.id)}
                title="Excluir chat"
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))
        )}
      </div>

      {/* ⚙️ CONFIG */}
      <div className="settings-btn" onClick={goSettings}>
        ⚙️ Configurações
      </div>
    </div>
  );
}