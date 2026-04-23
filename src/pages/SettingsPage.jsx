import { useState } from "react";
import { useSettingsStore } from "../store/settingsStore";

export default function SettingsPage({ onClose }) {
  const { llmUrl, model, workspace, setConfig } = useSettingsStore();

  const [loading, setLoading] = useState(false);

  // 🔥 selecionar pasta via Electron
  const handleSelectFolder = async () => {
    try {
      if (!window.electronAPI?.selectFolder) {
        alert("Seleção de pasta só funciona no app desktop (Electron)");
        return;
      }

      const selectedPath = await window.electronAPI.selectFolder();

      if (selectedPath) {
        setConfig({ workspace: selectedPath });
      }
    } catch (err) {
      console.error("Erro ao abrir explorer:", err);
      alert("Erro ao abrir o explorador de arquivos");
    }
  };

  // 🔥 salvar config
  const handleSave = async () => {
    setLoading(true);

    try {
      await fetch("http://127.0.0.1:8000/config", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          llmUrl,
          model,
          workspace,
        }),
      });

      onClose();
    } catch (err) {
      console.error("Erro ao salvar config:", err);
      alert("Erro ao salvar configurações");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="settings-overlay" onClick={onClose}>
      <div
        className="settings-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <h2>⚙️ Configurações</h2>

        {/* LLM */}
        <label>URL do LLM</label>
        <input
          value={llmUrl}
          onChange={(e) => setConfig({ llmUrl: e.target.value })}
          placeholder="http://127.0.0.1:1234"
        />

        {/* MODEL */}
        <label>Modelo</label>
        <input
          value={model}
          onChange={(e) => setConfig({ model: e.target.value })}
          placeholder="gemma / mistral / llama"
        />

        {/* WORKSPACE */}
        <label>Workspace</label>

        <div style={{ display: "flex", gap: "8px" }}>
          <input
            value={workspace}
            onChange={(e) => setConfig({ workspace: e.target.value })}
            placeholder="Selecione uma pasta..."
            style={{ flex: 1 }}
          />

          <button
            onClick={handleSelectFolder}
            title="Selecionar pasta"
            style={{ minWidth: "40px" }}
          >
            📁
          </button>
        </div>

        {/* SAVE */}
        <button onClick={handleSave} disabled={loading}>
          {loading ? "Salvando..." : "Salvar e fechar"}
        </button>
      </div>
    </div>
  );
}