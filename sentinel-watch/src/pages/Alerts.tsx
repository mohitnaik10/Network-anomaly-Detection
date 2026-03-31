import { useEffect, useState } from "react";
import { AlertsPanel } from "@/components/AlertsPanel";
import { api, type Alert } from "@/services/api";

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

export default function Alerts() {
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadAlerts = async () => {
      try {
        setError("");

        const backendAlerts = await api.getAlerts();

        if (Array.isArray(backendAlerts) && backendAlerts.length > 0) {
          const normalizedBackend = backendAlerts.map(
            (alert: any, index: number) => {
              const mapped = normalizePrediction(
                alert.attackType || alert.prediction || alert.label || "attack",
              );

              return {
                ...alert,
                id: String(alert.id ?? index + 1),
                row_number: alert.row_number ?? index + 1,
                title: alert.title ?? "Attack detected",
                message: alert.message ?? `Attack type: ${mapped.attackType}`,
                severity: alert.severity ?? "high",
                acknowledged: Boolean(alert.acknowledged),
                timestamp: alert.timestamp ?? new Date().toLocaleString(),
                status: mapped.status,
                attackType: mapped.attackType,
                prediction: mapped.status,
              };
            },
          );

          setAlerts(normalizedBackend);
          return;
        }

        const demo = await api.demo();
        const fallbackAlerts = (demo.rows ?? [])
          .map((row: any, index: number) => {
            const mapped = normalizePrediction(row.prediction);

            if (mapped.status !== "Attack") return null;

            return {
              id: String(index + 1),
              row_number: row.row_number ?? index + 1,
              title: "Attack detected",
              message: `Type: ${mapped.attackType} | Src: ${row.src_bytes} | Dst: ${row.dst_bytes} | Count: ${row.count}`,
              severity: "high",
              acknowledged: false,
              timestamp:
                row.timestamp ?? row.time ?? new Date().toLocaleString(),
              status: "Attack",
              attackType: mapped.attackType,
              prediction: "Attack",
              raw: row,
            };
          })
          .filter(Boolean) as Alert[];

        setAlerts(fallbackAlerts);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load alerts");
      }
    };

    loadAlerts();
  }, []);

  const handleAck = (id: string) => {
    setAlerts((prev) =>
      prev.map((alert: any) =>
        String(alert.id) === String(id)
          ? { ...alert, acknowledged: true }
          : alert,
      ),
    );
  };

  const active = alerts.filter((alert: any) => !alert.acknowledged).length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Alerts</h2>
        <p className="text-muted-foreground text-sm mt-1">
          {active} active alerts requiring attention
        </p>
      </div>

      {error && (
        <div className="glass-card rounded-xl p-4">
          <p className="text-destructive text-sm">{error}</p>
        </div>
      )}

      <AlertsPanel alerts={alerts} onAcknowledge={handleAck} />
    </div>
  );
}
