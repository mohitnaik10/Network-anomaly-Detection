import { motion } from "framer-motion";
import { AlertTriangle, AlertCircle, Info, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Alert } from "@/services/api";

interface AlertsPanelProps {
  alerts: Alert[];
  onAcknowledge?: (id: string) => void;
}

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

const severityConfig = {
  high: {
    icon: AlertTriangle,
    class: "border-l-destructive bg-destructive/5",
  },
  medium: {
    icon: AlertCircle,
    class: "border-l-warning bg-warning/5",
  },
  low: {
    icon: Info,
    class: "border-l-primary bg-primary/5",
  },
};

const severityBadge = {
  high: "bg-destructive/20 text-destructive",
  medium: "bg-warning/20 text-warning",
  low: "bg-primary/20 text-primary",
};

export function AlertsPanel({ alerts, onAcknowledge }: AlertsPanelProps) {
  if (alerts.length === 0) {
    return (
      <div className="glass-card rounded-lg p-6 text-center">
        <p className="text-sm text-muted-foreground">No alerts found.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {alerts.map((alert: any, i) => {
        const config = severityConfig[alert.severity] ?? severityConfig.high;
        const Icon = config.icon;

        const mapped =
          alert.status || alert.attackType
            ? {
                status: alert.status ?? "Attack",
                attackType: alert.attackType ?? "unknown",
              }
            : normalizePrediction(alert.prediction);

        return (
          <motion.div
            key={alert.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`glass-card rounded-lg p-4 border-l-4 ${config.class} ${
              alert.acknowledged ? "opacity-60" : ""
            }`}
          >
            <div className="flex items-start gap-3">
              <Icon className="h-5 w-5 mt-0.5 shrink-0" />

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-2 flex-wrap">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-semibold uppercase ${
                      severityBadge[alert.severity] ?? severityBadge.high
                    }`}
                  >
                    {alert.severity ?? "high"}
                  </span>

                  {alert.row_number !== undefined && (
                    <span className="text-xs text-muted-foreground font-mono">
                      Row {alert.row_number}
                    </span>
                  )}

                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                      mapped.status === "Attack"
                        ? "bg-red-500/10 text-red-400"
                        : "bg-green-500/10 text-green-400"
                    }`}
                  >
                    {mapped.status}
                  </span>

                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-semibold lowercase ${
                      mapped.status === "Attack"
                        ? "bg-orange-500/10 text-orange-400"
                        : "bg-muted/40 text-muted-foreground"
                    }`}
                  >
                    {mapped.attackType}
                  </span>
                </div>

                <p className="text-sm font-medium">
                  {alert.title ?? "Attack detected"}
                </p>

                <p className="text-sm text-muted-foreground mt-1 break-words">
                  {alert.message ?? "Suspicious traffic detected."}
                </p>

                <p className="text-xs text-muted-foreground mt-2">
                  {alert.timestamp
                    ? new Date(alert.timestamp).toLocaleString()
                    : "Timestamp unavailable"}
                </p>
              </div>

              {!alert.acknowledged && onAcknowledge && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onAcknowledge(String(alert.id))}
                  className="shrink-0"
                >
                  <Check className="h-4 w-4" />
                </Button>
              )}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
