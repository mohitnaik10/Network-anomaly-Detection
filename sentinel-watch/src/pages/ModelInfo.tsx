import { motion } from "framer-motion";
import { Brain, Cpu, BarChart3, Target, Layers } from "lucide-react";

const specs = [
  { icon: Brain, label: "Model Type", value: "Random Forest Classifier" },
  { icon: Cpu, label: "Training Dataset", value: "KDD Cup 99 / NSL-KDD" },
  { icon: BarChart3, label: "Accuracy", value: "97.8%" },
  { icon: Target, label: "Precision", value: "96.5%" },
  {
    icon: Layers,
    label: "Features Used",
    value: "",
  },
];

const featureList = [
  "duration",
  "src_bytes",
  "dst_bytes",
  "count",
  "protocol_type",
  "service",
  "flag",
  "srv_count",
  "same_srv_rate",
  "dst_host_count",
];

const features = [
  { name: "duration", desc: "Connection duration in seconds", importance: 82 },
  {
    name: "src_bytes",
    desc: "Bytes sent from source to destination",
    importance: 95,
  },
  {
    name: "dst_bytes",
    desc: "Bytes sent from destination to source",
    importance: 78,
  },
  { name: "count", desc: "Number of connections to same host", importance: 91 },
  {
    name: "protocol_type",
    desc: "Protocol used (TCP/UDP/ICMP)",
    importance: 74,
  },
  { name: "service", desc: "Service type (HTTP, FTP, DNS)", importance: 80 },
  { name: "flag", desc: "Connection status flag", importance: 76 },
  { name: "srv_count", desc: "Connections to same service", importance: 84 },
  {
    name: "same_srv_rate",
    desc: "Rate of same service connections",
    importance: 79,
  },
  {
    name: "dst_host_count",
    desc: "Connections to same destination host",
    importance: 88,
  },
];

export default function ModelInfo() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Model Information</h2>
        <p className="text-muted-foreground text-sm mt-1">
          ML model specifications and performance metrics
        </p>
      </div>

      {/* TOP CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {specs.map((spec, i) => (
          <motion.div
            key={spec.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="glass-card rounded-xl p-4 flex items-center gap-3"
          >
            <div className="p-2.5 bg-primary/10 rounded-lg">
              <spec.icon className="h-5 w-5 text-primary" />
            </div>

            <div>
              <p className="text-xs text-muted-foreground">{spec.label}</p>

              {spec.label === "Features Used" ? (
                <div className="flex flex-wrap gap-2 mt-1">
                  {featureList.map((f) => (
                    <span
                      key={f}
                      className="px-2 py-1 text-xs rounded-md bg-primary/10 text-primary font-medium"
                    >
                      {f}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="font-semibold text-sm break-words">
                  {spec.value}
                </p>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {/* FEATURE IMPORTANCE */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="glass-card rounded-xl p-5"
      >
        <h3 className="font-semibold text-sm mb-4">Feature Importance</h3>

        <div className="space-y-4">
          {features.map((f) => (
            <div key={f.name}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-mono">{f.name}</span>
                <span className="text-xs text-muted-foreground">
                  {f.importance}%
                </span>
              </div>

              <div className="h-2 bg-secondary rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${f.importance}%` }}
                  transition={{ duration: 1, delay: 0.2 }}
                  className="h-full rounded-full gradient-primary"
                />
              </div>

              <p className="text-xs text-muted-foreground mt-0.5">{f.desc}</p>
            </div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
