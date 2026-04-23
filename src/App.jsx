import { useState } from "react";
import ChatPage from "./pages/ChatPage";
import SettingsPage from "./pages/SettingsPage";

export default function App() {
  const [showSettings, setShowSettings] = useState(false);

  return (
    <>
      <ChatPage goSettings={() => setShowSettings(true)} />

      {showSettings && (
        <SettingsPage onClose={() => setShowSettings(false)} />
      )}
    </>
  );
}