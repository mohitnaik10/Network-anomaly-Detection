import { useState } from "react";
import { motion } from "framer-motion";
import { Play, Database, Activity, Shield, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ResultsTable } from "@/components/ResultsTable";
import { StatCard } from "@/components/StatCard";
import { api, type NetworkRecord, type Summary } from "@/services/api";

export default function DemoMode() {
  const [results, setResults] = useState<NetworkRecord[]>([]);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const runDemo = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await api.demo();
      setResults(data.rows);
      setSummary(data.summary);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to run demo");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Demo Mode</h2>
        <p className="text-muted-foreground text-sm mt-1">
          Run analysis on a preloaded sample dataset
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-xl p-8 text-center"
      >
        <Database className="h-16 w-16 mx-auto text-primary mb-4" />
        <h3 className="text-xl font-semibold mb-2">Sample Dataset Ready</h3>
        <p className="text-muted-foreground text-sm mb-6 max-w-md mx-auto">
          Run the anomaly detection model on a preloaded dataset to see the
          system in action.
        </p>

        <Button
          onClick={runDemo}
          disabled={loading}
          size="lg"
          className="gap-2"
        >
          <Play className="h-4 w-4" />
          {loading ? "Processing..." : "Run Demo Analysis"}
        </Button>

        {error && <p className="text-destructive text-sm mt-4">{error}</p>}
      </motion.div>

      {summary && results.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard title="Total" value={summary.total} icon={Activity} />
            <StatCard
              title="Normal"
              value={summary.normal}
              icon={Shield}
              variant="success"
            />
            <StatCard
              title="Attacks"
              value={summary.attack}
              icon={AlertTriangle}
              variant="danger"
            />
          </div>

          <ResultsTable data={results} />
        </motion.div>
      )}
    </div>
  );
}
