export async function sendMessage(message, options = {}) {
  const { onChunk, onDone, onError, signal } = options;

  const startTime = performance.now();

  // 🔥 MOVER PRA FORA DO TRY
  let fullText = "";
  let buffer = "";

  try {
    const res = await fetch("http://127.0.0.1:8000/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        session_id: "default",
        message,
      }),
      signal,
    });

    if (!res.ok) {
      let errorBody = "";
      try {
        errorBody = await res.text();
      } catch {}

      throw new Error(
        `HTTP ${res.status} - ${res.statusText} | ${errorBody}`
      );
    }

    if (!res.body) {
      throw new Error("No response body (stream not available)");
    }

    const reader = res.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });

      const lines = buffer.split("\n");
      buffer = lines.pop();

      for (const line of lines) {
        if (!line.trim()) continue;

        let parsed;
        try {
          parsed = JSON.parse(line);
        } catch (e) {
          console.warn("Invalid JSON line:", line);
          continue;
        }

        // START
        if (parsed.type === "start") {
          if (parsed.mode === "tool") {
            onChunk?.(`\n[🔧 Executando ${parsed.tool}...]\n`);
          }

          if (parsed.mode === "command") {
            onChunk?.(`\n[💻 Executando comando]\n`);
          }
        }

        // CHUNK
        if (parsed.type === "chunk") {
          fullText += parsed.data;
          onChunk?.(parsed.data);
        }

        // FILE
        if (parsed.type === "file") {
          onChunk?.(parsed);
        }

        // TERMINAL
        if (parsed.type === "terminal") {
          onChunk?.(parsed);
        }

        // ERROR STREAM
        if (parsed.type === "error") {
          onError?.(parsed.data);
        }

        // DONE
        if (parsed.type === "done") {
          const endTime = performance.now();

          onDone?.({
            tokens: fullText.split(" ").length,
            time: ((endTime - startTime) / 1000).toFixed(2),
          });
        }

        if (parsed.type === "http_error") {
          onError?.(parsed);
        }
      }
    }

  } catch (err) {
    if (err.name === "AbortError") {
      onDone?.({
        tokens: fullText.split(" ").length,
        time: ((performance.now() - startTime) / 1000).toFixed(2),
        stopped: true
      });
      return;
    }

    onError?.(err);
  }
}