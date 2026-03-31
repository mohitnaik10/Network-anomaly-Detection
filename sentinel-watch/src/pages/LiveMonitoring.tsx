import { useEffect, useState, useRef, useMemo } from "react";
import { motion } from "framer-motion";
import {
  Radio,
  Pause,
  Play,
  Activity,
  Shield,
  AlertTriangle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/StatCard";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { api, type NetworkRecord } from "@/services/api";

type ChartPoint = {
  time: string;
  normal: number;
  attacks: number;
};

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

export default function LiveMonitoring() {
  const [running, setRunning] = useState(false);
  const [records, setRecords] = useState<DisplayRecord[]>([]);
  const [chartData, setChartData] = useState<ChartPoint[]>([]);
  const [error, setError] = useState("");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!running) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    const fetchLiveData = async () => {
      try {
        setError("");
        const response = await api.liveStream();
        const batch: NetworkRecord[] = response.rows ?? [];

        const normalizedBatch: DisplayRecord[] = batch.map((row) => {
          const mapped = normalizePrediction((row as any).prediction);
          return {
            ...row,
            status: mapped.status,
            attackType: mapped.attackType,
          };
        });

        setRecords((prev) => [...normalizedBatch, ...prev].slice(0, 200));

        const normal = normalizedBatch.filter(
          (r) => r.status === "Normal",
        ).length;
        const attacks = normalizedBatch.filter(
          (r) => r.status === "Attack",
        ).length;

        setChartData((prev) =>
          [
            ...prev,
            {
              time: new Date().toLocaleTimeString("en-US", {
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
              }),
              normal,
              attacks,
            },
          ].slice(-30),
        );
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to fetch live data",
        );
      }
    };

    fetchLiveData();
    intervalRef.current = setInterval(fetchLiveData, 2000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [running]);

  const stats = useMemo(() => {
    const normal = records.filter((r) => r.status === "Normal").length;
    const attacks = records.filter((r) => r.status === "Attack").length;
    return { normal, attacks };
  }, [records]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            Live Monitoring
            {running && (
              <span className="h-2.5 w-2.5 rounded-full bg-success animate-pulse" />
            )}
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            Simulated real-time network traffic analysis
          </p>
        </div>

        <Button
          onClick={() => setRunning((r) => !r)}
          variant={running ? "destructive" : "default"}
          className="gap-2"
        >
          {running ? (
            <>
              <Pause className="h-4 w-4" /> Stop
            </>
          ) : (
            <>
              <Play className="h-4 w-4" /> Start
            </>
          )}
        </Button>
      </div>

      {error && (
        <div className="glass-card rounded-xl p-4">
          <p className="text-destructive text-sm">{error}</p>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Captured"
          value={records.length}
          icon={Activity}
        />
        <StatCard
          title="Normal"
          value={stats.normal}
          icon={Shield}
          variant="success"
        />
        <StatCard
          title="Attacks"
          value={stats.attacks}
          icon={AlertTriangle}
          variant="danger"
        />
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="glass-card rounded-xl p-5"
      >
        <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
          <Radio className="h-4 w-4 text-primary" />
          Live Feed
        </h3>

        <ResponsiveContainer width="100%" height={250}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="liveNormal" x1="0" y1="0" x2="0" y2="1">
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
              <linearGradient id="liveAttack" x1="0" y1="0" x2="0" y2="1">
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

            <CartesianGrid strokeDasharray="3 3" stroke="hsl(222, 30%, 18%)" />
            <XAxis
              dataKey="time"
              tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 10 }}
            />
            <YAxis tick={{ fill: "hsl(215, 20%, 55%)", fontSize: 11 }} />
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
              fill="url(#liveNormal)"
              strokeWidth={2}
            />
            <Area
              type="monotone"
              dataKey="attacks"
              stroke="hsl(0, 72%, 51%)"
              fill="url(#liveAttack)"
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>

      {records.length > 0 && (
        <div className="glass-card rounded-xl overflow-hidden">
          <div className="p-3 border-b border-border/50 text-sm font-medium">
            Recent Packets
          </div>

          <div className="max-h-64 overflow-y-auto scrollbar-thin">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-border/50 bg-secondary/30">
                  <th className="px-3 py-2 text-left text-muted-foreground">
                    #
                  </th>
                  <th className="px-3 py-2 text-left text-muted-foreground">
                    Duration
                  </th>
                  <th className="px-3 py-2 text-left text-muted-foreground">
                    Src Bytes
                  </th>
                  <th className="px-3 py-2 text-left text-muted-foreground">
                    Dst Bytes
                  </th>
                  <th className="px-3 py-2 text-left text-muted-foreground">
                    Count
                  </th>
                  <th className="px-3 py-2 text-left text-muted-foreground">
                    Status
                  </th>
                  <th className="px-3 py-2 text-left text-muted-foreground">
                    Attack Type
                  </th>
                </tr>
              </thead>

              <tbody>
                {records.slice(0, 50).map((r, index) => (
                  <tr
                    key={`${r.row_number}-${index}`}
                    className={`border-b border-border/20 ${
                      r.status === "Attack" ? "bg-destructive/5" : ""
                    }`}
                  >
                    <td className="px-3 py-1.5 font-mono">{r.row_number}</td>
                    <td className="px-3 py-1.5 font-mono">{r.duration}</td>
                    <td className="px-3 py-1.5 font-mono">
                      {Number(r.src_bytes ?? 0).toLocaleString()}
                    </td>
                    <td className="px-3 py-1.5 font-mono">
                      {Number(r.dst_bytes ?? 0).toLocaleString()}
                    </td>
                    <td className="px-3 py-1.5 font-mono">{r.count}</td>
                    <td className="px-3 py-1.5">
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                          r.status === "Attack"
                            ? "status-attack"
                            : "status-normal"
                        }`}
                      >
                        {r.status}
                      </span>
                    </td>
                    <td className="px-3 py-1.5">
                      <span
                        className={
                          r.status === "Attack"
                            ? "text-destructive font-semibold lowercase"
                            : "text-muted-foreground"
                        }
                      >
                        {r.attackType}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
