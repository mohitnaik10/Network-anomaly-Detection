import { motion } from 'framer-motion';
import { Settings as SettingsIcon, Bell, Shield, Database, Palette } from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

const settingsGroups = [
  {
    title: 'Notifications', icon: Bell,
    items: [
      { label: 'Email alerts for critical threats', key: 'email', default: true },
      { label: 'Push notifications', key: 'push', default: false },
      { label: 'SMS alerts', key: 'sms', default: false },
    ],
  },
  {
    title: 'Security', icon: Shield,
    items: [
      { label: 'Auto-quarantine suspicious traffic', key: 'quarantine', default: true },
      { label: 'Enable audit logging', key: 'audit', default: true },
      { label: 'Two-factor authentication', key: '2fa', default: false },
    ],
  },
  {
    title: 'Data', icon: Database,
    items: [
      { label: 'Auto-archive after 30 days', key: 'archive', default: true },
      { label: 'Retain raw packet data', key: 'rawdata', default: false },
    ],
  },
];

export default function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
        <p className="text-muted-foreground text-sm mt-1">Configure system preferences</p>
      </div>

      <div className="space-y-4">
        {settingsGroups.map((group, gi) => (
          <motion.div key={group.title} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: gi * 0.1 }} className="glass-card rounded-xl p-5">
            <h3 className="font-semibold text-sm flex items-center gap-2 mb-4">
              <group.icon className="h-4 w-4 text-primary" />{group.title}
            </h3>
            <div className="space-y-4">
              {group.items.map(item => (
                <div key={item.key} className="flex items-center justify-between">
                  <Label className="text-sm text-muted-foreground">{item.label}</Label>
                  <Switch defaultChecked={item.default} />
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
