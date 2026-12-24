"use client";

import { useState, useRef, useEffect } from "react";
import { Send, Sparkles, User, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { generateGeminiResponse } from "@/app/[locale]/(app)/dashboard/ai-actions";
import { getAiCapabilitiesStatus } from "@/lib/server/ai-status";
import { useT } from "#i18n";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

export function AiAssistantWidget() {
  const t = useT();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Ask me about your matters, clients, billing or today's hearings.",
    },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [geminiReady, setGeminiReady] = useState<boolean | null>(null);
  const { toast } = useToast();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    getAiCapabilitiesStatus().then((status) => setGeminiReady(status.gemini));
  }, []);

  useEffect(() => {
    // Scroll the message list only. scrollIntoView would also move the whole page.
    const list = bottomRef.current?.closest("[data-radix-scroll-area-viewport]");
    if (messages.length > 1) list?.scrollTo({ top: list.scrollHeight, behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    if (geminiReady === false) {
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

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput("");
    setIsLoading(true);

    try {
      const response = await generateGeminiResponse(updatedMessages);

      if (!response.success) {
        throw new Error(response.error);
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response.text || "I couldn't process that.",
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error: unknown) {
      console.error("AI Error:", error);
      toast({
        title: "AI Request Failed",
        description: error instanceof Error ? error.message : "Something went wrong.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="flex h-[26rem] flex-col gap-0 overflow-hidden py-0">
      <div className="flex items-center justify-between border-b bg-muted/40 p-3 sm:p-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <h3 className="text-sm font-semibold sm:text-base">{t("AI Assistant")}</h3>
        </div>
        {geminiReady === null ? (<Badge variant="outline" className="text-xs">
            {t("Checking…")}
          </Badge>) : geminiReady ? (<Badge variant="secondary" className="text-xs">
            {t("Connected")}
          </Badge>) : (<Badge variant="destructive" className="text-xs">
            {t("Not configured")}
          </Badge>)}
      </div>
      <p className="border-b border-border bg-warning-soft px-3 py-2 text-xs text-warning">
        {t("AI can be wrong. External processing may apply; verify answers before use.")}
      </p>

      <ScrollArea className="flex-1 p-3 sm:p-4">
        <div className="space-y-4 pb-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={cn(
                "flex w-max max-w-[85%] flex-col gap-2 rounded-2xl px-3 py-2 text-sm sm:max-w-[75%]",
                msg.role === "user"
                  ? "ms-auto bg-primary text-primary-foreground"
                  : "bg-muted",
              )}
            >
              <div className="mb-1 flex items-center gap-1.5 opacity-70">
                {msg.role === "user" ? <User className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
                <span className="text-[11px] font-semibold uppercase">
                  {msg.role === "user" ? t("You") : t("Assistant")}
                </span>
              </div>
              <div className="whitespace-pre-wrap">{msg.id === "welcome" ? t(msg.content) : msg.content}</div>
            </div>
          ))}
          {isLoading && (<div className="flex w-max max-w-[85%] flex-col gap-2 rounded-2xl bg-muted px-3 py-2 text-sm">
              <div className="flex items-center gap-2">
                <Sparkles className="h-3 w-3 opacity-70" />
                <Loader2 className="h-3 w-3 animate-spin opacity-70" />
              </div>
            </div>)}
          <div ref={bottomRef} />
        </div>
      </ScrollArea>

      <div className="border-t bg-muted/20 p-3">
        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("Ask a question")}
            aria-label={t("Ask the assistant")}
            disabled={isLoading || geminiReady === false}
            className="flex-1 bg-background"
          />
          <Button type="submit" size="icon" aria-label={t("Send")} disabled={isLoading || !input.trim() || geminiReady === false}>
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </form>
      </div>
    </Card>
  );
}
