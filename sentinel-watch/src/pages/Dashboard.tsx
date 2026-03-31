import { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  Shield,
  AlertTriangle,
  Bell,
  TrendingUp,
} from "lucide-react";
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";
import { StatCard } from "@/components/StatCard";
import { ResultsTable } from "@/components/ResultsTable";
import { api, type NetworkRecord } from "@/services/api";

type DisplayRecord = NetworkRecord & {
  status: "Normal" | "Attack";
  attackType: string;
};

const normalizePrediction = (value: unknown) => {
  const raw = String(value ?? "")
    .trim()
    .toLowerCase();

  if (raw === "normal") {
    return {
      status: "Normal" as const,
      attackType: "-",
    };
  }

  return {
    status: "Attack" as const,
    attackType: raw || "unknown",
  };
};

export default function Dashboard() {
  const [records, setRecords] = useState<DisplayRecord[]>([]);
  const [timeSeries, setTimeSeries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [backendConnected, setBackendConnected] = useState(false);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoading(true);

        const health = await api.checkHealth();
        setBackendConnected(health);

        const demoData = await api.demo();

        const demoRows: DisplayRecord[] = (demoData.rows ?? []).map(
          (row: NetworkRecord) => {
            const mapped = normalizePrediction((row as any).prediction);
            return {
              ...row,
              status: mapped.status,
              attackType: mapped.attackType,
            };
          },
        );

        setRecords(demoRows);

        let runningNormal = 0;
        let runningAttack = 0;

        const formattedTimeSeries = demoRows.map((row, index) => {
          if (row.status === "Normal") {
            runningNormal += 1;
          } else {
            runningAttack += 1;
          }

          return {
            time:
              row.time || row.timestamp || `R${row.row_number ?? index + 1}`,
            normal: runningNormal,
            attacks: runningAttack,
            currentStatus: row.status,
            attackType: row.attackType,
            duration: row.duration,
            src_bytes: row.src_bytes,
            dst_bytes: row.dst_bytes,
            count: row.count,
          };
        });

        setTimeSeries(formattedTimeSeries);
      } catch (error) {
        setBackendConnected(false);
        console.error("Dashboard load failed:", error);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const stats = useMemo(() => {
    const normal = records.filter((r) => r.status === "Normal").length;
    const attacks = records.filter((r) => r.status === "Attack").length;
    return { total: records.length, normal, attacks, alerts: attacks };
  }, [records]);

  const pieData = [
    { name: "Normal", value: stats.normal, color: "hsl(142, 71%, 45%)" },
    { name: "Attack", value: stats.attacks, color: "hsl(0, 72%, 51%)" },
  ];

  const barData = [
    { name: "Normal", value: stats.normal },
    { name: "Attack", value: stats.attacks },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="text-center">
          <div className="h-12 w-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-muted-foreground mt-4">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  const normalPercent = stats.total
    ? ((stats.normal / stats.total) * 100).toFixed(1)
    : "0.0";
  const attackPercent = stats.total
    ? ((stats.attacks / stats.total) * 100).toFixed(1)
    : "0.0";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Dashboard</h2>
          <p className="text-muted-foreground text-sm mt-1">
            Network anomaly detection overview
          </p>
        </div>

        <div
          className={`px-3 py-1 rounded-full text-xs font-medium w-fit ${
            backendConnected
              ? "bg-success/10 text-success"
              : "bg-destructive/10 text-destructive"
          }`}
        >
          {backendConnected ? "Backend Connected" : "Backend Disconnected"}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Records"
          value={stats.total.toLocaleString()}
          icon={Activity}
          variant="default"
          trend="Loaded from backend"
        />
        <StatCard
          title="Normal Traffic"
          value={stats.normal.toLocaleString()}
          icon={Shield}
          variant="success"
          trend={`${normalPercent}% of total`}
        />
        <StatCard
          title="Attacks Detected"
          value={stats.attacks.toLocaleString()}
          icon={AlertTriangle}
          variant="danger"
          trend={`${attackPercent}% of total`}
        />
        <StatCard
          title="Active Alerts"
          value={stats.alerts}
          icon={Bell}
          variant="warning"
          trend="Requires attention"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="glass-card rounded-xl p-5 lg:col-span-2"
        >
          <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            Traffic Trend
          </h3>

          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={timeSeries}>
              <defs>
                <linearGradient id="normalGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="hsl(142, 71%, 45%)"
                    stopOpacity={0.3}
                  />
                  <stop
                    offset="95%"
                    stopColor="hsl(142, 71%, 45%)"
                    stopOpacity={0}
                  />
                </linearGradient>
                <linearGradient id="attackGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="5%"
                    stopColor="hsl(0, 72%, 51%)"
                    stopOpacity={0.3}
                  />
                  <stop
                    offset="95%"
                    stopColor="hsl(0, 72%, 51%)"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="hsl(222, 30%, 18%)"
              />
              <XAxis
                dataKey="time"
                tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }}
              />
              <YAxis
                allowDecimals={false}
                tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(222, 41%, 9%)",
                  border: "1px solid hsl(222, 30%, 18%)",
                  borderRadius: "8px",
                  fontSize: 12,
                }}
              />
              <Area
                type="monotone"
                dataKey="normal"
                stroke="hsl(142, 71%, 45%)"
                fill="url(#normalGrad)"
                strokeWidth={2}
                name="Normal Count"
              />
              <Area
                type="monotone"
                dataKey="attacks"
                stroke="hsl(0, 72%, 51%)"
                fill="url(#attackGrad)"
                strokeWidth={2}
                name="Attack Count"
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <div className="space-y-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-card rounded-xl p-5"
          >
            <h3 className="text-sm font-semibold mb-3">Distribution</h3>
            <ResponsiveContainer width="100%" height={160}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(222, 41%, 9%)",
                    border: "1px solid hsl(222, 30%, 18%)",
                    borderRadius: "8px",
                    fontSize: 12,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            <div className="flex justify-center gap-4 text-xs">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-success" />
                Normal
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-destructive" />
                Attack
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="glass-card rounded-xl p-5"
          >
            <h3 className="text-sm font-semibold mb-3">Summary</h3>
            <ResponsiveContainer width="100%" height={120}>
              <BarChart data={barData}>
                <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                  <Cell fill="hsl(142, 71%, 45%)" />
                  <Cell fill="hsl(0, 72%, 51%)" />
                </Bar>
                <XAxis
                  dataKey="name"
                  tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(222, 41%, 9%)",
                    border: "1px solid hsl(222, 30%, 18%)",
                    borderRadius: "8px",
                    fontSize: 12,
                  }}
                />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>
      </div>

      <ResultsTable data={records as any} />
    </div>
  );
}
