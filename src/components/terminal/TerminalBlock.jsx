import { useState } from "react";

export default function TerminalBlock({ command, output }) {
  const [copied, setCopied] = useState(false);

  return (
    <div className="terminal">
      <div className="terminal-header">
        <span>PowerShell</span>
        <button
          onClick={() => {
            navigator.clipboard.writeText(output);
            setCopied(true);
            setTimeout(() => setCopied(false), 1000);
          }}
        >
          {copied ? "Copiado" : "Copiar"}
        </button>
      </div>

      <pre className="terminal-body">
        <span className="cmd">$ {command}</span>
        {"\n"}
        {output}
      </pre>
    </div>
  );
}