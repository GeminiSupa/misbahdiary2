import { Metadata } from "next";
import { Sparkles } from "lucide-react";
import { AppPageHero, AppPageSection, AppPageShell } from "@/components/layout/app-page-shell";
import { AiAssistantChat } from "@/components/ai/ai-assistant-chat";

export const metadata: Metadata = {
  title: "AI Assistant • Lawyer Diary",
};

export default function AiAssistantPage() {
  return (
    <AppPageShell>
      <AppPageHero
        icon={<Sparkles className="h-5 w-5" />}
        title="AI Assistant"
        description="Full-screen chat with practice metrics, document search, and legal guidance."
      />
      <AppPageSection>
        <AiAssistantChat />
      </AppPageSection>
    </AppPageShell>
  );
}
