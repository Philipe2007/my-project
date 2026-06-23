import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { CheckCircle2, XCircle, Clock } from "lucide-react";
import { AppShell, PageSection } from "@/components/app-shell";
import { StatCard } from "@/components/stat-card";
import { useAuth } from "@/lib/auth";
import { employees, attendance, getEmployee, getMine } from "@/lib/mock-data";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/attendance")({
  head: () => ({ meta: [{ title: "Attendance — MineOps" }] }),
  component: Page,
});

function Page() {
  const { user } = useAuth();
  const [date, setDate] = useState("2026-06-21");

  const scoped = user?.role === "director" ? employees : employees.filter((e) => e.mineId === user?.mineId);
  const recs = useMemo(() => attendance.filter((a) => a.date === date && scoped.some((e) => e.id === a.employeeId)), [date, scoped]);

  const present = recs.filter((r) => r.status === "present").length;
  const half = recs.filter((r) => r.status === "half-day").length;
  const absent = recs.filter((r) => r.status === "absent").length;

  return (
    <AppShell title="Attendance" subtitle="Daily check-in & check-out records">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-4">
          <StatCard label="Date" value={new Date(date).toLocaleDateString("en-RW", { day: "2-digit", month: "short", year: "numeric" })} icon={Clock} />
          <StatCard label="Present" value={String(present)} icon={CheckCircle2} tone="success" />
          <StatCard label="Half-day" value={String(half)} icon={Clock} tone="warning" />
          <StatCard label="Absent" value={String(absent)} icon={XCircle} tone="destructive" />
        </div>

        <div className="flex items-center gap-3">
          <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-48" />
          {user?.role === "accountant" && (
            <Button onClick={() => toast.success("Attendance saved (demo)")} className="gradient-amber text-primary">Save attendance</Button>
          )}
        </div>

        <PageSection>
          <div className="rounded-xl border bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium">Employee</th>
                    <th className="text-left px-4 py-3 font-medium">Mine</th>
                    <th className="text-left px-4 py-3 font-medium">Check in</th>
                    <th className="text-left px-4 py-3 font-medium">Check out</th>
                    <th className="text-right px-4 py-3 font-medium">Hours</th>
                    <th className="text-left px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recs.map((r) => {
                    const emp = getEmployee(r.employeeId)!;
                    return (
                      <tr key={r.id} className="border-t hover:bg-muted/30">
                        <td className="px-4 py-3 font-medium">{emp.fullName}</td>
                        <td className="px-4 py-3 text-muted-foreground">{getMine(emp.mineId)?.name}</td>
                        <td className="px-4 py-3 font-mono">{r.checkIn || "—"}</td>
                        <td className="px-4 py-3 font-mono">{r.checkOut || "—"}</td>
                        <td className="px-4 py-3 text-right font-mono">{r.hoursWorked}</td>
                        <td className="px-4 py-3">
                          <Badge variant={r.status === "present" ? "default" : r.status === "half-day" ? "secondary" : "destructive"} className="capitalize">{r.status}</Badge>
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
