export type PredictionLabel = string;

export interface NetworkRecord {
  row_number: number;
  duration: number;
  src_bytes: number;
  dst_bytes: number;
  count: number;
  protocol_type: string;
  service: string;
  flag: string;
  srv_count: number;
  same_srv_rate: number;
  dst_host_count: number;
  prediction: string;
  timestamp?: string;
  time?: string;
}

export type Summary = {
  total: number;
  normal: number;
  attack: number;
};

export type AnalysisResponse = {
  source: string;
  file_name?: string;
  summary: Summary;
  rows: NetworkRecord[];
};

export type HistoryRecord = {
  timestamp: string;
  source_type: string;
  file_name: string;
  row_number: number;
  duration: number;
  src_bytes: number;
  dst_bytes: number;
  count: number;
  prediction: string;
};

export type HistoryResponse = {
  total: number;
  rows: HistoryRecord[];
};

export type Alert = {
  id: string;
  title: string;
  severity: "low" | "medium" | "high";
  timestamp: string;
  message: string;
  prediction: string;
  row_number: number;
  acknowledged: boolean;
  status?: "Normal" | "Attack";
  attackType?: string;
};

const API_BASE = "http://127.0.0.1:5000";

async function handleResponse<T>(response: Response): Promise<T> {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong");
  }

  return data as T;
}

function normalizePrediction(value: unknown) {
  const raw = String(value ?? "")
    .trim()
    .toLowerCase();

  if (raw === "normal") {
    return {
      status: "Normal" as const,
      attackType: "-",
      isAttack: false,
    };
  }

  return {
    status: "Attack" as const,
    attackType: raw || "unknown",
    isAttack: true,
  };
}

function getSeverity(row: { count: number; src_bytes: number }) {
  if (row.count >= 30 || row.src_bytes >= 900) return "high";
  if (row.count >= 10 || row.src_bytes >= 300) return "medium";
  return "low";
}

function mapRowsToAlerts(rows: NetworkRecord[]): Alert[] {
  return rows
    .map((row, index) => {
      const mapped = normalizePrediction(row.prediction);

      if (!mapped.isAttack) return null;

      return {
        id: `alert-${row.row_number}-${index}`,
        title: "Network Anomaly Detected",
        severity: getSeverity(row),
        timestamp: row.timestamp ?? row.time ?? new Date().toLocaleString(),
        message: `Attack type: ${mapped.attackType} | Row ${row.row_number} | duration=${row.duration}, src_bytes=${row.src_bytes}, dst_bytes=${row.dst_bytes}, count=${row.count}`,
        prediction: "Attack",
        row_number: row.row_number,
        acknowledged: false,
        status: "Attack",
        attackType: mapped.attackType,
      };
    })
    .filter(Boolean) as Alert[];
}

export const api = {
  async predict(file: File): Promise<AnalysisResponse> {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${API_BASE}/predict`, {
      method: "POST",
      body: formData,
    });

    return handleResponse<AnalysisResponse>(response);
  },

  async demo(): Promise<AnalysisResponse> {
    const response = await fetch(`${API_BASE}/demo`);
    return handleResponse<AnalysisResponse>(response);
  },

  async liveStream(): Promise<AnalysisResponse> {
    const response = await fetch(`${API_BASE}/live`);
    return handleResponse<AnalysisResponse>(response);
  },

  async getHistory(): Promise<HistoryResponse> {
    const response = await fetch(`${API_BASE}/history`);
    return handleResponse<HistoryResponse>(response);
  },

  async getAlerts(): Promise<Alert[]> {
    const response = await fetch(`${API_BASE}/history`);
    const data = await handleResponse<HistoryResponse>(response);

    return data.rows
      .map((row, index) => {
        const mapped = normalizePrediction(row.prediction);

        if (!mapped.isAttack) return null;

        return {
          id: `history-alert-${row.row_number}-${index}`,
          title: "Historical Network Anomaly",
          severity: getSeverity(row),
          timestamp: row.timestamp,
          message: `Attack type: ${mapped.attackType} | Found in ${row.file_name} at row ${row.row_number}`,
          prediction: "Attack",
          row_number: row.row_number,
          acknowledged: false,
          status: "Attack",
          attackType: mapped.attackType,
        };
      })
      .filter(Boolean) as Alert[];
  },

  async getTimeSeries(points = 30) {
    const response = await fetch(`${API_BASE}/history`);
    const data = await handleResponse<HistoryResponse>(response);

    const recentRows = data.rows.slice(0, points).reverse();

    return recentRows.map((row, index) => {
      const mapped = normalizePrediction(row.prediction);

      return {
        index: index + 1,
        time: row.timestamp,
        duration: row.duration,
        src_bytes: row.src_bytes,
        dst_bytes: row.dst_bytes,
        count: row.count,
        prediction: row.prediction,
        status: mapped.status,
        attackType: mapped.attackType,
        normal: mapped.status === "Normal" ? 1 : 0,
        attacks: mapped.status === "Attack" ? 1 : 0,
      };
    });
  },

  async checkHealth(): Promise<boolean> {
    try {
      const response = await fetch(`${API_BASE}/`);
      const data = await handleResponse<{ status: string; message: string }>(
        response,
      );
      return data.status === "success";
    } catch {
      return false;
    }
  },

  mapRowsToAlerts,
};
