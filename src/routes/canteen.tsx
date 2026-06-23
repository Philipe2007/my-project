import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { UtensilsCrossed, Receipt } from "lucide-react";
import { AppShell, PageSection } from "@/components/app-shell";
import { StatCard } from "@/components/stat-card";
import { useAuth } from "@/lib/auth";
import { canteenItems, canteenTransactions, employees, getEmployee, formatRWF } from "@/lib/mock-data";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export const Route = createFileRoute("/canteen")({
  head: () => ({ meta: [{ title: "Canteen — MineOps" }] }),
  component: Page,
});

function Page() {
  const { user } = useAuth();
  const scopedEmployees = user?.role === "director" ? employees : employees.filter((e) => e.mineId === user?.mineId);
  const recs = useMemo(() => canteenTransactions.filter((c) => scopedEmployees.some((e) => e.id === c.employeeId)).sort((a, b) => b.date.localeCompare(a.date)), [scopedEmployees]);
  const total = recs.reduce((s, c) => s + c.total, 0);
  const today = recs.filter((r) => r.date === "2026-06-21").reduce((s, c) => s + c.total, 0);

  return (
    <AppShell title="Canteen" subtitle="Meals & purchases — auto-deducted from payroll">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Today's sales" value={formatRWF(today)} icon={Receipt} tone="amber" />
          <StatCard label="30-day total" value={formatRWF(total)} icon={Receipt} />
          <StatCard label="Items on menu" value={String(canteenItems.length)} icon={UtensilsCrossed} />
        </div>

        <Tabs defaultValue="transactions">
          <TabsList>
            <TabsTrigger value="transactions">Transactions</TabsTrigger>
            <TabsTrigger value="menu">Menu</TabsTrigger>
          </TabsList>

          <TabsContent value="transactions" className="mt-4">
            <PageSection>
              <div className="rounded-xl border bg-card overflow-hidden">
                <div className="overflow-x-auto max-h-[520px]">
                  <table className="w-full text-sm">
                    <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground sticky top-0">
                      <tr>
                        <th className="text-left px-4 py-3 font-medium">Date</th>
                        <th className="text-left px-4 py-3 font-medium">Employee</th>
                        <th className="text-left px-4 py-3 font-medium">Item</th>
                        <th className="text-right px-4 py-3 font-medium">Qty</th>
                        <th className="text-right px-4 py-3 font-medium">Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recs.slice(0, 100).map((r) => {
                        const item = canteenItems.find((i) => i.id === r.itemId)!;
                        return (
                          <tr key={r.id} className="border-t hover:bg-muted/30">
                            <td className="px-4 py-3 text-muted-foreground font-mono text-xs">{r.date}</td>
                            <td className="px-4 py-3">{getEmployee(r.employeeId)?.fullName}</td>
                            <td className="px-4 py-3">{item.name}</td>
                            <td className="px-4 py-3 text-right">{r.quantity}</td>
                            <td className="px-4 py-3 text-right font-mono">{formatRWF(r.total)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </PageSection>
          </TabsContent>

          <TabsContent value="menu" className="mt-4">
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {canteenItems.map((i) => (
                <div key={i.id} className="rounded-xl border bg-card p-5 flex items-center justify-between">
                  <div>
                    <div className="font-medium">{i.name}</div>
                    <div className="text-xs text-muted-foreground">Canteen item</div>
                  </div>
                  <div className="font-display font-semibold text-accent">{formatRWF(i.price)}</div>
                </div>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}
