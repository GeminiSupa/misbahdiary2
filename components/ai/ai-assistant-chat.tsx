"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Sparkles, User, Loader2, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { getAiCapabilitiesStatus } from "@/lib/server/ai-status";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  sources?: Array<{ fileName?: string; excerpt?: string }>;
};

type AiAssistantChatProps = {
  matterId?: string | null;
  className?: string;
};

export function AiAssistantChat({ matterId, className }: AiAssistantChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "I can help summarize practice metrics and search indexed documents. Verify every answer before relying on it.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [aiReady, setAiReady] = useState<boolean | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  useEffect(() => {
    getAiCapabilitiesStatus().then((s) =>
      setAiReady(s.gemini || s.openai || s.groq),
    );
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isLoading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    if (aiReady === false) {
      toast({
        title: "AI not configured",
        description: "Set GEMINI_API_KEY, OPENAI_API_KEY, or GROQ_API_KEY.",
        variant: "destructive",
      });
      return;
    }

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
    };
    const updated = [...messages, userMessage];
    setMessages(updated);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updated.filter((m) => m.id !== "welcome"),
          matterId,
          useRag: true,
          useDashboardContext: true,
        }),
      });

      const data = (await res.json()) as {
        text?: string;
        message?: string;
        sources?: Array<{ fileName?: string; excerpt?: string }>;
      };

      if (!res.ok) throw new Error(data.message || "Request failed");

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.text || "I couldn't process that.",
          sources: data.sources,
        },
      ]);
    } catch (error) {
      toast({
        title: "AI request failed",
        description: error instanceof Error ? error.message : "Something went wrong.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className={cn("flex h-[min(720px,calc(100vh-12rem))] flex-col overflow-hidden", className)}>
      <div className="flex items-center justify-between border-b bg-muted/40 p-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <h2 className="font-semibold">AI Assistant</h2>
        </div>
        <Badge variant={aiReady ? "secondary" : "destructive"}>
          {aiReady === null ? "Checking…" : aiReady ? "Ready" : "Not configured"}
        </Badge>
      </div>

      <div className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
        AI responses may be inaccurate and are not legal advice. Prompts and relevant document excerpts may be processed by the configured external AI provider. Do not submit information you are not authorised to share, and review all output before use.
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4 pb-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                "flex max-w-[90%] flex-col gap-2 rounded-2xl px-4 py-3 text-sm",
                msg.role === "user"
                  ? "ml-auto bg-primary text-primary-foreground"
                  : "bg-muted",
              )}
            >
              <div className="flex items-center gap-1.5 opacity-70">
                {msg.role === "user" ? <User className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
                <span className="text-[10px] font-semibold uppercase">
                  {msg.role === "user" ? "You" : "Assistant"}
                </span>
              </div>
              <div className="whitespace-pre-wrap">{msg.content}</div>
              {msg.sources && msg.sources.length > 0 ? (
                <div className="mt-2 space-y-1 border-t border-border/50 pt-2">
                  <p className="text-[10px] font-semibold uppercase opacity-70">Sources</p>
                  {msg.sources.map((s, i) => (
                    <div key={i} className="flex items-start gap-1.5 text-xs opacity-90">
                      <FileText className="mt-0.5 h-3 w-3 shrink-0" />
                      <span>
                        {s.fileName}: {s.excerpt}
                      </span>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
          {isLoading ? (
            <div className="flex items-center gap-2 rounded-2xl bg-muted px-4 py-3 text-sm">
              <Loader2 className="h-4 w-4 animate-spin" />
              Thinking…
            </div>
          ) : null}
          <div ref={bottomRef} />
        </div>
      </ScrollArea>

      <form onSubmit={handleSend} className="flex items-center gap-2 border-t p-4">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about your practice, documents, or legal strategy…"
          disabled={isLoading || aiReady === false}
          className="flex-1"
        />
        <Button type="submit" size="icon" disabled={isLoading || !input.trim() || aiReady === false}>
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </form>
    </Card>
  );
}
