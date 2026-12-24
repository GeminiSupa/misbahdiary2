"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Sparkles, User, Loader2, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { getAiCapabilitiesStatus } from "@/lib/server/ai-status";
import { useT } from "#i18n";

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
  const t = useT();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Ask about your matters, billing or documents. Check every answer before you rely on it.",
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
    // Scroll the message list only. scrollIntoView would also move the whole page.
    const list = bottomRef.current?.closest("[data-radix-scroll-area-viewport]");
    if (messages.length > 1) list?.scrollTo({ top: list.scrollHeight, behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    if (aiReady === false) {
      toast({
        title: "AI not configured",
        description: "Ask your administrator to turn on the AI assistant.",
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
    <Card className={cn("flex h-[min(720px,calc(100dvh-14rem))] flex-col overflow-hidden", className)}>
      {aiReady === false ? (<p className="border-b border-border px-4 py-3 text-sm font-medium">
          {t("The assistant is not set up yet. Ask your administrator to add an AI service key.")}
        </p>) : null}

      <div className="border-b border-border bg-warning-soft px-4 py-3 text-sm text-warning">
        {t("AI answers can be wrong and are not legal advice. What you type may be sent to an outside AI service, so leave out anything you are not allowed to share.")}
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4 pb-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                "flex max-w-[90%] flex-col gap-2 rounded-2xl px-4 py-3 text-sm",
                msg.role === "user"
                  ? "ms-auto bg-primary text-primary-foreground"
                  : "bg-muted",
              )}
            >
              <div className="flex items-center gap-1.5 opacity-70">
                {msg.role === "user" ? <User className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
                <span className="text-xs font-semibold">
                  {msg.role === "user" ? t("You") : t("Assistant")}
                </span>
              </div>
              <div className="whitespace-pre-wrap">{msg.id === "welcome" ? t(msg.content) : msg.content}</div>
              {msg.sources && msg.sources.length > 0 ? (<div className="mt-2 space-y-1 border-t border-border/50 pt-2">
                  <p className="text-xs font-semibold opacity-70">{t("Sources")}</p>
                  {msg.sources.map((s, i) => (
                    <div key={i} className="flex items-start gap-1.5 text-xs opacity-90">
                      <FileText className="mt-0.5 h-3 w-3 shrink-0" />
                      <span>
                        {s.fileName}: {s.excerpt}
                      </span>
                    </div>
                  ))}
                </div>) : null}
            </div>
          ))}
          {isLoading ? (<div className="flex items-center gap-2 rounded-2xl bg-muted px-4 py-3 text-sm">
              <Loader2 className="h-4 w-4 animate-spin" />
              {t("Thinking…")}
            </div>) : null}
          <div ref={bottomRef} />
        </div>
      </ScrollArea>

      <form onSubmit={handleSend} className="flex items-center gap-2 border-t p-4">
        <Input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={t("Ask a question")}
          aria-label={t("Ask the assistant")}
          disabled={isLoading || aiReady === false}
          className="flex-1"
        />
        <Button type="submit" size="icon" aria-label={t("Send")} disabled={isLoading || !input.trim() || aiReady === false}>
          {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        </Button>
      </form>
    </Card>
  );
}
