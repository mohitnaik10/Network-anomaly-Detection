import { motion } from 'framer-motion';
import { FileBarChart, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

const reportTypes = [
  { title: 'Executive Summary', desc: 'High-level overview of detected anomalies and threat landscape', format: 'PDF' },
  { title: 'Detailed Analysis', desc: 'Full record-by-record analysis with confidence scores', format: 'CSV' },
  { title: 'Attack Patterns', desc: 'Categorized attack patterns with frequency analysis', format: 'XLSX' },
  { title: 'Network Health', desc: 'Overall network health metrics and baseline comparisons', format: 'JSON' },
];

export default function Reports() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Reports</h2>
        <p className="text-muted-foreground text-sm mt-1">Generate and export analysis reports</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {reportTypes.map((report, i) => (
          <motion.div key={report.title} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="glass-card rounded-xl p-5 flex flex-col">
            <div className="flex items-start gap-3 mb-4">
              <div className="p-2.5 bg-primary/10 rounded-lg"><FileBarChart className="h-5 w-5 text-primary" /></div>
              <div>
                <h3 className="font-semibold text-sm">{report.title}</h3>
                <p className="text-xs text-muted-foreground mt-1">{report.desc}</p>
              </div>
            </div>
            <div className="mt-auto flex items-center justify-between">
              <span className="text-xs bg-secondary px-2 py-1 rounded font-mono">{report.format}</span>
              <Button variant="outline" size="sm" className="gap-1.5"><Download className="h-3.5 w-3.5" /> Export</Button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
