'use client';

import { type FormEvent, useEffect, useRef, useState } from 'react';

type Health = {
  ok: boolean;
  service: string;
  aiConfigured: boolean;
  supabaseConfigured: boolean;
};

type ChatMessage = { role: 'user' | 'assistant'; content: string };

async function fetchHealth(): Promise<Health> {
  const response = await fetch('/api/health');
  if (!response.ok) throw new Error(`Status ${response.status}`);
  return (await response.json()) as Health;
}

export default function HomePage() {
  const [health, setHealth] = useState<Health | null>(null);
  const [healthError, setHealthError] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const logRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    fetchHealth().then(
      (data) => {
        if (cancelled) return;
        setHealth(data);
        setHealthError(false);
      },
      () => {
        if (!cancelled) setHealthError(true);
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const log = logRef.current;
    if (log) log.scrollTo({ top: log.scrollHeight });
  }, [messages]);

  async function retryHealth() {
    setHealthError(false);
    try {
      setHealth(await fetchHealth());
    } catch {
      setHealthError(true);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = input.trim();
    if (!content || isStreaming) return;

    const nextMessages: ChatMessage[] = [...messages, { role: 'user', content }];
    setMessages([...nextMessages, { role: 'assistant', content: '' }]);
    setInput('');
    setError(null);
    setIsStreaming(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: nextMessages }),
      });

      if (response.status === 503) {
        throw new Error('AI is not configured. Set AI_API_KEY on the server.');
      }
      if (!response.ok) {
        throw new Error(`Chat request failed (${response.status}).`);
      }
      if (!response.body) {
        throw new Error('Chat response had no body.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setMessages((prev) =>
          prev.map((message, index) =>
            index === prev.length - 1
              ? { ...message, content: message.content + chunk }
              : message,
          ),
        );
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Something went wrong.');
      setMessages(nextMessages);
    } finally {
      setIsStreaming(false);
    }
  }

  return (
    <main className="container">
      <header>
        <h1>ovh-work</h1>
        <p className="muted">Next.js 15 · Vercel AI SDK · Supabase pgvector</p>
      </header>

      <section className="card" aria-label="Service status">
        <h2>Status</h2>
        {healthError ? (
          <div className="row">
            <p className="error">Could not read service status.</p>
            <button type="button" className="link" onClick={retryHealth}>
              Retry
            </button>
          </div>
        ) : health ? (
          <ul className="rows">
            <li>
              <span>Service</span>
              <span className="badge ok">{health.service}</span>
            </li>
            <li>
              <span>AI</span>
              <span className={health.aiConfigured ? 'badge ok' : 'badge'}>
                {health.aiConfigured ? 'Configured' : 'Not configured'}
              </span>
            </li>
            <li>
              <span>Supabase</span>
              <span className={health.supabaseConfigured ? 'badge ok' : 'badge'}>
                {health.supabaseConfigured ? 'Configured' : 'Not configured'}
              </span>
            </li>
          </ul>
        ) : (
          <p className="muted">Checking service…</p>
        )}
      </section>

      <section className="card" aria-label="Chat">
        <h2>Chat</h2>
        {messages.length === 0 ? (
          <p className="muted">No messages yet — send one to start.</p>
        ) : (
          <div className="messages" ref={logRef}>
            {messages.map((message, index) => (
              <div key={index} className={`message ${message.role}`}>
                <span className="message-role">
                  {message.role === 'user' ? 'You' : 'Assistant'}
                </span>
                <p>{message.content || (isStreaming ? '…' : '')}</p>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label htmlFor="prompt">Message</label>
          <textarea
            id="prompt"
            rows={3}
            value={input}
            placeholder="Ask a question…"
            disabled={isStreaming}
            aria-describedby={error ? 'chat-error' : undefined}
            onChange={(event) => setInput(event.target.value)}
          />
          {error ? (
            <p id="chat-error" className="error">
              {error}
            </p>
          ) : null}
          <button type="submit" disabled={isStreaming || input.trim() === ''}>
            {isStreaming ? 'Sending…' : 'Send'}
          </button>
        </form>
      </section>
    </main>
  );
}
