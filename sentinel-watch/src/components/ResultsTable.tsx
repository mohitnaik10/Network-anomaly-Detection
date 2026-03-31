import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Search, ChevronLeft, ChevronRight, ArrowUpDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { NetworkRecord } from "@/services/api";

interface ResultsTableProps {
  data: NetworkRecord[];
  pageSize?: number;
}

type DisplayStatus = {
  status: "Normal" | "Attack";
  attackType: string;
};

const normalizePrediction = (value: unknown): DisplayStatus => {
  const raw = String(value ?? "")
    .trim()
    .toLowerCase();

  if (raw === "normal") {
    return {
      status: "Normal",
      attackType: "-",
    };
  }

  return {
    status: "Attack",
    attackType: raw || "unknown",
  };
};

export function ResultsTable({ data, pageSize = 15 }: ResultsTableProps) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [sortKey, setSortKey] = useState<keyof NetworkRecord>("row_number");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const filtered = useMemo(() => {
    const searchLower = search.toLowerCase();

    const result = data.filter((r: any) => {
      const mapped = r.status
        ? {
            status: r.status,
            attackType: r.attackType ?? "-",
          }
        : normalizePrediction(r.prediction);

      return (
        String(r.row_number ?? "").includes(search) ||
        String(r.duration ?? "").includes(search) ||
        String(r.src_bytes ?? "").includes(search) ||
        String(r.dst_bytes ?? "").includes(search) ||
        String(r.count ?? "").includes(search) ||
        String(r.protocol_type ?? "")
          .toLowerCase()
          .includes(searchLower) ||
        String(r.service ?? "")
          .toLowerCase()
          .includes(searchLower) ||
        String(r.flag ?? "")
          .toLowerCase()
          .includes(searchLower) ||
        String(r.srv_count ?? "").includes(search) ||
        String(r.same_srv_rate ?? "").includes(search) ||
        String(r.dst_host_count ?? "").includes(search) ||
        String(r.prediction ?? "")
          .toLowerCase()
          .includes(searchLower) ||
        String(mapped.status).toLowerCase().includes(searchLower) ||
        String(mapped.attackType).toLowerCase().includes(searchLower)
      );
    });

    result.sort((a: any, b: any) => {
      const av = a[sortKey] as string | number;
      const bv = b[sortKey] as string | number;

      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });

    return result;
  }, [data, search, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paged = filtered.slice(page * pageSize, (page + 1) * pageSize);

  const toggleSort = (key: keyof NetworkRecord) => {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
    setPage(0);
  };

  const columns: {
    key?: keyof NetworkRecord;
    label: string;
    sortable?: boolean;
  }[] = [
    { key: "row_number", label: "#", sortable: true },
    { key: "duration", label: "Duration", sortable: true },
    { key: "src_bytes", label: "Src Bytes", sortable: true },
    { key: "dst_bytes", label: "Dst Bytes", sortable: true },
    { key: "count", label: "Count", sortable: true },
    { key: "protocol_type", label: "Protocol", sortable: true },
    { key: "service", label: "Service", sortable: true },
    { key: "flag", label: "Flag", sortable: true },
    { label: "Status", sortable: false },
    { label: "Attack Type", sortable: false },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="glass-card rounded-xl overflow-hidden"
    >
      <div className="p-4 border-b border-border/50 flex items-center gap-3">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search records..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(0);
          }}
          className="bg-secondary/50 border-border/50 max-w-sm"
        />
        <span className="text-xs text-muted-foreground ml-auto">
          {filtered.length} records
        </span>
      </div>

      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border/50 bg-secondary/30">
              {columns.map((col, index) => (
                <th
                  key={`${col.label}-${index}`}
                  className={`px-4 py-3 text-left font-medium text-muted-foreground ${
                    col.sortable
                      ? "cursor-pointer hover:text-foreground transition-colors"
                      : ""
                  }`}
                  onClick={() => {
                    if (col.sortable && col.key) toggleSort(col.key);
                  }}
                >
                  <span className="flex items-center gap-1">
                    {col.label}
                    {col.sortable && <ArrowUpDown className="h-3 w-3" />}
                  </span>
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {paged.map((row: any, index) => {
              const mapped = row.status
                ? {
                    status: row.status,
                    attackType: row.attackType ?? "-",
                  }
                : normalizePrediction(row.prediction);

              return (
                <tr
                  key={`${row.row_number ?? "row"}-${index}`}
                  className={`border-b border-border/30 transition-colors ${
                    mapped.status === "Attack"
                      ? "bg-red-500/5 hover:bg-red-500/10"
                      : "hover:bg-secondary/30"
                  }`}
                >
                  <td className="px-4 py-2.5 font-mono text-xs">
                    {row.row_number}
                  </td>
                  <td className="px-4 py-2.5 font-mono">{row.duration}</td>
                  <td className="px-4 py-2.5 font-mono">
                    {Number(row.src_bytes ?? 0).toLocaleString()}
                  </td>
                  <td className="px-4 py-2.5 font-mono">
                    {Number(row.dst_bytes ?? 0).toLocaleString()}
                  </td>
                  <td className="px-4 py-2.5 font-mono">{row.count}</td>
                  <td className="px-4 py-2.5 font-mono">
                    {row.protocol_type ?? "-"}
                  </td>
                  <td className="px-4 py-2.5 font-mono">
                    {row.service ?? "-"}
                  </td>
                  <td className="px-4 py-2.5 font-mono">{row.flag ?? "-"}</td>

                  <td className="px-4 py-2.5">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        mapped.status === "Attack"
                          ? "bg-red-500/10 text-red-400"
                          : "bg-green-500/10 text-green-400"
                      }`}
                    >
                      {mapped.status}
                    </span>
                  </td>

                  <td className="px-4 py-2.5">
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold lowercase ${
                        mapped.status === "Attack"
                          ? "bg-orange-500/10 text-orange-400"
                          : "bg-muted/40 text-muted-foreground"
                      }`}
                    >
                      {mapped.attackType}
                    </span>
                  </td>
                </tr>
              );
            })}

            {paged.length === 0 && (
              <tr>
                <td
                  colSpan={columns.length}
                  className="px-4 py-8 text-center text-muted-foreground"
                >
                  No records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="p-3 border-t border-border/50 flex items-center justify-between">
        <span className="text-xs text-muted-foreground">
          Page {page + 1} of {totalPages}
        </span>

        <div className="flex gap-1">
          <Button
            variant="ghost"
            size="sm"
            disabled={page === 0}
            onClick={() => setPage((p) => p - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            disabled={page >= totalPages - 1}
            onClick={() => setPage((p) => p + 1)}
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
