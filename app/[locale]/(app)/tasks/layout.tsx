import { FeatureGate } from "@/components/layout/feature-gate";

export default function TasksLayout({ children }: { children: React.ReactNode }) {
  return <FeatureGate feature="tasks">{children}</FeatureGate>;
}
