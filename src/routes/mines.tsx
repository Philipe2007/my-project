import { createFileRoute, Navigate } from "@tanstack/react-router";
import { Building2, MapPin, Users, Mountain, Wallet } from "lucide-react";
import { AppShell, PageSection } from "@/components/app-shell";
import { useAuth } from "@/lib/auth";
import { mines, employees, production, payroll, getUser, formatRWF } from "@/lib/mock-data";

export const Route = createFileRoute("/mines")({
  head: () => ({ meta: [{ title: "Mines — MineOps" }] }),
  component: Page,
});

function Page() {
  const { user } = useAuth();
  if (user && user.role !== "director") return <Navigate to="/dashboard" />;

  return (
    <AppShell title="Mine Sites" subtitle={`${mines.length} active sites across the company`}>
      <PageSection>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {mines.map((m) => {
            const emps = employees.filter((e) => e.mineId === m.id);
            const prod = production.filter((p) => p.mineId === m.id).reduce((s, p) => s + p.quantity, 0);
            const pay = payroll.filter((p) => emps.some((e) => e.id === p.employeeId)).reduce((s, p) => s + p.netSalary, 0);
            const manager = getUser(m.managerId);
            const accountant = getUser(m.accountantId);
            return (
              <div key={m.id} className="rounded-xl border bg-card overflow-hidden hover:border-accent transition">
                <div className="gradient-hero text-white p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg gradient-amber">
                      <Building2 className="h-5 w-5 text-primary" />
                    </div>
                    <span className="text-xs uppercase tracking-widest text-white/60">Est. {m.established.slice(0, 4)}</span>
                  </div>
                  <h3 className="font-display text-xl font-semibold mt-4">{m.name}</h3>
                  <div className="text-sm text-white/70 flex items-center gap-1 mt-1"><MapPin className="h-3.5 w-3.5" />{m.location}</div>
                </div>
                <div className="p-5 space-y-4">
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div>
                      <Users className="h-4 w-4 text-accent mx-auto" />
                      <div className="font-display font-semibold mt-1">{emps.length}</div>
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Staff</div>
                    </div>
                    <div>
                      <Mountain className="h-4 w-4 text-accent mx-auto" />
                      <div className="font-display font-semibold mt-1">{prod}</div>
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">kg / 30d</div>
                    </div>
                    <div>
                      <Wallet className="h-4 w-4 text-accent mx-auto" />
                      <div className="font-display font-semibold mt-1 text-xs">{formatRWF(pay).replace("RWF", "")}</div>
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Payroll</div>
                    </div>
                  </div>
                  <div className="border-t pt-4 space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-muted-foreground">Mine Manager</span><span className="font-medium">{manager?.name}</span></div>
                    <div className="flex justify-between"><span className="text-muted-foreground">Accountant</span><span className="font-medium">{accountant?.name}</span></div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </PageSection>
    </AppShell>
  );
}
