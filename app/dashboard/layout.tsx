import { AppShell } from "@/components/layout/AppShell";
import { CurrencyProvider } from "@/components/providers/CurrencyProvider";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <CurrencyProvider>
      <AppShell>{children}</AppShell>
    </CurrencyProvider>
  );
}
