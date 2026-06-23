import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Plus, Banknote } from "lucide-react";
import { AppShell, PageSection } from "@/components/app-shell";
import { StatCard } from "@/components/stat-card";
import { useAuth } from "@/lib/auth";
import { loans, employees, getEmployee, formatRWF } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";

export const Route = createFileRoute("/loans")({
  head: () => ({ meta: [{ title: "Loans — MineOps" }] }),
  component: Page,
});

function Page() {
  const { user } = useAuth();
  const scopedEmployees = user?.role === "director" ? employees : employees.filter((e) => e.mineId === user?.mineId);
  const scoped = useMemo(() => loans.filter((l) => scopedEmployees.some((e) => e.id === l.employeeId)), [scopedEmployees]);

  const totalIssued = scoped.reduce((s, l) => s + l.amount, 0);
  const outstanding = scoped.reduce((s, l) => s + l.balance, 0);
  const active = scoped.filter((l) => l.status === "active").length;

  return (
    <AppShell title="Loans" subtitle="Employee advances and repayments">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Total issued" value={formatRWF(totalIssued)} icon={Banknote} tone="amber" />
          <StatCard label="Outstanding" value={formatRWF(outstanding)} icon={Banknote} tone="warning" />
          <StatCard label="Active loans" value={String(active)} icon={Banknote} />
        </div>

        <div className="flex justify-end"><IssueLoanDialog /></div>

        <PageSection>
          <div className="rounded-xl border bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium">Employee</th>
                    <th className="text-left px-4 py-3 font-medium">Reason</th>
                    <th className="text-left px-4 py-3 font-medium">Date</th>
                    <th className="text-right px-4 py-3 font-medium">Amount</th>
                    <th className="text-right px-4 py-3 font-medium">Balance</th>
                    <th className="text-left px-4 py-3 font-medium w-40">Progress</th>
                    <th className="text-left px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {scoped.map((l) => {
                    const emp = getEmployee(l.employeeId);
                    const pct = ((l.amount - l.balance) / l.amount) * 100;
                    return (
                      <tr key={l.id} className="border-t hover:bg-muted/30">
                        <td className="px-4 py-3 font-medium">{emp?.fullName}</td>
                        <td className="px-4 py-3 text-muted-foreground">{l.reason}</td>
                        <td className="px-4 py-3 text-muted-foreground">{l.date}</td>
                        <td className="px-4 py-3 text-right font-mono">{formatRWF(l.amount)}</td>
                        <td className="px-4 py-3 text-right font-mono">{formatRWF(l.balance)}</td>
                        <td className="px-4 py-3"><Progress value={pct} className="h-2" /></td>
                        <td className="px-4 py-3"><Badge variant={l.status === "repaid" ? "secondary" : "default"} className="capitalize">{l.status}</Badge></td>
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

function IssueLoanDialog() {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button className="gap-2 gradient-amber text-primary"><Plus className="h-4 w-4" />Issue loan</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Issue a new loan</DialogTitle></DialogHeader>
        <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); toast.success("Loan issued (demo)"); setOpen(false); }}>
          <div className="grid gap-2"><Label>Employee</Label><Input required placeholder="Type employee name" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2"><Label>Amount (RWF)</Label><Input required type="number" /></div>
            <div className="grid gap-2"><Label>Date</Label><Input required type="date" defaultValue="2026-06-21" /></div>
          </div>
          <div className="grid gap-2"><Label>Reason</Label><Input required placeholder="Medical, school fees…" /></div>
          <DialogFooter><Button type="submit" className="gradient-amber text-primary">Issue loan</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
