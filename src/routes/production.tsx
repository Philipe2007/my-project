import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Plus, Mountain } from "lucide-react";
import { AppShell, PageSection } from "@/components/app-shell";
import { StatCard } from "@/components/stat-card";
import { useAuth } from "@/lib/auth";
import { production, mines, getMine, minerals } from "@/lib/mock-data";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export const Route = createFileRoute("/production")({
  head: () => ({ meta: [{ title: "Production — MineOps" }] }),
  component: Page,
});

function Page() {
  const { user } = useAuth();
  const scoped = useMemo(() => user?.role === "director" ? production : production.filter((p) => p.mineId === user?.mineId), [user]);
  const total = scoped.reduce((s, p) => s + p.quantity, 0);
  const today = scoped.filter((p) => p.date === "2026-06-21").reduce((s, p) => s + p.quantity, 0);

  const byMineral = minerals.map((m) => ({
    name: m,
    qty: scoped.filter((p) => p.mineralType === m).reduce((s, p) => s + p.quantity, 0),
  })).filter((x) => x.qty > 0);

  return (
    <AppShell title="Production" subtitle="Daily mineral output by mine site">
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <StatCard label="Today's output" value={`${today.toLocaleString()} kg`} icon={Mountain} tone="amber" />
          <StatCard label="30-day total" value={`${total.toLocaleString()} kg`} icon={Mountain} />
          <StatCard label="Mineral types" value={String(byMineral.length)} icon={Mountain} tone="success" />
        </div>

        <div className="flex justify-end"><LogProductionDialog /></div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-xl border bg-card p-6">
            <PageSection title="Output by mineral" description="Total kilograms produced — last 30 days">
              <div className="h-72 -ml-4">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={byMineral}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8 }} />
                    <Bar dataKey="qty" fill="var(--chart-1)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </PageSection>
          </div>

          <div className="rounded-xl border bg-card p-6">
            <PageSection title="Recent entries">
              <div className="space-y-3 max-h-72 overflow-y-auto">
                {scoped.slice(0, 15).map((p) => (
                  <div key={p.id} className="border-b pb-3 last:border-0">
                    <div className="flex justify-between text-sm">
                      <span className="font-medium">{p.mineralType}</span>
                      <span className="font-mono text-accent">{p.quantity} {p.unit}</span>
                    </div>
                    <div className="text-xs text-muted-foreground flex justify-between">
                      <span>{getMine(p.mineId)?.name}</span>
                      <span>{p.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            </PageSection>
          </div>
        </div>

        <PageSection title="All entries">
          <div className="rounded-xl border bg-card overflow-hidden">
            <div className="overflow-x-auto max-h-[480px]">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground sticky top-0">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium">Date</th>
                    <th className="text-left px-4 py-3 font-medium">Mine</th>
                    <th className="text-left px-4 py-3 font-medium">Mineral</th>
                    <th className="text-right px-4 py-3 font-medium">Quantity</th>
                    <th className="text-left px-4 py-3 font-medium">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {scoped.slice(0, 80).map((p) => (
                    <tr key={p.id} className="border-t hover:bg-muted/30">
                      <td className="px-4 py-3 font-mono text-xs">{p.date}</td>
                      <td className="px-4 py-3">{getMine(p.mineId)?.name}</td>
                      <td className="px-4 py-3">{p.mineralType}</td>
                      <td className="px-4 py-3 text-right font-mono">{p.quantity} {p.unit}</td>
                      <td className="px-4 py-3 text-muted-foreground text-xs">{p.notes ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </PageSection>
      </div>
    </AppShell>
  );
}

function LogProductionDialog() {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button className="gap-2 gradient-amber text-primary"><Plus className="h-4 w-4" />Log production</Button></DialogTrigger>
      <DialogContent>
        <DialogHeader><DialogTitle>Log daily production</DialogTitle></DialogHeader>
        <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); toast.success("Production logged (demo)"); setOpen(false); }}>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2"><Label>Date</Label><Input required type="date" defaultValue="2026-06-21" /></div>
            <div className="grid gap-2"><Label>Quantity (kg)</Label><Input required type="number" /></div>
          </div>
          <div className="grid gap-2"><Label>Mine</Label>
            <Select defaultValue="M1"><SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{mines.map((m) => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid gap-2"><Label>Mineral</Label>
            <Select defaultValue={minerals[0]}><SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{minerals.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div className="grid gap-2"><Label>Notes</Label><Textarea placeholder="Optional remarks…" /></div>
          <DialogFooter><Button type="submit" className="gradient-amber text-primary">Save entry</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
