import { FeatureGate } from "@/components/layout/feature-gate";

export default function AccountsLayout({ children }: { children: React.ReactNode }) {
  return <FeatureGate feature="accounts">{children}</FeatureGate>;
}
