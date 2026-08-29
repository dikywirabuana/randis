/**
 * Semua komponen Recharts di satu modul — di-lazy-load agar tidak masuk bundle awal.
 */
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatRp } from "@/lib/format";

const tooltipStyle: React.CSSProperties = {
  borderRadius: 8,
  border: "1px solid var(--color-border)",
  background: "var(--color-bg-elevated)",
  color: "var(--color-fg)",
  fontSize: 12,
};

export type PieSlice = { name: string; value: number; color: string; biaya?: number };
export type CategoryBarRow = {
  name: string;
  terpakai: number;
  anggaran: number;
  count?: number;
};
export type MonthlyBarRow = { label: string; total: number; key?: string };
export type CostBarRow = { name: string; biaya: number; count?: number };
export type MonthLineRow = { name: string; count: number; biaya?: number };
export type UnitMonthRow = { label: string; count: number; key?: string };

export function StatusPieChart({ data }: { data: PieSlice[] }) {
  return (
    <div className="h-48">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={48}
            outerRadius={72}
            paddingAngle={2}
          >
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number) => [`${value} unit`, ""]}
            contentStyle={tooltipStyle}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CategoryBarChart({ data }: { data: CategoryBarRow[] }) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 40 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 10, fill: "var(--color-fg-muted)" }}
            interval={0}
            angle={-25}
            textAnchor="end"
            height={50}
          />
          <YAxis
            tick={{ fontSize: 10, fill: "var(--color-fg-muted)" }}
            tickFormatter={(v) => `${Math.round(Number(v) / 1_000_000)}jt`}
            width={40}
          />
          <Tooltip formatter={(value: number) => formatRp(value)} contentStyle={tooltipStyle} />
          <Bar dataKey="anggaran" name="Anggaran" fill="#c8ced6" radius={[4, 4, 0, 0]} />
          <Bar dataKey="terpakai" name="Terpakai" fill="#0d7377" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MonthlyBarChart({ data }: { data: MonthlyBarRow[] }) {
  return (
    <div className="h-72 min-h-[16rem]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: "var(--color-fg-muted)" }} />
          <YAxis
            tick={{ fontSize: 11, fill: "var(--color-fg-muted)" }}
            tickFormatter={(v) => `${Math.round(Number(v) / 1_000_000)}jt`}
            width={44}
          />
          <Tooltip formatter={(value: number) => formatRp(value)} contentStyle={tooltipStyle} />
          <Bar dataKey="total" name="Pemakaian" fill="#0d7377" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DamageAreaPieChart({ data }: { data: PieSlice[] }) {
  return (
    <div className="h-52">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={48}
            outerRadius={76}
            paddingAngle={2}
          >
            {data.map((e) => (
              <Cell key={e.name} fill={e.color} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number, _n, item) => {
              const p = item?.payload as { biaya?: number };
              return [`${value}x · ${formatRp(p?.biaya ?? 0)}`, ""];
            }}
            contentStyle={tooltipStyle}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DamageCostBarChart({ data }: { data: CostBarRow[] }) {
  return (
    <div className="h-60">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} layout="vertical" margin={{ left: 8, right: 12, top: 4, bottom: 4 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fontSize: 10, fill: "var(--color-fg-muted)" }}
            tickFormatter={(v) => `${Math.round(Number(v) / 1_000_000)}jt`}
          />
          <YAxis
            type="category"
            dataKey="name"
            width={72}
            tick={{ fontSize: 10, fill: "var(--color-fg-muted)" }}
          />
          <Tooltip formatter={(value: number) => formatRp(value)} contentStyle={tooltipStyle} />
          <Bar dataKey="biaya" name="Biaya" fill="#b42318" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function DamageMonthLineChart({ data }: { data: MonthLineRow[] }) {
  return (
    <div className="h-60">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ left: 0, right: 8, top: 8, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
          <XAxis dataKey="name" tick={{ fontSize: 10, fill: "var(--color-fg-muted)" }} />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 10, fill: "var(--color-fg-muted)" }}
            width={28}
          />
          <Tooltip
            formatter={(value: number, name: string) =>
              name === "biaya" ? formatRp(value) : `${value} event`
            }
            contentStyle={tooltipStyle}
          />
          <Line
            type="monotone"
            dataKey="count"
            name="count"
            stroke="#0d7377"
            strokeWidth={2}
            dot={{ r: 3 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function UnitMonthlyBarChart({ data }: { data: UnitMonthRow[] }) {
  return (
    <div className="h-40">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 4, right: 4, left: -16, bottom: 0 }}>
          <XAxis dataKey="label" tick={{ fontSize: 9, fill: "var(--color-fg-muted)" }} />
          <YAxis allowDecimals={false} tick={{ fontSize: 9, fill: "var(--color-fg-muted)" }} width={24} />
          <Tooltip
            formatter={(value: number) => [`${value} event`, "Kerusakan"]}
            contentStyle={tooltipStyle}
          />
          <Bar dataKey="count" fill="#0d7377" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
