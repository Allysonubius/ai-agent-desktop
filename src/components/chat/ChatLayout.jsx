import Sidebar from "./Sidebar";
import ChatPage from "../../pages/ChatPage";
import SettingsPage from "../../pages/SettingsPage";
import { useState } from "react";

export default function ChatLayout() {
  const [tab, setTab] = useState("chat");

  return (
    <div className="app">
      <Sidebar setTab={setTab} />
      <div className="main">
        {tab === "chat" && <ChatPage />}
        {tab === "settings" && <SettingsPage />}
      </div>
    </div>
  );
}