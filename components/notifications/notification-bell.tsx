"use client";

import { useState, useTransition } from "react";
import Link from "@/components/i18n/link";
import { useRouter } from "next/navigation";
import { formatDistanceToNow } from "date-fns";
import { Bell, Check, CheckCheck, Loader2 } from "lucide-react";
import { markAllNotificationsRead, markNotificationRead } from "@/app/[locale]/(app)/notifications/actions";
import { Button } from "@/components/ui/button";
import { DeviceAlertsHint } from "@/components/notifications/device-alerts";
import { EmptyState } from "@/components/ui/empty-state";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useT } from "#i18n";

export type NotificationRecord = {
  id: string;
  title: string;
  message?: string | null;
  link?: string | null;
  createdAt: string;
  readAt?: string | null;
};

/** The client portal passes `onRead`, because its pages save through their own address. */
export function NotificationBell({ notifications, onRead }: { notifications: NotificationRecord[]; onRead?: (ids: string[]) => Promise<{ success?: boolean }> }) {
  const t = useT();
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  // Hidden straight away, put back if the server refuses.
  const [readIds, setReadIds] = useState<Set<string>>(new Set());

  const unread = notifications.filter((item) => !item.readAt && !readIds.has(item.id));

  const markRead = (ids: string[], save: () => Promise<{ success?: boolean } | void>) => {
    setReadIds((prev) => new Set([...prev, ...ids]));
    startTransition(async () => {
      const result = await (onRead ? onRead(ids) : save()).catch(() => ({ success: false }));
      if (result?.success === false) {
        setReadIds((prev) => new Set([...prev].filter((id) => !ids.includes(id))));
        toast({ title: "Could not mark as read", description: "Please try again.", variant: "destructive" });
        return;
      }
      if (!onRead) router.refresh();
    });
  };

  const markOne = (id: string) => markRead([id], () => markNotificationRead(id));

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative"
          aria-label={unread.length > 0 ? t("Notifications ({0} unread)", [unread.length]) : t("Notifications")}
        >
          <Bell className="h-5 w-5" />
          {unread.length > 0 ? (<span
              className="absolute end-0 top-0 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-[11px] font-bold text-destructive-foreground"
              aria-hidden
            >
              {unread.length > 99 ? "99+" : unread.length}
            </span>) : null}
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-full sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{t("Notifications")}</SheetTitle>
        </SheetHeader>

        <DeviceAlertsHint />

        {unread.length === 0 ? (<div className="mt-4">
            <EmptyState
              icon={<Bell />}
              title={t("You're all caught up")}
              description={t("Hearing reminders, invoices and case updates appear here.")}
            />
          </div>) : (<>
            <Button
              variant="outline"
              size="sm"
              className="mt-3 w-full"
              disabled={isPending}
              onClick={() =>
                markRead(
                  unread.map((item) => item.id),
                  markAllNotificationsRead,
                )
              }
            >
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCheck className="h-4 w-4" />}
              {t("Mark all read")}
            </Button>
            <ul className="mt-2 divide-y divide-border">
              {unread.map((item) => {
                const body = (
                  <>
                    <span className="block font-medium">{t.msg(item.title)}</span>
                    {item.message ? (<span
                        className={cn(
                          "mt-0.5 block text-sm text-muted-foreground",
                          // Without a page to open, this is the only place to read it all.
                          item.link ? "line-clamp-2" : "whitespace-pre-line break-words",
                        )}
                      >
                        {t.msg(item.message)}
                      </span>) : null}
                    <span className="mt-1 block text-xs text-muted-foreground">
                      {t.date(formatDistanceToNow(new Date(item.createdAt), { addSuffix: true }))}
                    </span>
                  </>
                );
                return (
                  <li key={item.id} className="flex items-start gap-1">
                    {item.link ? (<Link
                        href={item.link}
                        className="min-w-0 flex-1 rounded-lg py-3 hover:text-primary"
                        onClick={() => {
                          setOpen(false);
                          markOne(item.id);
                        }}
                      >
                        {body}
                      </Link>) : (<div className="min-w-0 flex-1 py-3">{body}</div>)}
                    <Button
                      variant="ghost"
                      size="icon"
                      className="mt-1.5 shrink-0"
                      aria-label={t("Mark \"{0}\" as read", [t.msg(item.title)])}
                      onClick={() => markOne(item.id)}
                    >
                      <Check className="h-5 w-5" />
                    </Button>
                  </li>
                );
              })}
            </ul>
          </>)}
      </SheetContent>
    </Sheet>
  );
}
