import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, Plus, Phone, IdCard } from "lucide-react";
import { AppShell, PageSection } from "@/components/app-shell";
import { useAuth } from "@/lib/auth";
import { employees, mines, getMine, formatRWF } from "@/lib/mock-data";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

export const Route = createFileRoute("/employees")({
  head: () => ({ meta: [{ title: "Employees — MineOps" }] }),
  component: Page,
});

function Page() {
  const { user } = useAuth();
  const [q, setQ] = useState("");
  const [mineFilter, setMineFilter] = useState<string>(user?.role === "director" ? "all" : user?.mineId ?? "all");

  const scoped = useMemo(() => {
    let list = user?.role === "director" ? employees : employees.filter((e) => e.mineId === user?.mineId);
    if (mineFilter !== "all") list = list.filter((e) => e.mineId === mineFilter);
    if (q) {
      const lc = q.toLowerCase();
      list = list.filter((e) => e.fullName.toLowerCase().includes(lc) || e.nationalId.includes(q) || e.phone.includes(q) || e.position.toLowerCase().includes(lc));
    }
    return list;
  }, [user, q, mineFilter]);

  return (
    <AppShell title="Employees" subtitle={`${scoped.length} of ${employees.length} workers registered`}>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, ID, phone or position…" className="pl-9" />
          </div>
          {user?.role === "director" && (
            <Select value={mineFilter} onValueChange={setMineFilter}>
              <SelectTrigger className="w-56"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All mines</SelectItem>
                {mines.map((m) => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}
              </SelectContent>
            </Select>
          )}
          <AddEmployeeDialog />
        </div>

        <PageSection>
          <div className="rounded-xl border bg-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium">Employee</th>
                    <th className="text-left px-4 py-3 font-medium">National ID</th>
                    <th className="text-left px-4 py-3 font-medium">Position</th>
                    <th className="text-left px-4 py-3 font-medium">Mine</th>
                    <th className="text-right px-4 py-3 font-medium">Daily wage</th>
                    <th className="text-left px-4 py-3 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {scoped.map((e) => (
                    <tr key={e.id} className="border-t hover:bg-muted/30 transition">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-full bg-accent/15 text-accent flex items-center justify-center font-semibold text-sm">
                            {e.fullName.split(" ").map((p) => p[0]).slice(0, 2).join("")}
                          </div>
                          <div>
                            <div className="font-medium">{e.fullName}</div>
                            <div className="text-xs text-muted-foreground flex items-center gap-1"><Phone className="h-3 w-3" />{e.phone}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs">{e.nationalId}</td>
                      <td className="px-4 py-3">{e.position}</td>
                      <td className="px-4 py-3 text-muted-foreground">{getMine(e.mineId)?.name}</td>
                      <td className="px-4 py-3 text-right font-mono">{formatRWF(e.dailyWage)}</td>
                      <td className="px-4 py-3"><Badge variant={e.status === "active" ? "default" : "secondary"} className="capitalize">{e.status}</Badge></td>
                    </tr>
                  ))}
                  {scoped.length === 0 && (
                    <tr><td colSpan={6} className="px-4 py-12 text-center text-muted-foreground">No employees match your filters.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </PageSection>
      </div>
    </AppShell>
  );
}

function AddEmployeeDialog() {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 gradient-amber text-primary hover:opacity-90"><Plus className="h-4 w-4" />Add employee</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Register a new employee</DialogTitle>
          <DialogDescription className="flex items-center gap-2 text-xs"><IdCard className="h-3.5 w-3.5" />National ID must be unique across all mines.</DialogDescription>
        </DialogHeader>
        <form className="grid gap-4" onSubmit={(e) => { e.preventDefault(); toast.success("Employee saved (demo)"); setOpen(false); }}>
          <div className="grid gap-2"><Label>Full name</Label><Input required placeholder="Jean Bosco Habimana" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2"><Label>National ID</Label><Input required placeholder="11990012345678901" /></div>
            <div className="grid gap-2"><Label>Phone</Label><Input required placeholder="+250 7..." /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2"><Label>Position</Label><Input required placeholder="Miner" /></div>
            <div className="grid gap-2"><Label>Daily wage (RWF)</Label><Input required type="number" placeholder="4000" /></div>
          </div>
          <div className="grid gap-2"><Label>Mine site</Label>
            <Select defaultValue="M1">
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>{mines.map((m) => <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <DialogFooter><Button type="submit" className="gradient-amber text-primary">Save employee</Button></DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
