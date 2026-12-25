import { FeatureGate } from "@/components/layout/feature-gate";

export default function AiLayout({ children }: { children: React.ReactNode }) {
  return <FeatureGate feature="ai">{children}</FeatureGate>;
}
