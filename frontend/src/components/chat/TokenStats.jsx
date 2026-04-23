import { useChatStore } from "../../store/chatStore";

export default function TokenStats() {
  const { totalTokens } = useChatStore();

  return (
    <div style={{ padding: 10, fontSize: 12 }}>
      🔢 Tokens totais: {totalTokens}
    </div>
  );
}