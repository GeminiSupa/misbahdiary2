"use client";

import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "@/components/ui/toast";
import { useT } from "#i18n";
import { useToast } from "@/hooks/use-toast";

export function Toaster() {
  const { toasts } = useToast();
  const t = useT();

  return (
    <ToastProvider label={t("Notification")} swipeDirection={t.locale === "ur" ? "left" : "right"}>
      {toasts.map(function ({ id, title, description, action, ...props }) {
        return (
          <Toast key={id} {...props}>
            <div className="grid gap-1">
              {title && <ToastTitle>{t.msg(title)}</ToastTitle>}
              {description && (
                <ToastDescription>{t.msg(description)}</ToastDescription>
              )}
            </div>
            {action}
            <ToastClose />
          </Toast>
        );
      })}
      <ToastViewport label={`${t("Notifications")} ({hotkey})`} />
    </ToastProvider>
  );
}
