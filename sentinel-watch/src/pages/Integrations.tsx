import { motion } from 'framer-motion';
import { Puzzle, Lock, Cloud, Bot, BarChart3, Shield, Mail, Zap, Globe, Database, FileCheck, Brain } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

const integrations = [
  { icon: Shield, title: 'Real Packet Capture', desc: 'Wireshark-like integration for live packet inspection', status: 'planned' },
  { icon: BarChart3, title: 'SIEM Integration', desc: 'Connect to Splunk, ELK Stack, or Graylog', status: 'planned' },
  { icon: Cloud, title: 'Cloud Deployment', desc: 'AWS, Azure, GCP one-click deployment', status: 'planned' },
  { icon: Lock, title: 'Authentication & RBAC', desc: 'Login/signup with role-based access control', status: 'planned' },
  { icon: Mail, title: 'Notification System', desc: 'Email, SMS, and push notification alerts', status: 'planned' },
  { icon: Brain, title: 'Explainable AI', desc: 'SHAP values and feature importance visualization', status: 'in-progress' },
  { icon: Zap, title: 'Anomaly Scoring', desc: 'Confidence levels and severity scoring', status: 'in-progress' },
  { icon: Globe, title: 'Threat Intelligence', desc: 'Integration with threat intelligence feeds', status: 'planned' },
  { icon: Database, title: 'Database Analytics', desc: 'Advanced analytics dashboards', status: 'planned' },
  { icon: FileCheck, title: 'Audit & Compliance', desc: 'Audit logs and compliance tracking', status: 'planned' },
  { icon: Zap, title: 'MLOps Pipeline', desc: 'Automated model retraining and versioning', status: 'planned' },
  { icon: Bot, title: 'GenAI Assistant', desc: 'Chat-based AI insights and recommendations', status: 'planned' },
];

const statusColors: Record<string, string> = {
  planned: 'bg-muted text-muted-foreground',
  'in-progress': 'bg-warning/10 text-warning',
  available: 'bg-success/10 text-success',
};

export default function Integrations() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Future Integrations</h2>
        <p className="text-muted-foreground text-sm mt-1">Upcoming features and third-party integrations</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {integrations.map((item, i) => (
          <motion.div key={item.title} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="glass-card rounded-xl p-5 flex flex-col">
            <div className="flex items-start justify-between mb-3">
              <div className="p-2.5 bg-primary/10 rounded-lg"><item.icon className="h-5 w-5 text-primary" /></div>
              <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${statusColors[item.status]}`}>{item.status}</span>
            </div>
            <h3 className="font-semibold text-sm">{item.title}</h3>
            <p className="text-xs text-muted-foreground mt-1">{item.desc}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
