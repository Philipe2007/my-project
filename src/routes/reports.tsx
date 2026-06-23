import { createFileRoute } from "@tanstack/react-router";
import { FileBarChart, Users, CalendarCheck, Wallet, Banknote, UtensilsCrossed, Mountain, TrendingUp, Download } from "lucide-react";
import { AppShell, PageSection } from "@/components/app-shell";
import { useAuth } from "@/lib/auth";
import { employees, attendance, payroll, loans, canteenTransactions, production, mines, formatRWF, getMine } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Bar, BarChart, CartesianGrid, Pie, PieChart, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from "recharts";

export const Route = createFileRoute("/reports")({
  head: () => ({ meta: [{ title: "Reports — MineOps" }] }),
  component: Page,
});

function Page() {
  const { user } = useAuth();
  const scopedE = user?.role === "director" ? employees : employees.filter((e) => e.mineId === user?.mineId);
  const scopedA = attendance.filter((a) => scopedE.some((e) => e.id === a.employeeId));
  const scopedP = payroll.filter((p) => scopedE.some((e) => e.id === p.employeeId));
  const scopedL = loans.filter((l) => scopedE.some((e) => e.id === l.employeeId));
  const scopedC = canteenTransactions.filter((c) => scopedE.some((e) => e.id === c.employeeId));
  const scopedProd = user?.role === "director" ? production : production.filter((p) => p.mineId === user?.mineId);

  const reports = [
    { name: "Attendance Report", icon: CalendarCheck, value: `${scopedA.filter((a) => a.status !== "absent").length} present-days`, color: "amber" },
    { name: "Employee Report", icon: Users, value: `${scopedE.length} active workers`, color: "default" },
    { name: "Payroll Report", icon: Wallet, value: formatRWF(scopedP.reduce((s, p) => s + p.netSalary, 0)), color: "success" },
    { name: "Loan Report", icon: Banknote, value: formatRWF(scopedL.reduce((s, l) => s + l.balance, 0)), color: "warning" },
    { name: "Canteen Report", icon: UtensilsCrossed, value: formatRWF(scopedC.reduce((s, c) => s + c.total, 0)), color: "default" },
    { name: "Production Report", icon: Mountain, value: `${scopedProd.reduce((s, p) => s + p.quantity, 0).toLocaleString()} kg`, color: "amber" },
    { name: "Financial Report", icon: TrendingUp, value: formatRWF(scopedP.reduce((s, p) => s + p.grossSalary, 0)), color: "success" },
  ];

  // Charts
  const mineProd = mines.map((m) => ({ name: m.name.split(" ")[0], value: production.filter((p) => p.mineId === m.id).reduce((s, p) => s + p.quantity, 0) }));
  const attBreakdown = [
    { name: "Present", value: scopedA.filter((a) => a.status === "present").length },
    { name: "Half-day", value: scopedA.filter((a) => a.status === "half-day").length },
    { name: "Absent", value: scopedA.filter((a) => a.status === "absent").length },
  ];
  const colors = ["var(--chart-3)", "var(--chart-4)", "var(--chart-5)", "var(--chart-1)", "var(--chart-2)"];

  return (
    <AppShell title="Reports & Analytics" subtitle="Operational insights across all dimensions">
      <div className="space-y-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {reports.map((r) => (
            <button key={r.name} onClick={() => toast.success(`${r.name} exported (demo)`)}
              className="text-left rounded-xl border bg-card p-5 hover:border-accent hover:shadow-sm transition group">
              <div className="flex items-start justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent/15 text-accent">
                  <r.icon className="h-5 w-5" />
                </div>
                <Download className="h-4 w-4 text-muted-foreground group-hover:text-accent" />
              </div>
              <div className="mt-4 font-display font-semibold">{r.name}</div>
              <div className="text-sm text-muted-foreground mt-1">{r.value}</div>
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          <div className="rounded-xl border bg-card p-6">
            <PageSection title="Production by Mine" description="Last 30 days total output">
              <div className="h-72 -ml-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={mineProd}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} />
                    <Bar dataKey="value" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </PageSection>
          </div>

          <div className="rounded-xl border bg-card p-6">
            <PageSection title="Attendance Breakdown" description="30-day status distribution">
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={attBreakdown} dataKey="value" nameKey="name" outerRadius={90} innerRadius={50} paddingAngle={2}>
                      {attBreakdown.map((_, i) => <Cell key={i} fill={colors[i]} />)}
                    </Pie>
                    <Legend />
                    <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </PageSection>
          </div>
        </div>

        {user?.role === "director" && (
          <PageSection title="Mine-by-mine summary">
            <div className="rounded-xl border bg-card overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium">Mine</th>
                    <th className="text-right px-4 py-3 font-medium">Employees</th>
                    <th className="text-right px-4 py-3 font-medium">Production (kg)</th>
                    <th className="text-right px-4 py-3 font-medium">Payroll</th>
                    <th className="text-right px-4 py-3 font-medium">Outstanding loans</th>
                  </tr>
                </thead>
                <tbody>
                  {mines.map((m) => {
                    const emps = employees.filter((e) => e.mineId === m.id);
                    const prod = production.filter((p) => p.mineId === m.id).reduce((s, p) => s + p.quantity, 0);
                    const pay = payroll.filter((p) => emps.some((e) => e.id === p.employeeId)).reduce((s, p) => s + p.netSalary, 0);
                    const loan = loans.filter((l) => emps.some((e) => e.id === l.employeeId)).reduce((s, l) => s + l.balance, 0);
                    return (
                      <tr key={m.id} className="border-t">
                        <td className="px-4 py-3 font-medium">{m.name} <span className="text-xs text-muted-foreground">· {m.location}</span></td>
                        <td className="px-4 py-3 text-right font-mono">{emps.length}</td>
                        <td className="px-4 py-3 text-right font-mono">{prod.toLocaleString()}</td>
                        <td className="px-4 py-3 text-right font-mono">{formatRWF(pay)}</td>
                        <td className="px-4 py-3 text-right font-mono">{formatRWF(loan)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </PageSection>
        )}
      </div>
    </AppShell>
  );
}
