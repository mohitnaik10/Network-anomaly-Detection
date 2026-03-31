import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Clock, FileText, AlertTriangle } from "lucide-react";
import { api, type HistoryRecord } from "@/services/api";

export default function History() {
  const [runs, setRuns] = useState<HistoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadHistory = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await api.getHistory();
        setRuns(data.rows);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load history");
      } finally {
        setLoading(false);
      }
    };

    loadHistory();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">
            Analysis History
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            View previous analysis results
          </p>
        </div>
        <div className="glass-card rounded-xl p-6 text-center">
          <p className="text-muted-foreground">Loading history...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Analysis History</h2>
        <p className="text-muted-foreground text-sm mt-1">
          View previous analysis results
        </p>
      </div>

      {error && (
        <div className="glass-card rounded-xl p-4">
          <p className="text-destructive text-sm">{error}</p>
        </div>
      )}

      <div className="space-y-3">
        {runs.map((run, i) => (
          <motion.div
            key={`${run.timestamp}-${run.row_number}-${i}`}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
            className="glass-card rounded-xl p-4 flex items-center justify-between"
          >
            <div className="flex items-center gap-4">
              <div className="p-2.5 bg-primary/10 rounded-lg">
                <FileText className="h-5 w-5 text-primary" />
              </div>

              <div>
                <p className="font-medium text-sm">{run.file_name}</p>
                <div className="flex flex-wrap items-center gap-3 mt-1 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {new Date(run.timestamp).toLocaleString()}
                  </span>
                  <span>Source: {run.source_type}</span>
                  <span>Row: {run.row_number}</span>
                  <span>duration: {run.duration}</span>
                  <span>src_bytes: {run.src_bytes}</span>
                  <span>dst_bytes: {run.dst_bytes}</span>
                  <span>count: {run.count}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {run.prediction === "Attack" && (
                <AlertTriangle className="h-4 w-4 text-destructive" />
              )}

              <div
                className={`px-2 py-1 rounded-full text-xs font-medium ${
                  run.prediction === "Attack"
                    ? "bg-destructive/10 text-destructive"
                    : "bg-success/10 text-success"
                }`}
              >
                {run.prediction}
              </div>
            </div>
          </motion.div>
        ))}

        {!loading && runs.length === 0 && !error && (
          <div className="glass-card rounded-xl p-6 text-center">
            <p className="text-muted-foreground">No history found yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
