import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Activity, Shield, AlertTriangle, TrendingUp } from "lucide-react";
import { FileUpload } from "@/components/FileUpload";
import { ResultsTable } from "@/components/ResultsTable";
import { StatCard } from "@/components/StatCard";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { api, type NetworkRecord, type Summary } from "@/services/api";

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

export default function UploadAnalysis() {
  const [results, setResults] = useState<NetworkRecord[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (file: File) => {
    try {
      setProcessing(true);
      setError("");

      const data = await api.predict(file);
      setResults(data.rows ?? []);
      setSummary(data.summary ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setProcessing(false);
    }
  };

  const normalizedResults: DisplayRecord[] = useMemo(() => {
    return results.map((row) => {
      const mapped = normalizePrediction((row as any).prediction);
      return {
        ...row,
        status: mapped.status,
        attackType: mapped.attackType,
      };
    });
  }, [results]);

  const computedSummary = useMemo(() => {
    const normal = normalizedResults.filter(
      (r) => r.status === "Normal",
    ).length;
    const attack = normalizedResults.filter(
      (r) => r.status === "Attack",
    ).length;

    return {
      total: normalizedResults.length,
      normal,
      attack,
    };
  }, [normalizedResults]);

  const chartData = useMemo(() => {
    return normalizedResults.map((row, index) => ({
      time: `#${index + 1}`,
      normal: row.status === "Normal" ? 1 : 0,
      attacks: row.status === "Attack" ? 1 : 0,
    }));
  }, [normalizedResults]);

  const finalSummary = summary
    ? {
        total: computedSummary.total || summary.total || 0,
        normal: computedSummary.normal,
        attack: computedSummary.attack,
      }
    : computedSummary;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Upload Analysis</h2>
        <p className="text-muted-foreground text-sm mt-1">
          Upload network data files for anomaly detection
        </p>
      </div>

      <FileUpload onFileSelected={handleFile} isProcessing={processing} />

      {error && (
        <div className="glass-card rounded-xl p-4">
          <p className="text-destructive text-sm">{error}</p>
        </div>
      )}

      {normalizedResults.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard
              title="Total"
              value={finalSummary.total}
              icon={Activity}
            />
            <StatCard
              title="Normal"
              value={finalSummary.normal}
              icon={Shield}
              variant="success"
            />
            <StatCard
              title="Attacks"
              value={finalSummary.attack}
              icon={AlertTriangle}
              variant="danger"
            />
          </div>

          <div className="glass-card rounded-xl p-5">
            <h3 className="text-sm font-semibold mb-4 flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-primary" />
              Upload Trend
            </h3>

            <ResponsiveContainer width="100%" height={260}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="uploadNormal" x1="0" y1="0" x2="0" y2="1">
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
                  <linearGradient id="uploadAttack" x1="0" y1="0" x2="0" y2="1">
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
                  fill="url(#uploadNormal)"
                  strokeWidth={2}
                />
                <Area
                  type="monotone"
                  dataKey="attacks"
                  stroke="hsl(0, 72%, 51%)"
                  fill="url(#uploadAttack)"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <ResultsTable data={normalizedResults as any} />
        </motion.div>
      )}
    </div>
  );
}
