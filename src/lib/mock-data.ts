// Static mock data for Mining Operations Management System

export type Role = "director" | "manager" | "accountant";

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: Role;
  mineId?: string;
  avatar?: string;
}

export interface Mine {
  id: string;
  name: string;
  location: string;
  managerId: string;
  accountantId: string;
  established: string;
}

export interface Employee {
  id: string;
  fullName: string;
  nationalId: string;
  phone: string;
  position: string;
  mineId: string;
  dailyWage: number;
  hireDate: string;
  status: "active" | "inactive";
}

export interface Attendance {
  id: string;
  employeeId: string;
  date: string;
  checkIn: string;
  checkOut: string;
  hoursWorked: number;
  status: "present" | "absent" | "half-day";
}

export interface Loan {
  id: string;
  employeeId: string;
  amount: number;
  date: string;
  reason: string;
  balance: number;
  status: "active" | "repaid";
}

export interface CanteenItem {
  id: string;
  name: string;
  price: number;
}

export interface CanteenTransaction {
  id: string;
  employeeId: string;
  itemId: string;
  quantity: number;
  total: number;
  date: string;
}

export interface Production {
  id: string;
  mineId: string;
  date: string;
  mineralType: string;
  quantity: number;
  unit: string;
  notes?: string;
}

export interface PayrollRecord {
  id: string;
  employeeId: string;
  period: string;
  daysWorked: number;
  grossSalary: number;
  loanDeduction: number;
  canteenDeduction: number;
  otherDeduction: number;
  netSalary: number;
  status: "draft" | "processed" | "paid";
}

export const mines: Mine[] = [
  { id: "M1", name: "Nyungwe Mine", location: "Rusizi District", managerId: "U2", accountantId: "U7", established: "2018-03-12" },
  { id: "M2", name: "Rwabusoro Mine", location: "Bugesera District", managerId: "U3", accountantId: "U8", established: "2019-06-22" },
  { id: "M3", name: "Gatumba Mine", location: "Ngororero District", managerId: "U4", accountantId: "U9", established: "2017-01-08" },
  { id: "M4", name: "Karongi Mine", location: "Karongi District", managerId: "U5", accountantId: "U10", established: "2020-11-15" },
  { id: "M5", name: "Musha Mine", location: "Rwamagana District", managerId: "U6", accountantId: "U11", established: "2021-07-30" },
];

export const users: User[] = [
  { id: "U1", name: "Jean Bosco Habimana", email: "director@miningops.rw", password: "admin123", role: "director" },
  { id: "U2", name: "Emmanuel Niyonzima", email: "manager.nyungwe@miningops.rw", password: "manager123", role: "manager", mineId: "M1" },
  { id: "U3", name: "Patrick Mugisha", email: "manager.rwabusoro@miningops.rw", password: "manager123", role: "manager", mineId: "M2" },
  { id: "U4", name: "Claude Mutangana", email: "manager.gatumba@miningops.rw", password: "manager123", role: "manager", mineId: "M3" },
  { id: "U5", name: "Eric Nshimiyimana", email: "manager.karongi@miningops.rw", password: "manager123", role: "manager", mineId: "M4" },
  { id: "U6", name: "Olivier Mukama", email: "manager.musha@miningops.rw", password: "manager123", role: "manager", mineId: "M5" },
  { id: "U7", name: "Diane Uwase", email: "accountant.nyungwe@miningops.rw", password: "acct123", role: "accountant", mineId: "M1" },
  { id: "U8", name: "Sandrine Ingabire", email: "accountant.rwabusoro@miningops.rw", password: "acct123", role: "accountant", mineId: "M2" },
  { id: "U9", name: "Aline Umutoni", email: "accountant.gatumba@miningops.rw", password: "acct123", role: "accountant", mineId: "M3" },
  { id: "U10", name: "Yvette Mukamana", email: "accountant.karongi@miningops.rw", password: "acct123", role: "accountant", mineId: "M4" },
  { id: "U11", name: "Christine Iradukunda", email: "accountant.musha@miningops.rw", password: "acct123", role: "accountant", mineId: "M5" },
];

const positions = ["Miner", "Driller", "Supervisor", "Loader Operator", "Geologist", "Safety Officer", "Mechanic"];
const firstNames = ["Jean", "Emmanuel", "Patrick", "Claude", "Eric", "Olivier", "Diane", "Sandrine", "Aline", "Yvette", "Christine", "Jacques", "Pierre", "Bernard", "Frank", "Innocent", "Aimable", "Theogene", "Vincent", "Damascene"];
const lastNames = ["Habimana", "Niyonzima", "Mugisha", "Mutangana", "Nshimiyimana", "Uwase", "Ingabire", "Umutoni", "Mukamana", "Iradukunda", "Hakizimana", "Tuyishime", "Manzi", "Bizimana", "Nkurunziza"];

function rand<T>(arr: T[]): T { return arr[Math.floor(Math.random() * arr.length)]; }

// Deterministic seed via mulberry32
function mulberry(seed: number) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rng = mulberry(42);
const pick = <T,>(arr: T[]) => arr[Math.floor(rng() * arr.length)];

export const employees: Employee[] = Array.from({ length: 60 }).map((_, i) => {
  const fn = pick(firstNames);
  const ln = pick(lastNames);
  const mineId = `M${(i % 5) + 1}`;
  return {
    id: `E${String(i + 1).padStart(3, "0")}`,
    fullName: `${fn} ${ln}`,
    nationalId: `1199${(80 + Math.floor(rng() * 20))}80${String(1000000 + i).slice(0, 7)}`,
    phone: `+2507${Math.floor(20000000 + rng() * 79999999)}`,
    position: pick(positions),
    mineId,
    dailyWage: 3000 + Math.floor(rng() * 5) * 500,
    hireDate: `202${Math.floor(rng() * 4) + 1}-0${Math.floor(rng() * 9) + 1}-${String(Math.floor(rng() * 27) + 1).padStart(2, "0")}`,
    status: "active",
  };
});

// Attendance for the last 30 days
export const attendance: Attendance[] = (() => {
  const recs: Attendance[] = [];
  const today = new Date("2026-06-21");
  for (let d = 0; d < 30; d++) {
    const date = new Date(today);
    date.setDate(today.getDate() - d);
    const ds = date.toISOString().slice(0, 10);
    for (const emp of employees) {
      const r = rng();
      const present = r > 0.12;
      const half = r > 0.85 && r < 0.95;
      recs.push({
        id: `A${emp.id}-${ds}`,
        employeeId: emp.id,
        date: ds,
        checkIn: present ? "07:00" : "",
        checkOut: present ? (half ? "12:00" : "16:00") : "",
        hoursWorked: present ? (half ? 5 : 9) : 0,
        status: present ? (half ? "half-day" : "present") : "absent",
      });
    }
  }
  return recs;
})();

export const loans: Loan[] = [
  { id: "L001", employeeId: "E001", amount: 50000, date: "2026-05-12", reason: "Medical", balance: 20000, status: "active" },
  { id: "L002", employeeId: "E005", amount: 30000, date: "2026-04-22", reason: "School fees", balance: 0, status: "repaid" },
  { id: "L003", employeeId: "E012", amount: 80000, date: "2026-06-01", reason: "Family emergency", balance: 60000, status: "active" },
  { id: "L004", employeeId: "E018", amount: 25000, date: "2026-05-30", reason: "Transport", balance: 10000, status: "active" },
  { id: "L005", employeeId: "E023", amount: 100000, date: "2026-03-15", reason: "Home repair", balance: 40000, status: "active" },
  { id: "L006", employeeId: "E031", amount: 15000, date: "2026-06-10", reason: "Personal", balance: 15000, status: "active" },
  { id: "L007", employeeId: "E040", amount: 60000, date: "2026-05-18", reason: "Medical", balance: 20000, status: "active" },
  { id: "L008", employeeId: "E045", amount: 40000, date: "2026-04-05", reason: "School fees", balance: 0, status: "repaid" },
];

export const canteenItems: CanteenItem[] = [
  { id: "C1", name: "Breakfast (Tea + Bread)", price: 800 },
  { id: "C2", name: "Lunch Plate", price: 2000 },
  { id: "C3", name: "Soft Drink", price: 500 },
  { id: "C4", name: "Water Bottle", price: 300 },
  { id: "C5", name: "Snack (Mandazi)", price: 400 },
];

export const canteenTransactions: CanteenTransaction[] = (() => {
  const recs: CanteenTransaction[] = [];
  const today = new Date("2026-06-21");
  for (let d = 0; d < 30; d++) {
    const date = new Date(today);
    date.setDate(today.getDate() - d);
    const ds = date.toISOString().slice(0, 10);
    for (let i = 0; i < 25; i++) {
      const emp = employees[Math.floor(rng() * employees.length)];
      const item = canteenItems[Math.floor(rng() * canteenItems.length)];
      const qty = Math.floor(rng() * 2) + 1;
      recs.push({
        id: `CT${ds}-${i}`,
        employeeId: emp.id,
        itemId: item.id,
        quantity: qty,
        total: item.price * qty,
        date: ds,
      });
    }
  }
  return recs;
})();

export const minerals = ["Coltan", "Cassiterite", "Wolframite", "Gold Ore", "Tungsten"];

export const production: Production[] = (() => {
  const recs: Production[] = [];
  const today = new Date("2026-06-21");
  for (let d = 0; d < 30; d++) {
    const date = new Date(today);
    date.setDate(today.getDate() - d);
    const ds = date.toISOString().slice(0, 10);
    for (const mine of mines) {
      recs.push({
        id: `P${mine.id}-${ds}`,
        mineId: mine.id,
        date: ds,
        mineralType: pick(minerals),
        quantity: 50 + Math.floor(rng() * 200),
        unit: "kg",
        notes: rng() > 0.7 ? "Quality grade A" : undefined,
      });
    }
  }
  return recs;
})();

// Generate payroll for current period
export const payroll: PayrollRecord[] = employees.map((emp) => {
  const empAttendance = attendance.filter((a) => a.employeeId === emp.id && a.status !== "absent");
  const daysWorked = empAttendance.length;
  const gross = daysWorked * emp.dailyWage;
  const empLoans = loans.filter((l) => l.employeeId === emp.id && l.status === "active");
  const loanDed = empLoans.reduce((s, l) => s + Math.min(l.balance, 20000), 0);
  const empCanteen = canteenTransactions.filter((c) => c.employeeId === emp.id);
  const canteenDed = empCanteen.reduce((s, c) => s + c.total, 0);
  const net = Math.max(0, gross - loanDed - canteenDed);
  return {
    id: `PR-${emp.id}-2026-06`,
    employeeId: emp.id,
    period: "2026-06",
    daysWorked,
    grossSalary: gross,
    loanDeduction: loanDed,
    canteenDeduction: canteenDed,
    otherDeduction: 0,
    netSalary: net,
    status: "draft",
  };
});

export const formatRWF = (n: number) =>
  new Intl.NumberFormat("en-RW", { style: "currency", currency: "RWF", maximumFractionDigits: 0 }).format(n);

export const getEmployee = (id: string) => employees.find((e) => e.id === id);
export const getMine = (id: string) => mines.find((m) => m.id === id);
export const getUser = (id: string) => users.find((u) => u.id === id);
