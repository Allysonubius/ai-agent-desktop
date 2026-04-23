import TerminalBlock from "../terminal/TerminalBlock";
import CodeBlock from "../code/CodeBlock";

export default function MessageBubble({ msg }) {
  const isUser = msg.role === "user";

  const safeStringify = (value) => {
    if (typeof value === "string") return value;
    try {
      return JSON.stringify(value, null, 2);
    } catch {
      return String(value);
    }
  };

  const escapeHtml = (unsafe) => {
    return unsafe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  };

  const formatText = (text) => {
    return escapeHtml(text)
      .replace(/\*{3,}/g, "")
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/`(.*?)`/g, "<code>$1</code>");
  };

  const isTableSeparator = (line) => {
    return /^(\|\s*:?-+:?\s*)+\|?$/.test(line.trim());
  };

  const normalizeRow = (row) => {
    return row
      .trim()
      .replace(/^\|?/, "|")
      .replace(/\|?$/, "|")
      .split("|")
      .map((cell) => cell.trim())
      .join(" | ");
  };

  const parseContent = (content) => {
    if (!content) return [];

    if (Array.isArray(content)) {
      return content.flatMap((item) => parseContent(item));
    }

    if (typeof content === "object") {
      if (content.type === "terminal") {
        return [{
          type: "terminal",
          command: content.command,
          output: content.output || content.stdout || content.stderr
        }];
      }

      return [{ type: "json", content: safeStringify(content) }];
    }

    const text = String(content);
    const parts = [];

    if (text.includes("[🔧") || text.includes("[💻")) {
      return [{ type: "terminal_stream", content: text }];
    }

    try {
      const parsed = JSON.parse(text);
      if (parsed.stdout || parsed.stderr) {
        return [{
          type: "terminal",
          command: parsed.command || "command",
          output: parsed.stdout || parsed.stderr
        }];
      }
    } catch {}

    const codeRegex = /```(\w+)?\n([\s\S]*?)```/g;

    let lastIndex = 0;
    let match;

    while ((match = codeRegex.exec(text)) !== null) {
      const [full, lang, code] = match;

      if (match.index > lastIndex) {
        parts.push({
          type: "text",
          content: text.slice(lastIndex, match.index),
        });
      }

      parts.push({
        type: "code",
        language: lang || "text",
        content: code.trim(),
      });

      lastIndex = match.index + full.length;
    }

    const remainingText =
      lastIndex < text.length ? text.slice(lastIndex) : "";

    const lines = remainingText.split("\n");

    let i = 0;
    let textBuffer = [];

    const flushText = () => {
      if (textBuffer.length) {
        parts.push({
          type: "text",
          content: textBuffer.join("\n"),
        });
        textBuffer = [];
      }
    };

    while (i < lines.length) {
      const rawLine = lines[i];
      const detect = rawLine.replace(/^[\s\u00A0]+/, "");

      // HEADINGS
      if (/^#{1,6}(\s|$)/.test(detect)) {
        flushText();

        const level = detect.match(/^#{1,6}/)[0].length;
        const content = detect.replace(/^#{1,6}\s*/, "");

        parts.push({
          type: "heading",
          level,
          content,
        });

        i++;
        continue;
      }

      // TABLE
      if (
        detect.includes("|") &&
        i + 1 < lines.length &&
        isTableSeparator(lines[i + 1])
      ) {
        flushText();

        const tableLines = [];

        tableLines.push(normalizeRow(lines[i]));
        tableLines.push(lines[i + 1]);

        i += 2;

        while (
          i < lines.length &&
          lines[i].includes("|") &&
          lines[i].trim() !== ""
        ) {
          tableLines.push(normalizeRow(lines[i]));
          i++;
        }

        parts.push({
          type: "table",
          content: tableLines.join("\n"),
        });

        continue;
      }

      // TEXTO
      if (rawLine !== "") {
        textBuffer.push(rawLine);
      } else {
        flushText();
      }

      i++;
    }

    flushText();

    return parts;
  };

  const parts = parseContent(msg.content);

  return (
    <div className={`bubble-wrapper ${isUser ? "right" : "left"}`}>
      <div className={`message ${isUser ? "user" : "ai"}`}>
        <div className="content">

          {parts.map((part, i) => {

            if (part.type === "heading") {
              const Tag = `h${part.level}`;
              return (
                <Tag key={i} className={`heading h${part.level}`}>
                  {part.content}
                </Tag>
              );
            }

            if (part.type === "code") {
              return (
                <CodeBlock
                  key={i}
                  code={safeStringify(part.content)}
                  language={part.language}
                />
              );
            }

            if (part.type === "terminal") {
              return (
                <TerminalBlock
                  key={i}
                  command={part.command}
                  output={safeStringify(part.output)}
                />
              );
            }

            if (part.type === "terminal_stream") {
              return (
                <TerminalBlock
                  key={i}
                  command="executando..."
                  output={part.content}
                  streaming
                />
              );
            }

            if (part.type === "table") {
              const rows = part.content
                .split("\n")
                .map((r) => r.trim())
                .filter(Boolean);

              const headers = rows[0]
                .split("|")
                .map((h) => h.trim())
                .filter(Boolean);

              const body = rows.slice(2).map((row) =>
                row.split("|").map((cell) => cell.trim()).filter(Boolean)
              );

              return (
                <div key={i} className="table-wrapper">
                  <table className="table-block">
                    <thead>
                      <tr>
                        {headers.map((h, idx) => (
                          <th key={idx}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {body.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) => (
                            <td
                              key={cIdx}
                              dangerouslySetInnerHTML={{
                                __html: formatText(cell)
                              }}
                            />
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            }

            return (
              <p
                key={i}
                className="text-block"
                dangerouslySetInnerHTML={{
                  __html: formatText(safeStringify(part.content))
                }}
              />
            );
          })}

          {/* 🔥 LOADING */}
          {msg.loading && (
            <div className="thinking">
              <span className="label">Pensando</span>
              <span className="dots">
                <span>.</span>
                <span>.</span>
                <span>.</span>
              </span>
            </div>
          )}

          {/* 🔥 META INFO (TOKENS + TEMPO) */}
          {!isUser && !msg.loading && (
            <div className="meta">
              <span>{msg.tokens ?? 0} tokens</span>
              <span>{msg.time ?? 0} ms</span>
              {msg.stopped && <span>(interrompido)</span>}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}