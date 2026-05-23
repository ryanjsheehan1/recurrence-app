import { Dashboard } from "@/components/recurrence/Dashboard";
import { LATTICE_ANALYSIS } from "@/data/analysis";

export const metadata = {
  title: "Recurrence — Lattice Demo",
  description: "Live demo: three recurring failure patterns across 18 synthetic postmortems from Lattice, a fictional grocery delivery company.",
};

export default function DemoPage() {
  return <Dashboard data={LATTICE_ANALYSIS} isDemo />;
}
