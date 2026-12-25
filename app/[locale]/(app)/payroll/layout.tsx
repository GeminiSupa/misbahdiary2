import { FeatureGate } from "@/components/layout/feature-gate";

export default function PayrollLayout({ children }: { children: React.ReactNode }) {
  return <FeatureGate feature="payroll">{children}</FeatureGate>;
}
