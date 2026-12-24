import { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { AppPageHero, AppPageShell } from "@/components/layout/app-page-shell";
import { AiAssistantChat } from "@/components/ai/ai-assistant-chat";
import { useT } from "#i18n";
import { pageMetadata } from "@/lib/i18n/metadata";

export const generateMetadata = pageMetadata({
  title: "AI Assistant",
});

export default function AiAssistantPage() {
  const t = useT();
  return (
    <AppPageShell>
      <AppPageHero
        icon={<Sparkles className="h-5 w-5" />}
        title={t("AI Assistant")}
      />
      <AiAssistantChat />
    </AppPageShell>
  );
}
