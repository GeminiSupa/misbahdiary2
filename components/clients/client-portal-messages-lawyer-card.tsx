"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import { formatDateTime } from "@/lib/time";
import { useT } from "#i18n";

type LawyerOption = { id: string; full_name: string | null; role: string | null };

type MessageRow = {
  id: string;
  lawyer_profile_id: string;
  sender_auth_user_id: string;
  content: string;
  created_at: string;
};

type ClientPortalMessagesLawyerCardProps = {
  clientId: string;
  lawyers: LawyerOption[];
  currentUserId: string;
  clientAuthUserId: string | null;
};

export function ClientPortalMessagesLawyerCard({
  clientId,
  lawyers,
  currentUserId,
  clientAuthUserId,
}: ClientPortalMessagesLawyerCardProps) {
  const t = useT();
  const [threadLawyerId, setThreadLawyerId] = useState<string>(lawyers[0]?.id ?? "");
  const [messages, setMessages] = useState<MessageRow[]>([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!threadLawyerId && lawyers[0]?.id) {
      setThreadLawyerId(lawyers[0].id);
    }
  }, [lawyers, threadLawyerId]);

  const loadMessages = useCallback(async () => {
    if (!threadLawyerId) {
      setMessages([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/lawyer/clients/${clientId}/portal-messages?lawyerProfileId=${encodeURIComponent(threadLawyerId)}`,
        { cache: "no-store" },
      );
      const json = (await res.json().catch(() => ({}))) as { data?: MessageRow[]; message?: string };
      if (!res.ok) throw new Error(json.message || "Could not load messages.");
      setMessages(json.data ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [clientId, threadLawyerId]);

  useEffect(() => {
    void loadMessages();
  }, [loadMessages]);

  const sendReply = async () => {
    const text = content.trim();
    if (!threadLawyerId || !text || sending) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch(`/api/lawyer/clients/${clientId}/portal-messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lawyerProfileId: threadLawyerId, content: text }),
      });
      const json = (await res.json().catch(() => ({}))) as { message?: string };
      if (!res.ok) throw new Error(json.message || "Could not send.");
      setContent("");
      await loadMessages();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not send.");
    } finally {
      setSending(false);
    }
  };

  if (lawyers.length === 0) {
    return (
      <div className="sap-card">
        <div className="sap-card-body">
          <p className="text-sm text-muted-foreground">
            {t("Add team members to your firm to exchange portal messages with this client.")}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="sap-card">
      <div className="sap-card-body space-y-4">
        <h2 className="font-semibold">{t("Portal messages")}</h2>

        {error ? <p className="text-sm text-destructive">{t.msg(error)}</p> : null}

        <div className="space-y-2">
          <label className="text-sm font-medium">{t("Conversation with")}</label>
          <Select value={threadLawyerId} onValueChange={setThreadLawyerId}>
            <SelectTrigger className="w-full max-w-md">
              <SelectValue placeholder={t("Select thread")} />
            </SelectTrigger>
            <SelectContent>
              {lawyers.map((l) => (
                <SelectItem key={l.id} value={l.id}>
                  {l.full_name?.trim() || l.id.slice(0, 8)}
                  {l.role ? ` (${t(l.role.replace(/_/g, " "))})` : ""}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="max-h-80 space-y-2 overflow-y-auto rounded-lg bg-muted p-3">
          {loading ? (<p className="text-sm text-muted-foreground flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              {t("Loading…")}
            </p>) : messages.length === 0 ? (<p className="text-sm text-muted-foreground">{t("No messages in this thread yet.")}</p>) : (messages.map((m) => {
              const mine = m.sender_auth_user_id === currentUserId;
              const fromClient =
                Boolean(clientAuthUserId) && m.sender_auth_user_id === clientAuthUserId;
              const label = mine ? "You" : fromClient ? "Client" : "Team";
              return (
                <div
                  key={m.id}
                  className={`rounded-lg px-3 py-2 text-sm ${
                    mine
                      ? "ms-8 bg-primary text-primary-foreground"
                      : "me-8 bg-card border border-border"
                  }`}
                >
                  <p className="text-xs opacity-80 mb-1">
                    {t(label)} · {t.date(formatDateTime(m.created_at))}
                  </p>
                  <p className="whitespace-pre-wrap">{m.content}</p>
                </div>
              );
            }))}
        </div>

        <Textarea
          placeholder={t("Reply to the client…")}
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
          disabled={sending || !threadLawyerId}
          className="resize-none"
        />
        <Button
          type="button"
          className="w-full sm:w-auto"
          onClick={() => void sendReply()}
          disabled={sending || !content.trim() || !threadLawyerId}
        >
          {sending ? (<>
              <Loader2 className="h-4 w-4 animate-spin" />
              {t("Sending")}
            </>) : (t("Send reply"))}
        </Button>
      </div>
    </div>
  );
}
