import { createFileRoute, useNavigate, Navigate } from "@tanstack/react-router";
import { useState } from "react";
import { Pickaxe, ArrowRight, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Sign in — MineOps" }] }),
  component: Login,
});

const demoAccounts = [
  { role: "Director", email: "director@miningops.rw", password: "admin123" },
  { role: "Mine Manager", email: "manager.nyungwe@miningops.rw", password: "manager123" },
  { role: "Accountant", email: "accountant.nyungwe@miningops.rw", password: "acct123" },
];

function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/dashboard" />;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const r = login(email, password);
    setLoading(false);
    if (r.ok) { toast.success("Welcome back"); navigate({ to: "/dashboard" }); }
    else toast.error(r.error ?? "Login failed");
  };

  const quickFill = (a: typeof demoAccounts[number]) => {
    setEmail(a.email); setPassword(a.password);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      {/* Left brand panel */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 gradient-hero text-white overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_30%_20%,#fff_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-lg gradient-amber">
            <Pickaxe className="h-6 w-6 text-primary" />
          </div>
          <div>
            <div className="font-display text-xl font-semibold">MineOps</div>
            <div className="text-xs uppercase tracking-widest text-white/60">Operations Suite</div>
          </div>
        </div>
        <div className="relative z-10 space-y-6 max-w-md">
          <h1 className="font-display text-4xl font-semibold leading-tight">
            Run every mine site from a single command center.
          </h1>
          <p className="text-white/70 leading-relaxed">
            Track employees, attendance, loans, canteen, production and payroll across all five
            mining sites — in real time, with role-based access for Directors, Mine Managers and Accountants.
          </p>
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-white/15">
            {[
              { v: "5", l: "Active Mines" },
              { v: "60+", l: "Employees" },
              { v: "100%", l: "Automated Payroll" },
            ].map((s) => (
              <div key={s.l}>
                <div className="font-display text-2xl font-semibold text-accent">{s.v}</div>
                <div className="text-xs text-white/60 uppercase tracking-wide">{s.l}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative z-10 text-xs text-white/50 flex items-center gap-2">
          <ShieldCheck className="h-3.5 w-3.5" /> Secure access · Role-based permissions
        </div>
      </div>

      {/* Right form */}
      <div className="flex items-center justify-center p-6 lg:p-12 bg-background">
        <div className="w-full max-w-md space-y-8">
          <div className="lg:hidden flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg gradient-amber">
              <Pickaxe className="h-5 w-5 text-primary" />
            </div>
            <span className="font-display font-semibold">MineOps</span>
          </div>
          <div className="space-y-2">
            <h2 className="font-display text-3xl font-semibold tracking-tight">Sign in</h2>
            <p className="text-sm text-muted-foreground">Enter your credentials to access the operations dashboard.</p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@miningops.rw" autoComplete="email" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" autoComplete="current-password" />
            </div>
            <Button type="submit" className="w-full gap-2 gradient-amber text-primary hover:opacity-90" disabled={loading}>
              {loading ? "Signing in…" : <>Sign in <ArrowRight className="h-4 w-4" /></>}
            </Button>
          </form>

          <div className="border-t pt-6 space-y-3">
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Demo accounts</p>
            <div className="grid gap-2">
              {demoAccounts.map((a) => (
                <button key={a.email} type="button" onClick={() => quickFill(a)} className="text-left rounded-lg border bg-card p-3 hover:border-accent hover:bg-muted/50 transition">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium">{a.role}</div>
                      <div className="text-xs text-muted-foreground font-mono">{a.email}</div>
                    </div>
                    <span className="text-[10px] uppercase tracking-wider text-accent">Use →</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
