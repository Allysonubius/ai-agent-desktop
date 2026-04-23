export function parseMessage(text) {
  const regex = /```(\w+)?([\s\S]*?)```/g;
  let result = [];
  let lastIndex = 0;

  let match;
  while ((match = regex.exec(text))) {
    if (match.index > lastIndex) {
      result.push({
        type: "text",
        content: text.slice(lastIndex, match.index),
      });
    }

    result.push({
      type: "code",
      lang: match[1] || "text",
      content: match[2],
    });

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    result.push({
      type: "text",
      content: text.slice(lastIndex),
    });
  }

  return result;
}