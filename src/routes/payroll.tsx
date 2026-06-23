import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Play, Wallet, CheckCircle2, Download } from "lucide-react";
import { AppShell, PageSection } from "@/components/app-shell";
import { StatCard } from "@/components/stat-card";
import { useAuth } from "@/lib/auth";
import { payroll, employees, getEmployee, getMine, formatRWF } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

export const Route = createFileRoute("/payroll")({
  head: () => ({ meta: [{ title: "Payroll — MineOps" }] }),
  component: Page,
});

function Page() {
  const { user } = useAuth();
  const [processed, setProcessed] = useState(false);

  const scopedEmployees = user?.role === "director" ? employees : employees.filter((e) => e.mineId === user?.mineId);
  const recs = useMemo(() => payroll.filter((p) => scopedEmployees.some((e) => e.id === p.employeeId)), [scopedEmployees]);

  const gross = recs.reduce((s, p) => s + p.grossSalary, 0);
  const deductions = recs.reduce((s, p) => s + p.loanDeduction + p.canteenDeduction + p.otherDeduction, 0);
  const net = recs.reduce((s, p) => s + p.netSalary, 0);

  return (
    <AppShell title="Payroll" subtitle="Automated calculation · June 2026" actions={
      <div className="hidden md:flex gap-2 mr-2">
        <Button variant="outline" size="sm" className="gap-2"><Download className="h-3.5 w-3.5" />Export</Button>
        <Button size="sm" className="gap-2 gradient-amber text-primary" onClick={() => { setProcessed(true); toast.success(`Payroll processed for ${recs.length} employees`); }}>
          {processed ? <><CheckCircle2 className="h-3.5 w-3.5" />Processed</> : <><Play className="h-3.5 w-3.5" />Process Payroll</>}
        </Button>
      </div>
    }>
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-4">
          <StatCard label="Employees" value={String(recs.length)} icon={Wallet} />
          <StatCard label="Gross salary" value={formatRWF(gross)} icon={Wallet} tone="amber" />
          <StatCard label="Total deductions" value={formatRWF(deductions)} icon={Wallet} tone="warning" />
          <StatCard label="Net payable" value={formatRWF(net)} icon={Wallet} tone="success" />
        </div>

        <div className="rounded-xl border bg-card p-5 gradient-hero text-white">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-widest text-white/60">Automated Payroll Formula</div>
              <p className="font-display text-lg mt-1">
                Net = (Days worked × Daily wage) − Loan deductions − Canteen − Other
              </p>
            </div>
            <Button onClick={() => { setProcessed(true); toast.success(`Payroll processed for ${recs.length} employees`); }} className="gradient-amber text-primary">
              {processed ? "Re-process" : "Process Payroll"}
            </Button>
          </div>
        </div>

        <PageSection>
          <div className="rounded-xl border bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium">Employee</th>
                    <th className="text-left px-4 py-3 font-medium">Mine</th>
                    <th className="text-right px-4 py-3 font-medium">Days</th>
                    <th className="text-right px-4 py-3 font-medium">Gross</th>
                    <th className="text-right px-4 py-3 font-medium">Loans</th>
                    <th className="text-right px-4 py-3 font-medium">Canteen</th>
                    <th className="text-right px-4 py-3 font-medium">Net</th>
                    <th className="text-left px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recs.map((p) => {
                    const emp = getEmployee(p.employeeId)!;
                    return (
                      <tr key={p.id} className="border-t hover:bg-muted/30">
                        <td className="px-4 py-3 font-medium">{emp.fullName}</td>
                        <td className="px-4 py-3 text-muted-foreground text-xs">{getMine(emp.mineId)?.name}</td>
                        <td className="px-4 py-3 text-right font-mono">{p.daysWorked}</td>
                        <td className="px-4 py-3 text-right font-mono">{formatRWF(p.grossSalary)}</td>
                        <td className="px-4 py-3 text-right font-mono text-destructive">−{formatRWF(p.loanDeduction)}</td>
                        <td className="px-4 py-3 text-right font-mono text-destructive">−{formatRWF(p.canteenDeduction)}</td>
                        <td className="px-4 py-3 text-right font-mono font-semibold text-success">{formatRWF(p.netSalary)}</td>
                        <td className="px-4 py-3">
                          <Badge variant={processed ? "default" : "secondary"} className="capitalize">{processed ? "processed" : p.status}</Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </PageSection>
      </div>
    </AppShell>
  );
}
