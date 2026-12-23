/** Read SSE events across arbitrary network chunk boundaries, including the final line at EOF. */
export async function readChatStream(
  body: ReadableStream<Uint8Array>,
  onEvent: (event: Record<string, unknown>) => void,
): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let data: string[] = [];

  const dispatch = () => {
    const payload = data.join('\n');
    data = [];
    if (!payload || payload.trim() === '[DONE]') return;
    let event: unknown;
    try {
      event = JSON.parse(payload);
    } catch {
      return;
    }
    if (event && typeof event === 'object' && !Array.isArray(event)) {
      onEvent(event as Record<string, unknown>);
    }
  };

  const line = (value: string) => {
    if (!value) dispatch();
    else if (value.startsWith('data:')) data.push(value.slice(5).replace(/^ /, ''));
  };

  try {
    while (true) {
      const { value, done } = await reader.read();
      buffer += done ? decoder.decode() : decoder.decode(value, { stream: true });
      let newline: number;
      while ((newline = buffer.indexOf('\n')) !== -1) {
        line(buffer.slice(0, newline).replace(/\r$/, ''));
        buffer = buffer.slice(newline + 1);
      }
      if (done) {
        if (buffer) line(buffer.replace(/\r$/, ''));
        dispatch();
        break;
      }
    }
  } finally {
    // Cancel unread data on a server error or a callback failure, then release the lock.
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

export class ChatResponseError extends Error {}
