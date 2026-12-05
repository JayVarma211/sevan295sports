import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, Bot, Loader2, MessageCircle, Send, X } from "lucide-react";
import { Link } from "react-router-dom";

import { api, type HelpChatLink, type HelpChatMessage } from "@/lib/api";
import { cn } from "@/lib/utils";

type ChatBubble = {
  id: string;
  role: "user" | "assistant";
  content: string;
  links?: HelpChatLink[];
};

const SESSION_KEY = "acticos-chat-session";
const suggestions = [
  "How do I register for a tournament?",
  "Where can I watch live matches?",
  "How does scorer access work?",
  "How do I add a YouTube live link?",
];

const welcome: ChatBubble = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! I’m the ACTICOS help assistant. Ask me about tournaments, live scores, YouTube links, scorer access or cricket scoring.",
  links: [
    { label: "Live scores", href: "/live" },
    { label: "Browse tournaments", href: "/tournaments" },
  ],
};

function createId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `chat-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function initialSessionId() {
  try {
    const existing = window.localStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const next = createId();
    window.localStorage.setItem(SESSION_KEY, next);
    return next;
  } catch {
    return createId();
  }
}

export function HelpChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatBubble[]>([welcome]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionId, setSessionId] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSessionId(initialSessionId());
  }, []);

  useEffect(() => {
    if (!open || !scrollRef.current) return;
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [open, messages, sending]);

  const send = async (value: string) => {
    const text = value.trim();
    if (!text || sending) return;
    const activeSession = sessionId || initialSessionId();
    if (!sessionId) setSessionId(activeSession);

    const history: HelpChatMessage[] = messages
      .filter((message) => message.id !== "welcome")
      .slice(-6)
      .map((message) => ({ role: message.role, content: message.content }));

    setMessages((current) => [
      ...current,
      { id: createId(), role: "user", content: text },
    ]);
    setInput("");
    setSending(true);
    setError(null);

    try {
      const result = await api.chat({ message: text, sessionId: activeSession, history });
      setMessages((current) => [
        ...current,
        {
          id: createId(),
          role: "assistant",
          content: result.answer,
          links: result.links,
        },
      ]);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to get an answer right now.");
    } finally {
      setSending(false);
    }
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void send(input);
  };

  return (
    <div className="fixed bottom-4 right-3 z-[70] sm:bottom-6 sm:right-6">
      {open ? (
        <section
          id="acticos-help-chat"
          className="flex h-[min(620px,calc(100dvh-2rem))] w-[calc(100vw-1.5rem)] max-w-[390px] flex-col overflow-hidden rounded-3xl bg-white shadow-2xl shadow-navy-950/20 ring-1 ring-navy-950/10"
        >
          <div className="flex items-center gap-3 bg-navy-950 px-4 py-3 text-white">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-500/20 text-brand-300">
              <Bot className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="font-display text-sm font-bold">ACTICOS Assistant</p>
              <p className="truncate text-[11px] text-white/50">Matches, scoring and tournament help</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close help assistant"
              className="grid h-8 w-8 place-items-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-[#f6f8fd] p-4">
            {messages.map((message) => (
              <div key={message.id} className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed",
                    message.role === "user"
                      ? "rounded-br-md bg-navy-900 text-white"
                      : "rounded-bl-md bg-white text-slate-700 ring-1 ring-navy-100",
                  )}
                >
                  <p className="whitespace-pre-line">{message.content}</p>
                  {message.links?.length ? (
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {message.links.map((link) => (
                        <Link
                          key={link.href}
                          to={link.href}
                          onClick={() => setOpen(false)}
                          className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700 ring-1 ring-brand-100 transition hover:bg-brand-100"
                        >
                          {link.label}
                          <ArrowUpRight className="h-3 w-3" />
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            ))}

            {messages.length === 1 ? (
              <div className="space-y-2 pt-1">
                <p className="px-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">Suggested questions</p>
                <div className="flex flex-wrap gap-2">
                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => void send(suggestion)}
                      className="rounded-full border border-navy-100 bg-white px-3 py-1.5 text-left text-[11px] font-medium text-navy-700 transition hover:border-brand-200 hover:bg-brand-50"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {sending ? (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-md bg-white px-3.5 py-2.5 text-xs text-slate-500 ring-1 ring-navy-100">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-brand-500" />
                  Thinking…
                </div>
              </div>
            ) : null}

            {error ? (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                {error}
              </div>
            ) : null}
          </div>

          <form onSubmit={submit} className="border-t border-navy-100 bg-white p-3">
            <div className="flex items-center gap-2 rounded-2xl border border-navy-200 bg-white px-3 py-2 focus-within:border-brand-400 focus-within:ring-2 focus-within:ring-brand-100">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                maxLength={600}
                placeholder="Ask a question…"
                className="min-w-0 flex-1 bg-transparent text-sm text-navy-900 outline-none placeholder:text-slate-400"
                aria-label="Ask the ACTICOS help assistant"
              />
              <button
                type="submit"
                disabled={sending || input.trim().length < 2}
                aria-label="Send question"
                className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-brand-600 text-white transition hover:brightness-110 disabled:opacity-40"
              >
                {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </button>
            </div>
            <p className="mt-1.5 text-center text-[10px] text-slate-400">
              Answers use ACTICOS help content. For account issues, use Contact.
            </p>
          </form>
        </section>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open ACTICOS help assistant"
          aria-expanded="false"
          className="inline-flex items-center gap-2 rounded-full bg-brand-600 px-4 py-3 text-sm font-semibold text-white shadow-xl shadow-brand-900/20 transition hover:-translate-y-0.5 hover:brightness-110"
        >
          <MessageCircle className="h-5 w-5" />
          <span className="hidden sm:inline">Need help?</span>
        </button>
      )}
    </div>
  );
}
