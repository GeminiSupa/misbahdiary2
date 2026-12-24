"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { getBrowserClient } from "@/lib/supabase/client";
import { MessageSquare } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusPill } from "@/components/ui/status-pill";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { markMessageAsRead } from "@/app/[locale]/(app)/messages/actions";
import type { Database } from "@/lib/supabase/database.types";
import { formatDateTime } from "@/lib/time";
import { useT } from "#i18n";

type MessageRow = Database["public"]["Tables"]["messages"]["Row"];

type Message = {
  id: string;
  sender_id: string;
  recipient_id: string | null;
  content: string;
  is_read: boolean;
  created_at: string;
  sender?: {
    id: string;
    full_name: string | null;
    role: string | null;
  };
  recipient?: {
    id: string;
    full_name: string | null;
    role: string | null;
  } | null;
};

type MessagesListProps = {
  messages: Message[];
  currentUserId: string;
  firmId: string;
};

export function MessagesList({ messages: initialMessages, currentUserId, firmId }: MessagesListProps) {
  const t = useT();
  const [messages, setMessages] = useState(initialMessages);
  const [activeTab, setActiveTab] = useState("all");
  const [markedReadIds, setMarkedReadIds] = useState<Set<string>>(new Set());
  const supabase = getBrowserClient();
  const router = useRouter();
  const [, startTransition] = useTransition();

  useEffect(() => {
    // Subscribe to new messages - filter by firm_id and user relevance
    const channel = supabase
      .channel(`messages-${firmId}-${currentUserId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `firm_id=eq.${firmId}`,
        },
        async (payload) => {
          const newMessage = payload.new as MessageRow;
          
          // Only add message if it's relevant to current user
          const isRelevant = 
            newMessage.sender_id === currentUserId ||
            newMessage.recipient_id === currentUserId ||
            newMessage.recipient_id === null; // Group message

          if (isRelevant) {
            // Fetch the new message with relations
            const { data: messageWithRelations } = await supabase
              .from("messages")
              .select(`
                id,
                sender_id,
                recipient_id,
                content,
                is_read,
                created_at,
                sender:profiles!messages_sender_id_fkey(id, full_name, role),
                recipient:profiles!messages_recipient_id_fkey(id, full_name, role)
              `)
              .eq("id", newMessage.id)
              .single();

            if (messageWithRelations) {
              setMessages((prev) => {
                // Avoid duplicates
                if (prev.some(m => m.id === messageWithRelations.id)) {
                  return prev;
                }
                return [messageWithRelations, ...prev].sort(
                  (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
                );
              });
            }
          }
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "messages",
          filter: `firm_id=eq.${firmId}`,
        },
        async (payload) => {
          const updatedMessage = payload.new as MessageRow;
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === updatedMessage.id
                ? { ...msg, is_read: updatedMessage.is_read, read_at: updatedMessage.read_at }
                : msg
            )
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, firmId, currentUserId]);

  const isMyMessage = (message: Message) => message.sender_id === currentUserId;
  const isGroupMessage = (message: Message) => message.recipient_id === null;
  const isReceivedMessage = (message: Message) => 
    !isMyMessage(message) && !isGroupMessage(message);

  // Filter messages based on active tab
  const filteredMessages = messages.filter((message) => {
    if (activeTab === "all") return true;
    if (activeTab === "sent") return isMyMessage(message) && !isGroupMessage(message);
    if (activeTab === "received") return isReceivedMessage(message);
    if (activeTab === "group") return isGroupMessage(message);
    return true;
  });


  // Mark received messages as read when viewing them
  useEffect(() => {
    const unreadReceivedMessages = messages.filter((message) =>
      message.sender_id !== currentUserId &&
      message.recipient_id !== null &&
      !message.is_read &&
      !markedReadIds.has(message.id)
    );

    if (unreadReceivedMessages.length > 0) {
      // Mark messages as read with a small delay to avoid too many requests
      const timeoutIds: NodeJS.Timeout[] = [];
      
      unreadReceivedMessages.forEach((message) => {
        const timeoutId = setTimeout(() => {
          setMarkedReadIds((prev) => new Set(prev).add(message.id));
          startTransition(async () => {
            const result = await markMessageAsRead(message.id);
            if (result.success) {
              // Update local state
              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === message.id
                    ? { ...msg, is_read: true, read_at: new Date().toISOString() }
                    : msg
                )
              );
              router.refresh();
            }
          });
        }, 500); // Small delay to batch requests
        timeoutIds.push(timeoutId);
      });

      return () => {
        timeoutIds.forEach((id) => clearTimeout(id));
      };
    }
  }, [currentUserId, messages, markedReadIds, router, startTransition]);

  const tabs = [
    { value: "all", label: "All" },
    { value: "received", label: "Received" },
    { value: "sent", label: "Sent" },
    { value: "group", label: "Group" },
  ];

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab}>
      <TabsList className="grid w-full grid-cols-4">
        {tabs.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value} className="px-1">
            {t(tab.label)}
          </TabsTrigger>
        ))}
      </TabsList>

      <TabsContent value={activeTab} className="mt-3">
        {filteredMessages.length === 0 ? (<EmptyState
            icon={<MessageSquare />}
            title={t("No messages here")}
            description={t("Messages between you, your team and your clients appear here.")}
          />) : (<ul className="space-y-3">
            {filteredMessages.map((message) => {
              const mine = isMyMessage(message);
              const group = isGroupMessage(message);
              const unread = isReceivedMessage(message) && !message.is_read;
              return (
                <li
                  key={message.id}
                  className={cn(
                    "w-fit min-w-[60%] max-w-[90%] rounded-xl border px-4 py-3 sm:max-w-[80%]",
                    mine ? "ms-auto border-transparent bg-secondary" : "border-border bg-card",
                    unread && "border-brand",
                  )}
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold">
                      {mine ? group ? t("You to everyone") : t("You to {0}", [message.recipient?.full_name || t("Unknown")]) : group ? t("{0} to everyone", [message.sender?.full_name || t("Unknown")]) : message.sender?.full_name || t("Unknown")}
                    </p>
                    {unread ? <StatusPill tone="brand">{t("New")}</StatusPill> : null}
                  </div>
                  <p className="mt-1 whitespace-pre-wrap break-words">{message.content}</p>
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {t.date(formatDateTime(message.created_at))}
                    {mine && !group ? (message.is_read ? t(" · Read") : t(" · Sent")) : ""}
                  </p>
                </li>
              );
            })}
          </ul>)}
      </TabsContent>
    </Tabs>
  );
}
