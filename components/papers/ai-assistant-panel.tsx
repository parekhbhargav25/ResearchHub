"use client";

import { useEffect, useRef, useState, memo } from "react";
import { Bot, User, Send, Loader2, Sparkles, AlertCircle } from "lucide-react";
import { getConversation, saveConversation, type Message } from "@/lib/db";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

// interface Message {
//   id: string;
//   role: "user" | "assistant";
//   content: string;
// }

interface AIAssistantPanelProps {
  paperId: string;
  paperTitle: string;
  paperText: string;
  loading: boolean;
  error: string;
}

const AIAssistantPanel = memo(function AIAssistantPanel({
  paperId,
  paperTitle,
  paperText,
  loading,
  error,
}: AIAssistantPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState("");
  const [loadedPaperId, setLoadedPaperId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadConversation() {
      setMessages([]);
      setLoadedPaperId(null);

      try {
        const conversation = await getConversation(paperId);

        if (cancelled) return;

        setMessages(conversation?.messages ?? []);
        setLoadedPaperId(paperId);
      } catch (error) {
        console.error("Failed to load conversation:", error);
      }
    }

    loadConversation();

    return () => {
      cancelled = true;
    };
  }, [paperId]);

  // automatic saving

  useEffect(() => {
    if (loadedPaperId !== paperId) return;

    async function persistConversation() {
      try {
        await saveConversation({
          paperId,
          messages,
          updatedAt: new Date().toISOString(),
        });
      } catch (error) {
        console.error("Failed to save conversation:", error);
      }
    }

    persistConversation();
  }, [messages, paperId, loadedPaperId]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, sending]);

  async function sendMessage(question?: string) {
    const message = (question ?? input).trim();

    if (!message || sending || loading || !paperText) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: message,
    };

    setMessages((previous) => [...previous, userMessage]);
    setInput("");
    setSending(true);
    setChatError("");

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: message,
          paperTitle,
          paperText,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to generate an answer.");
      }

      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: "assistant",
        content: data.answer,
      };

      setMessages((previous) => [...previous, assistantMessage]);
    } catch (error) {
      setChatError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setSending(false);
    }
  }

  const suggestions = [
    "What is this paper about?",
    "Explain the methodology",
    "What are the key findings?",
    "What are the limitations?",
  ];

  return (
    <aside className="flex min-h-0 min-w-0 flex-[2] flex-col bg-card">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-border px-5 py-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Bot size={20} />
        </div>

        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-foreground">
            AI Assistant
          </h2>
          <p className="truncate text-xs text-muted-foreground">{paperTitle}</p>
        </div>

        <div className="ml-auto flex items-center gap-1 rounded-full bg-primary/10 px-2 py-1 text-xs text-primary">
          <Sparkles size={12} />
          AI
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-5 overflow-y-auto p-4">
        {messages.length === 0 && (
          <div className="flex min-h-full flex-col items-center justify-center text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <Sparkles size={26} />
            </div>

            <h3 className="text-base font-semibold text-foreground">
              Let's explore this paper
            </h3>

            <p className="mt-2 max-w-xs text-sm leading-6 text-muted-foreground">
              Ask questions about the research, methodology, findings, or
              anything else in this paper.
            </p>

            {!loading && !error && (
              <div className="mt-6 flex w-full max-w-sm flex-col gap-2">
                {suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => sendMessage(suggestion)}
                    disabled={sending || !paperText}
                    className="rounded-lg border border-border px-3 py-2.5 text-left text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <p className="mt-5 text-xs text-muted-foreground">
                Reading your research paper...
              </p>
            )}

            {error && <p className="mt-5 text-xs text-destructive">{error}</p>}
          </div>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${
              message.role === "user" ? "flex-row-reverse" : ""
            }`}
          >
            <div
              className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                message.role === "user"
                  ? "bg-muted text-foreground"
                  : "bg-primary/10 text-primary"
              }`}
            >
              {message.role === "user" ? <User size={16} /> : <Bot size={17} />}
            </div>

            <div
              className={`max-w-[85%] rounded-xl px-4 py-3 text-sm leading-6 ${
                message.role === "user"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/70 text-foreground"
              }`}
            >
              {message.role === "assistant" ? (
                <div className="research-markdown">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm, remarkMath]}
                    rehypePlugins={[rehypeKatex]}
                  >
                    {message.content}
                  </ReactMarkdown>
                </div>
              ) : (
                <p className="whitespace-pre-wrap break-words">
                  {message.content}
                </p>
              )}
            </div>
          </div>
        ))}

        {sending && (
          <div className="flex gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Bot size={17} />
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-muted/70 px-4 py-3 text-sm text-muted-foreground">
              <Loader2 size={15} className="animate-spin" />
              Thinking...
            </div>
          </div>
        )}

        {chatError && (
          <div className="flex items-start gap-2 rounded-lg bg-destructive/10 p-3 text-xs text-destructive">
            <AlertCircle size={15} className="mt-0.5 shrink-0" />
            {chatError}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="border-t border-border p-4">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            sendMessage();
          }}
          className="rounded-xl border border-border bg-background p-2"
        >
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                sendMessage();
              }
            }}
            placeholder={
              loading ? "Reading paper..." : "Ask anything about this paper..."
            }
            disabled={loading || sending || !paperText}
            rows={2}
            className="w-full resize-none bg-transparent px-2 py-1 text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:opacity-50"
          />

          <div className="flex items-center justify-between px-1 pt-2">
            <span className="text-xs text-muted-foreground">
              Shift + Enter for new line
            </span>

            <button
              type="submit"
              disabled={!input.trim() || sending || loading || !paperText}
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Send message"
            >
              {sending ? (
                <Loader2 size={17} className="animate-spin" />
              ) : (
                <Send size={16} />
              )}
            </button>
          </div>
        </form>

        <p className="mt-2 text-center text-[10px] text-muted-foreground">
          AI-generated answers may contain inaccuracies. Verify important
          findings.
        </p>
      </div>
    </aside>
  );
});

export default AIAssistantPanel;
