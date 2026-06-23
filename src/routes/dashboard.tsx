import { createFileRoute, Link } from "@tanstack/react-router";
import { Users, CalendarCheck, Wallet, Mountain, TrendingUp, Building2, AlertCircle, ArrowUpRight } from "lucide-react";
import { AppShell, PageSection } from "@/components/app-shell";
import { StatCard } from "@/components/stat-card";
import { useAuth } from "@/lib/auth";
import {
  employees, attendance, mines, production, payroll, loans, canteenTransactions,
  formatRWF, getMine,
} from "@/lib/mock-data";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export const Route = createFileRoute("/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — MineOps" }] }),
  component: Dashboard,
});

function Dashboard() {
  const { user } = useAuth();
  if (!user) return null;

  const scopedEmployees = user.role === "director" ? employees : employees.filter((e) => e.mineId === user.mineId);
  const today = "2026-06-21";
  const todayAtt = attendance.filter((a) => a.date === today && scopedEmployees.some((e) => e.id === a.employeeId));
  const presentToday = todayAtt.filter((a) => a.status !== "absent").length;
  const scopedPayroll = payroll.filter((p) => scopedEmployees.some((e) => e.id === p.employeeId));
  const totalPayroll = scopedPayroll.reduce((s, p) => s + p.netSalary, 0);
  const scopedProd = user.role === "director" ? production : production.filter((p) => p.mineId === user.mineId);
  const totalProd = scopedProd.reduce((s, p) => s + p.quantity, 0);
  const activeLoans = loans.filter((l) => l.status === "active" && scopedEmployees.some((e) => e.id === l.employeeId));
  const canteenTotal = canteenTransactions.filter((c) => scopedEmployees.some((e) => e.id === c.employeeId)).reduce((s, c) => s + c.total, 0);

  // Production trend per mine (last 7 days)
  const days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(today); d.setDate(d.getDate() - (6 - i));
    return d.toISOString().slice(0, 10);
  });
  const trend = days.map((d) => {
    const row: Record<string, number | string> = { date: d.slice(5) };
    scopedProd.filter((p) => p.date === d).forEach((p) => {
      const mine = getMine(p.mineId);
      const k = mine?.name.split(" ")[0] ?? p.mineId;
      row[k] = ((row[k] as number) || 0) + p.quantity;
    });
    return row;
  });

  const mineBreakdown = mines.map((m) => ({
    name: m.name.split(" ")[0],
    production: production.filter((p) => p.mineId === m.id).reduce((s, p) => s + p.quantity, 0),
    employees: employees.filter((e) => e.mineId === m.id).length,
  }));

  return (
    <AppShell title={`Good day, ${user.name.split(" ")[0]}`} subtitle={user.role === "director" ? "Company-wide operations overview" : `${getMine(user.mineId!)?.name} overview`}>
      <div className="space-y-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label={user.role === "director" ? "Total Employees" : "Employees"} value={String(scopedEmployees.length)} delta={`${presentToday} present today`} icon={Users} tone="amber" />
          <StatCard label="Attendance Today" value={`${Math.round((presentToday / Math.max(scopedEmployees.length, 1)) * 100)}%`} delta={`${scopedEmployees.length - presentToday} absent`} icon={CalendarCheck} tone="success" />
          <StatCard label="Production (30d)" value={`${totalProd.toLocaleString()} kg`} delta="across all minerals" icon={Mountain} tone="default" />
          <StatCard label="Payroll Period" value={formatRWF(totalPayroll)} delta={`${scopedPayroll.length} employees · June 2026`} icon={Wallet} tone="warning" />
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-xl border bg-card p-6">
            <PageSection title="Production Trend" description="Daily output by mine site — last 7 days (kg)">
              <div className="h-72 -ml-4">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trend}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="currentColor" className="text-muted-foreground" />
                    <YAxis tick={{ fontSize: 12 }} stroke="currentColor" className="text-muted-foreground" />
                    <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                    {mines.slice(0, user.role === "director" ? 5 : 1).map((m, i) => (
                      <Line key={m.id} type="monotone" dataKey={m.name.split(" ")[0]} stroke={`var(--chart-${(i % 5) + 1})`} strokeWidth={2} dot={false} />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </PageSection>
          </div>

          <div className="rounded-xl border bg-card p-6 space-y-4">
            <h3 className="font-display text-lg font-semibold">Quick Actions</h3>
            <div className="space-y-2">
              {[
                { to: "/attendance", label: "Mark today's attendance", icon: CalendarCheck },
                { to: "/payroll", label: "Process payroll", icon: Wallet },
                { to: "/production", label: "Log production", icon: Mountain },
                { to: "/employees", label: "Manage employees", icon: Users },
              ].map((a) => (
                <Link key={a.to} to={a.to} className="flex items-center justify-between rounded-lg border bg-background p-3 hover:border-accent hover:bg-muted/50 transition group">
                  <span className="flex items-center gap-2 text-sm font-medium"><a.icon className="h-4 w-4 text-accent" />{a.label}</span>
                  <ArrowUpRight className="h-4 w-4 text-muted-foreground group-hover:text-accent" />
                </Link>
              ))}
            </div>
            <div className="border-t pt-4 space-y-2">
              <div className="flex items-center gap-2 text-sm text-warning-foreground bg-warning/20 rounded-lg p-3">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span><strong>{activeLoans.length}</strong> active loan{activeLoans.length === 1 ? "" : "s"} pending recovery</span>
              </div>
              <div className="text-xs text-muted-foreground flex justify-between"><span>Canteen this period</span><span className="font-mono">{formatRWF(canteenTotal)}</span></div>
            </div>
          </div>
        </div>

        {user.role === "director" && (
          <div className="rounded-xl border bg-card p-6">
            <PageSection title="Mine Performance" description="Production and headcount per site (last 30 days)">
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="h-72 -ml-4">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={mineBreakdown}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} />
                      <Bar dataKey="production" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 content-start">
                  {mines.map((m) => {
                    const empCount = employees.filter((e) => e.mineId === m.id).length;
                    const prod = production.filter((p) => p.mineId === m.id).reduce((s, p) => s + p.quantity, 0);
                    return (
                      <Link to="/mines" key={m.id} className="rounded-lg border p-4 hover:border-accent transition">
                        <div className="flex items-start justify-between">
                          <Building2 className="h-4 w-4 text-accent" />
                          <TrendingUp className="h-3.5 w-3.5 text-success" />
                        </div>
                        <div className="mt-3 font-display font-semibold">{m.name}</div>
                        <div className="text-xs text-muted-foreground">{m.location}</div>
                        <div className="mt-3 flex justify-between text-xs">
                          <span><span className="font-semibold text-foreground">{empCount}</span> staff</span>
                          <span><span className="font-semibold text-foreground">{prod}</span> kg</span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </PageSection>
          </div>
        )}
      </div>
    </AppShell>
  );
}
