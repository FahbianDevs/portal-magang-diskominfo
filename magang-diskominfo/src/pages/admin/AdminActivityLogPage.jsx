import { useEffect, useState } from "react";
import { Activity, Search } from "lucide-react";
import api from "../../services/api";
import { useToast } from "../../components/Toast";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "../../components/DataState";

export default function AdminActivityLogPage() {
  const { toast } = useToast();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [action, setAction] = useState("");

  const fetchLogs = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/activity-logs", {
        params: { per_page: 30, action: action || undefined },
      });
      setLogs(res.data?.data || []);
    } catch (err) {
      setError(err.response?.data?.message || "Gagal memuat activity log.");
      toast(
        err.response?.data?.message || "Gagal memuat activity log.",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [action]);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Activity Log
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Riwayat aktivitas administratif pada portal.
          </p>
        </div>
        <div className="relative">
          <Search size={15} className="absolute left-3 top-3 text-slate-400" />
          <input
            value={action}
            onChange={(event) => setAction(event.target.value)}
            onKeyDown={(event) => event.key === "Enter" && fetchLogs()}
            placeholder="Filter action..."
            className="pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs"
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        {loading ? (
          <LoadingState label="Memuat activity log..." />
        ) : error ? (
          <ErrorState
            title="Gagal memuat activity log"
            description={error}
            onRetry={fetchLogs}
          />
        ) : logs.length === 0 ? (
          <EmptyState
            title="Belum ada aktivitas tercatat"
            description="Aktivitas administratif akan muncul setelah ada tindakan pada portal."
          />
        ) : (
          <div className="divide-y divide-slate-100">
            {logs.map((log) => (
              <div key={log.id} className="p-5 flex gap-4">
                <div className="w-9 h-9 shrink-0 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Activity size={16} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <p className="text-sm font-bold text-slate-900">
                      {log.description}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      {log.created_at
                        ? new Date(log.created_at).toLocaleString("id-ID")
                        : "-"}
                    </p>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {log.action}
                    {log.user?.email ? ` - ${log.user.email}` : ""}
                    {log.ip_address ? ` - ${log.ip_address}` : ""}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
