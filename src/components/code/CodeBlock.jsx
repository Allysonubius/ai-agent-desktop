import { useState } from "react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark } from "react-syntax-highlighter/dist/esm/styles/prism";

export default function CodeBlock({ code, language }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div style={{ position: "relative" }}>
      <button
        onClick={handleCopy}
        style={{
          position: "absolute",
          top: 8,
          right: 8,
          zIndex: 2,
          fontSize: 12,
          padding: "4px 8px",
          borderRadius: 6,
          border: "none",
          cursor: "pointer",
          background: "#2d2d2d",
          color: "#fff"
        }}
      >
        {copied ? "Copiado!" : "Copiar"}
      </button>

      <SyntaxHighlighter
        language={language}
        style={oneDark}
        customStyle={{
          borderRadius: "10px",
          padding: "16px",
          fontSize: "13px"
        }}
      >
        {code}
      </SyntaxHighlighter>
    </div>
  );
}