import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ReadableStream } from 'node:stream/web';
import Chatbot from './Chatbot';

vi.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({ user: null, isAuthenticated: false, isAdmin: false }),
}));
vi.mock('../contexts/ChatbotContext', () => ({
  useChatbot: () => ({ isOpen: true, setIsOpen: vi.fn(), closeChat: vi.fn(), toggleChat: vi.fn() }),
}));

const encoder = new TextEncoder();
const event = (value: object) => `data: ${JSON.stringify(value)}\n\n`;

function responseStream() {
  let controller: ReadableStreamDefaultController<Uint8Array>;
  const body = new ReadableStream<Uint8Array>({ start(c) { controller = c; } });
  return {
    response: new Response(body as globalThis.ReadableStream<Uint8Array>, {
      headers: { 'Content-Type': 'text/event-stream' },
    }),
    send: (value: string) => controller.enqueue(encoder.encode(value)),
    end: () => controller.close(),
  };
}

function openChat() {
  render(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><Chatbot /></MemoryRouter>);
  const input = screen.getByRole('textbox');
  const send = (message = 'hi') => {
    fireEvent.change(input, { target: { value: message } });
    fireEvent.keyDown(input, { key: 'Enter' });
  };
  return { input, send };
}

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn();
  vi.stubGlobal('fetch', vi.fn());
});
afterEach(() => vi.unstubAllGlobals());

describe('chatbot streaming replies', () => {
  it('renders the production greeting text field', async () => {
    const stream = responseStream();
    vi.mocked(fetch).mockResolvedValue(stream.response);
    const { input, send } = openChat();
    send();
    await act(async () => {
      stream.send(event({ text: 'Hi! I am NeuralNode.', sources: [], navigation_action: null }));
      stream.end();
    });
    expect(await screen.findByText('Hi! I am NeuralNode.')).toBeInTheDocument();
    await waitFor(() => expect(input).not.toBeDisabled());
  });

  it('appends chunks and prevents another request until the stream ends', async () => {
    const stream = responseStream();
    vi.mocked(fetch).mockResolvedValue(stream.response);
    const { input, send } = openChat();
    send();
    await act(async () => stream.send(event({ text: 'Hello ' })));
    expect(await screen.findByText('Hello')).toBeInTheDocument();
    expect(input).toBeDisabled();
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(fetch).toHaveBeenCalledTimes(1);
    await act(async () => {
      stream.send(event({ text: 'world!' }));
      stream.end();
    });
    expect(await screen.findByText('Hello world!')).toBeInTheDocument();
    await waitFor(() => expect(input).not.toBeDisabled());
  });

  it('shows streamed errors and preserves any partial reply', async () => {
    const stream = responseStream();
    vi.mocked(fetch).mockResolvedValue(stream.response);
    const { input, send } = openChat();
    send();
    await act(async () => {
      stream.send(event({ text: 'Partial reply.' }));
      stream.send(event({ error: 'I had trouble completing the response.' }));
    });
    expect(await screen.findByText('Partial reply.')).toBeInTheDocument();
    expect(await screen.findByText('I had trouble completing the response.')).toBeInTheDocument();
    await waitFor(() => expect(input).not.toBeDisabled());
  });

  it('shows an error when a successful stream contains no reply', async () => {
    const stream = responseStream();
    vi.mocked(fetch).mockResolvedValue(stream.response);
    const { send } = openChat();
    send();
    await act(async () => {
      stream.send(event({ sources: [], text: '', navigation_action: null }));
      stream.end();
    });
    expect(await screen.findByText("I didn't receive a response. Please try again in a moment.")).toBeInTheDocument();
  });

  it('keeps metadata and navigation denial separate from later reply chunks', async () => {
    const stream = responseStream();
    vi.mocked(fetch).mockResolvedValue(stream.response);
    const { send } = openChat();
    send('Take me to admin');
    await act(async () => {
      stream.send(event({ sources: [{ title: 'Club events', type: 'event', url: '/events' }] }));
    });
    expect(await screen.findByTitle('View Club events')).toHaveAttribute('href', '/events');
    await act(async () => {
      stream.send(event({ text: 'Reply ', navigation_action: { destination: 'admin', path: '/admin', label: 'Admin' } }));
      stream.send(event({ text: 'finished.' }));
      stream.end();
    });
    expect(await screen.findByText('Reply finished.')).toBeInTheDocument();
    expect(screen.getByText("⛔ You don't have permission to access the Admin Dashboard.")).toBeInTheDocument();
  });

  it('keeps legacy full-answer events compatible', async () => {
    const stream = responseStream();
    vi.mocked(fetch).mockResolvedValue(stream.response);
    const { send } = openChat();
    send();
    await act(async () => {
      stream.send(event({ answer: 'Hello' }));
      stream.send(event({ answer: 'Hello there!' }));
      stream.end();
    });
    expect(await screen.findByText('Hello there!')).toBeInTheDocument();
    expect(screen.queryByText('HelloHello there!')).not.toBeInTheDocument();
  });

  it('cancels a cleared request so its late chunks cannot overwrite the new chat', async () => {
    const stream = responseStream();
    vi.mocked(fetch).mockResolvedValue(stream.response);
    const { input, send } = openChat();
    send();
    await waitFor(() => expect(fetch).toHaveBeenCalledOnce());
    fireEvent.click(screen.getByRole('button', { name: 'Clear chat' }));
    expect(vi.mocked(fetch).mock.calls[0][1].signal.aborted).toBe(true);
    await act(async () => {
      stream.send(event({ text: 'Late reply from cleared request' }));
      stream.end();
    });
    expect(screen.queryByText('Late reply from cleared request')).not.toBeInTheDocument();
    expect(screen.getByText('Chat cleared. Hello Explorer! How can I help you today?')).toBeInTheDocument();
    expect(input).not.toBeDisabled();
  });

  it.each([429, 500])('handles HTTP %s without leaving an empty reply', async status => {
    vi.mocked(fetch).mockResolvedValue({ ok: false, status } as Response);
    const { input, send } = openChat();
    send();
    expect(await screen.findByText(status === 429
      ? /You're sending messages a little fast/
      : /I ran into an issue connecting/)).toBeInTheDocument();
    await waitFor(() => expect(input).not.toBeDisabled());
  });
});
