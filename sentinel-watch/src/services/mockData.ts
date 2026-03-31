export interface NetworkRecord {
  id: number;
  duration: number;
  src_bytes: number;
  dst_bytes: number;
  count: number;
  prediction: 'Normal' | 'Attack';
  timestamp: string;
  confidence: number;
}

export interface AnalysisRun {
  id: string;
  filename: string;
  timestamp: string;
  totalRecords: number;
  normalCount: number;
  attackCount: number;
  status: 'completed' | 'processing' | 'failed';
}

export interface Alert {
  id: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  message: string;
  timestamp: string;
  source: string;
  acknowledged: boolean;
}

const randomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;
const randomFloat = (min: number, max: number) => +(Math.random() * (max - min) + min).toFixed(2);

export function generateRecords(count: number): NetworkRecord[] {
  return Array.from({ length: count }, (_, i) => {
    const isAttack = Math.random() < 0.25;
    return {
      id: i + 1,
      duration: isAttack ? randomInt(0, 5) : randomInt(0, 2000),
      src_bytes: isAttack ? randomInt(10000, 500000) : randomInt(0, 5000),
      dst_bytes: isAttack ? randomInt(0, 100) : randomInt(0, 30000),
      count: isAttack ? randomInt(100, 500) : randomInt(1, 50),
      prediction: isAttack ? 'Attack' : 'Normal',
      timestamp: new Date(Date.now() - randomInt(0, 86400000)).toISOString(),
      confidence: randomFloat(0.7, 0.99),
    };
  });
}

export function generateAlerts(count: number): Alert[] {
  const severities: Alert['severity'][] = ['low', 'medium', 'high', 'critical'];
  const messages = [
    'Unusual spike in outbound traffic detected',
    'Potential DDoS attack pattern identified',
    'Suspicious port scanning activity',
    'Anomalous data exfiltration attempt',
    'Brute force login attempt detected',
    'Malware communication pattern identified',
    'DNS tunneling activity suspected',
    'Lateral movement detected in network',
  ];
  return Array.from({ length: count }, (_, i) => ({
    id: `alert-${i + 1}`,
    severity: severities[randomInt(0, 3)],
    message: messages[randomInt(0, messages.length - 1)],
    timestamp: new Date(Date.now() - randomInt(0, 3600000 * 24)).toISOString(),
    source: `192.168.${randomInt(1, 255)}.${randomInt(1, 255)}`,
    acknowledged: Math.random() > 0.6,
  }));
}

export function generateHistory(): AnalysisRun[] {
  const filenames = ['network_traffic.csv', 'capture_2024.json', 'firewall_logs.xlsx', 'ids_data.parquet', 'pcap_export.csv'];
  return Array.from({ length: 8 }, (_, i) => {
    const total = randomInt(500, 5000);
    const attacks = randomInt(50, Math.floor(total * 0.3));
    return {
      id: `run-${i + 1}`,
      filename: filenames[randomInt(0, filenames.length - 1)],
      timestamp: new Date(Date.now() - i * 86400000 * randomInt(1, 3)).toISOString(),
      totalRecords: total,
      normalCount: total - attacks,
      attackCount: attacks,
      status: i === 0 ? 'processing' : 'completed',
    };
  });
}

export function generateTimeSeriesData(points: number) {
  return Array.from({ length: points }, (_, i) => {
    const time = new Date(Date.now() - (points - i) * 60000);
    return {
      time: time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
      normal: randomInt(50, 200),
      attacks: randomInt(0, 40),
      total: 0,
    };
  }).map(d => ({ ...d, total: d.normal + d.attacks }));
}
