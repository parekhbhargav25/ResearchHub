"use client";

import { useEffect, useRef, useState, memo } from "react";
import { Bot, User, Send, Loader2, Sparkles, AlertCircle } from "lucide-react";

import {
  getConversation,
  saveConversation,
  type Message,
  type Source,
} from "@/lib/db";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import "katex/dist/katex.min.css";

interface AIAssistantPanelProps {
  paperId: string;
  paperTitle: string;
  paperText: string;
  loading: boolean;
  error: string;
  onNavigateToPage: ((pageNumber: number, content: string) => void) | null;
}

const AIAssistantPanel = memo(function AIAssistantPanel({
  paperId,
  paperTitle,
  paperText,
  loading,
  error,
  onNavigateToPage,
}: AIAssistantPanelProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState("");
  const [loadedPaperId, setLoadedPaperId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load conversation history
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

        if (!cancelled) {
          setChatError("Unable to load conversation history.");
        }
      }
    }

    loadConversation();

    return () => {
      cancelled = true;
    };
  }, [paperId]);

  // Automatically save conversation, including source citations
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

  // Scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, sending]);

  // Send a question and process the server-sent events
  async function sendMessage(question?: string) {
    const message = (question ?? input).trim();

    if (!message || sending || loading || loadedPaperId !== paperId) {
      return;
    }

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: message,
    };

    const assistantId = crypto.randomUUID();

    const assistantMessage: Message = {
      id: assistantId,
      role: "assistant",
      content: "",
    };

    setMessages((previous) => [...previous, userMessage, assistantMessage]);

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
          paperId,
          paperTitle,
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);

        throw new Error(data?.error || "Unable to generate an answer.");
      }

      if (!response.body) {
        throw new Error("Streaming is not supported by this response.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      let buffer = "";
      let completed = false;
      let receivedSources: Source[] = [];

      // Process one complete server-sent event
      function processEvent(rawEvent: string) {
        const lines = rawEvent.split(/\r?\n/);

        const eventName = lines
          .find((line) => line.startsWith("event:"))
          ?.slice(6)
          .trim();

        const data = lines
          .filter((line) => line.startsWith("data:"))
          .map((line) => line.slice(5).trim())
          .join("\n");

        if (!eventName || !data) return;

        const payload = JSON.parse(data);

        if (eventName === "sources") {
          receivedSources = payload as Source[];
        }

        if (eventName === "delta") {
          const text = payload as string;

          setMessages((previous) =>
            previous.map((item) =>
              item.id === assistantId
                ? { ...item, content: item.content + text }
                : item,
            ),
          );
        }

        if (eventName === "error") {
          throw new Error(
            payload.message || "An error occurred while generating the answer.",
          );
        }

        if (eventName === "done") {
          completed = true;

          setMessages((previous) =>
            previous.map((item) =>
              item.id === assistantId
                ? { ...item, sources: receivedSources }
                : item,
            ),
          );
        }
      }

      // Read the stream. Network chunks may split an event,
      // so keep incomplete data in the buffer.
      function processBuffer() {
        const events = buffer.split(/\r?\n\r?\n/);
        buffer = events.pop() ?? "";

        for (const event of events) {
          if (event.trim()) {
            processEvent(event);
          }
        }
      }

      while (true) {
        const { done, value } = await reader.read();

        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        processBuffer();
      }

      // Flush the decoder and process any remaining event
      buffer += decoder.decode();

      if (buffer.trim()) {
        processEvent(buffer);
      }

      if (!completed) {
        throw new Error("The response ended unexpectedly.");
      }

      // Check that some answer was received
      setMessages((previous) => {
        const assistant = previous.find((item) => item.id === assistantId);

        if (!assistant?.content.trim()) {
          setChatError("The AI returned an empty response.");
        }

        return previous;
      });
    } catch (error) {
      console.error("Chat streaming error:", error);

      setMessages((previous) =>
        previous.filter(
          (item) => item.id !== assistantId || item.content.trim().length > 0,
        ),
      );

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
                    disabled={sending || loadedPaperId !== paperId}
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
              className={`min-w-0 max-w-[85%] rounded-xl px-4 py-3 text-sm ${
                message.role === "user"
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted/70 text-foreground"
              }`}
            >
              {message.role === "assistant" ? (
                <>
                  <div className="research-markdown">
                    <ReactMarkdown
                      remarkPlugins={[remarkGfm, remarkMath]}
                      rehypePlugins={[rehypeKatex]}
                    >
                      {message.content}
                    </ReactMarkdown>

                    {sending &&
                      message.id === messages[messages.length - 1]?.id && (
                        <span className="ml-1 inline-block h-4 w-1 animate-pulse rounded-full bg-primary align-middle" />
                      )}
                  </div>

                  {/* Retrieved paper sources */}
                  {message.sources && message.sources.length > 0 && (
                    <div className="mt-3 border-t border-border pt-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-medium text-muted-foreground">
                          Sources:
                        </span>

                        {Array.from(
                          new Set(
                            message.sources.map((source) => source.pageNumber),
                          ),
                        )
                          .sort((a, b) => a - b)
                          .map((pageNumber) => (
                            <button
                              key={pageNumber}
                              type="button"
                              onClick={() => {
                                console.log(
                                  "Source button clicked:",
                                  pageNumber,
                                );
                                console.log(
                                  "Navigation function:",
                                  onNavigateToPage,
                                );
                                const source = message.sources?.find(
                                  (item) => item.pageNumber === pageNumber,
                                );

                                if (source) {
                                  onNavigateToPage?.(
                                    pageNumber,
                                    source.content,
                                  );
                                }
                              }}
                              disabled={false}
                              className="rounded-md border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary transition-colors hover:border-primary/40 hover:bg-primary/20"
                            >
                              Page {pageNumber}
                            </button>
                          ))}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <p className="whitespace-pre-wrap break-words leading-6">
                  {message.content}
                </p>
              )}
            </div>
          </div>
        ))}

        {sending && messages[messages.length - 1]?.role !== "assistant" && (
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
            disabled={loading || sending || loadedPaperId !== paperId}
            rows={2}
            className="w-full resize-none bg-transparent px-2 py-1 text-sm text-foreground outline-none placeholder:text-muted-foreground disabled:opacity-50"
          />

          <div className="flex items-center justify-between px-1 pt-2">
            <span className="text-xs text-muted-foreground">
              Shift + Enter for new line
            </span>

            <button
              type="submit"
              disabled={
                !input.trim() || sending || loading || loadedPaperId !== paperId
              }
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
