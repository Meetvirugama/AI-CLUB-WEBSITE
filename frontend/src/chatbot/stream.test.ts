import { describe, expect, it } from 'vitest';
import { ReadableStream } from 'node:stream/web';
import { readChatStream } from './stream';

describe('chat stream framing', () => {
  it('handles split UTF-8 bytes, CRLF, multiple events, comments and a final unterminated event', async () => {
    const bytes = new TextEncoder().encode(': keepalive\r\ndata: {"text":"Hi 🤖"}\r\n\r\ndata:{"text":" there"}\n\ndata: [DONE]\n\ndata: {"text":"!"}');
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        for (const byte of bytes) controller.enqueue(new Uint8Array([byte]));
        controller.close();
      },
    });
    const events: object[] = [];
    await readChatStream(body as globalThis.ReadableStream<Uint8Array>, value => events.push(value));
    expect(events).toEqual([{ text: 'Hi 🤖' }, { text: ' there' }, { text: '!' }]);
  });

  it('ignores malformed events and still reads the next valid event', async () => {
    const body = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.enqueue(new TextEncoder().encode('data: broken\n\ndata: {"text":"Hello"}\n\n'));
        controller.close();
      },
    });
    const events: object[] = [];
    await readChatStream(body as globalThis.ReadableStream<Uint8Array>, value => events.push(value));
    expect(events).toEqual([{ text: 'Hello' }]);
  });
});
