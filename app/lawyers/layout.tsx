import { LandingFooter } from "@/components/landing/landing-footer";
import { LandingHeader } from "@/components/landing/landing-header";
import "@/components/landing/landing.css";

export default function LawyersLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <LandingHeader />
      {children}
      <LandingFooter whatsapp={false} />
    </div>
  );
}
