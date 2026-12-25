import { FeatureGate } from "@/components/layout/feature-gate";

export default function MessagesLayout({ children }: { children: React.ReactNode }) {
  return <FeatureGate feature="messages">{children}</FeatureGate>;
}
