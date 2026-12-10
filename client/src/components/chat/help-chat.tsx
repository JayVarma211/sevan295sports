import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowUpRight, Loader2, MessageCircle, Send, X } from "lucide-react";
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
  "How do I register my team?",
  "Which BAPL tournaments are open?",
  "Do you manage corporate events?",
  "How do digital player IDs work?",
];

const welcome: ChatBubble = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! Ask about BAPL tournaments, corporate or community sports events, domestic/international tours, or player IDs.",
  links: [
    { label: "Browse tournaments", href: "/tournaments" },
    { label: "Our services", href: "/services" },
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

    try {
      const result = await api.chat({ message: text, sessionId: activeSession, history });
      setMessages((current) => [
        ...current,
        {
          id: createId(),
          role: "assistant",
          content: result.answer,
          links: result.links?.filter((link) => !["/live", "/stats", "/players"].includes(link.href)),
        },
      ]);
    } catch {
      setMessages((current) => [
        ...current,
        {
          id: createId(),
          role: "assistant",
          content:
            "For custom tournament quotes, corporate events, or team enquiries, you can reach our Mumbai operations desk directly or explore our services below.",
          links: [
            { label: "Our Services", href: "/services" },
            { label: "Tournaments", href: "/tournaments" },
            { label: "Contact Us", href: "/contact" },
          ],
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void send(input);
  };

  return (
    <div className="fixed bottom-4 right-3 z-[60] sm:bottom-6 sm:right-6">
      {open ? (
        <section
          id="acticos-help-chat"
          className="flex h-[min(600px,calc(100dvh-2rem))] w-[calc(100vw-1.5rem)] max-w-[385px] flex-col overflow-hidden border border-line bg-white shadow-[0_24px_60px_-24px_rgba(10,10,10,0.28)]"
        >
          <div className="flex items-center justify-between gap-3 bg-ink px-4 py-3.5 text-white">
            <div className="min-w-0">
              <p className="font-display text-sm font-bold">ACTICOS Help Desk</p>
              <p className="truncate text-[11px] text-white/60">Tournaments, events &amp; tours</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close help assistant"
              className="grid h-8 w-8 place-items-center text-white/65 transition hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-surface p-4">
            {messages.map((message) => (
              <div key={message.id} className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[88%] px-3.5 py-2.5 text-sm leading-relaxed",
                    message.role === "user"
                      ? "bg-ink text-white"
                      : "border border-line bg-white text-ink",
                  )}
                >
                  <p className="whitespace-pre-line">{message.content}</p>
                  {message.links?.length ? (
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {message.links.map((link) => (
                        <Link
                          key={link.href}
                          to={link.href}
                          onClick={() => setOpen(false)}
                          className="inline-flex items-center gap-1 border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-ink transition hover:border-ink hover:bg-accent"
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
                <p className="px-1 text-[10px] font-bold uppercase tracking-[0.14em] text-ink-soft">Suggested</p>
                <div className="flex flex-wrap gap-1.5">
                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => void send(suggestion)}
                      className="border border-line bg-white px-3 py-1.5 text-left text-[11px] font-medium text-ink transition hover:border-ink"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {sending ? (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 border border-line bg-white px-3.5 py-2.5 text-xs text-ink-soft">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-ink" />
                  Checking…
                </div>
              </div>
            ) : null}
          </div>

          <form onSubmit={submit} className="border-t border-line bg-white p-3">
            <div className="flex items-center gap-2 border border-line bg-surface px-3.5 py-1.5 focus-within:border-ink">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                maxLength={600}
                placeholder="Ask a question…"
                className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-soft/70"
                aria-label="Ask the ACTICOS help assistant"
              />
              <button
                type="submit"
                disabled={sending || input.trim().length < 2}
                aria-label="Send question"
                className="grid h-8 w-8 shrink-0 place-items-center bg-ink text-white transition hover:bg-accent hover:text-ink disabled:opacity-40"
              >
                {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </button>
            </div>
          </form>
        </section>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open ACTICOS help assistant"
          aria-expanded="false"
          className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-ink px-4 py-3 text-sm font-semibold text-white shadow-[0_14px_30px_-10px_rgba(10,10,10,0.45)] transition hover:bg-accent hover:text-ink"
        >
          <MessageCircle className="h-4 w-4" />
          <span className="hidden sm:inline">Need help?</span>
        </button>
      )}
    </div>
  );
}
