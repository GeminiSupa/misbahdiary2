"use client";

import { useEffect, useState } from "react";
import { NotificationBell, type NotificationRecord } from "@/components/notifications/notification-bell";

const save = async (ids: string[]) => {
  const response = await fetch("/api/client/notifications", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ids }) });
  return { success: response.ok };
};

export function ClientBell() {
  const [items, setItems] = useState<NotificationRecord[]>([]);
  useEffect(() => {
    let live = true;
    fetch("/api/client/notifications", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : { data: [] }))
      .then(({ data }: { data: NotificationRecord[] }) => live && setItems(data))
      // The bell stays empty; the page itself says when the server cannot be reached.
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, []);
  return <NotificationBell notifications={items} onRead={save} />;
}
