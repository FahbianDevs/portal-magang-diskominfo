import { useState, useEffect } from "react";
import {
  FileText,
  Clock,
  CheckCircle2,
  AlertCircle,
  Eye,
  Download,
  Search,
  Filter,
  MessageSquare,
  Check,
  X,
  User,
  Building2,
  Calendar,
} from "lucide-react";
import api from "../../services/api";
import { useToast } from "../../components/Toast";

export default function AdminProgressPage() {
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState("semua");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal Verifikasi / Catatan
  const [actionModal, setActionModal] = useState({
    open: false,
    item: null,
    status: "",
    catatan_admin: "",
  });
  const [processing, setProcessing] = useState(false);

  const fetchProgress = async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/progress");
      setItems(res.data?.data || []);
    } catch {
      toast("Gagal memuat data dokumentasi progress PKL", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProgress();
  }, []);

  const handlePreviewFile = (fileUrl) => {
    if (!fileUrl) {
      toast("URL file tidak ditemukan.", "error");
      return;
    }
    window.open(fileUrl, "_blank");
  };

  const handleDownloadFile = async (fileUrl, fileName) => {
    try {
      toast("Mengunduh dokumen...", "info");
      const res = await api.get(fileUrl, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", fileName || "progress_pkl");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast("Berhasil mengunduh dokumen", "success");
    } catch {
      toast("Gagal mengunduh dokumen.", "error");
    }
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!actionModal.item) return;
    setProcessing(true);
    try {
      await api.put(`/admin/progress/${actionModal.item.id}/status`, {
        status: actionModal.status,
        catatan_admin: actionModal.catatan_admin,
      });
      toast(
        `Status laporan progress diperbarui menjadi "${actionModal.status}"`,
        "success",
      );
      setActionModal({
        open: false,
        item: null,
        status: "",
        catatan_admin: "",
      });
      fetchProgress();
    } catch (err) {
      toast(
        err.response?.data?.message || "Gagal memperbarui status.",
        "error",
      );
    } finally {
      setProcessing(false);
    }
  };

  const filteredItems = items.filter((item) => {
    const matchesStatus =
      filterStatus === "semua" ? true : item.status === filterStatus;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      (item.title || "").toLowerCase().includes(q) ||
      (item.description || "").toLowerCase().includes(q) ||
      (item.user?.nama_lengkap || "").toLowerCase().includes(q) ||
      (item.user?.email || "").toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-8 pb-12">
      {/* Page Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Pantau Laporan & Dokumentasi Progress PKL
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Verifikasi laporan kegiatan harian/mingguan dan unggahan foto/PDF
            dari seluruh pemohon magang.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 font-bold text-xs border border-blue-200/60">
            {items.length} Laporan Masuk
          </span>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search
            size={16}
            className="absolute left-3.5 top-3 text-slate-400"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari judul, pemohon, deskripsi..."
            className="w-full pl-10 pr-4 py-2 text-xs rounded-xl border border-slate-200/80 bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter size={15} className="text-slate-400" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200/80 bg-white text-xs font-semibold text-slate-700 focus:outline-none"
          >
            <option value="semua">Semua Status</option>
            <option value="menunggu_verifikasi">Menunggu Verifikasi</option>
            <option value="disetujui">Disetujui</option>
            <option value="revisi">Revisi</option>
          </select>
        </div>
      </div>

      {/* Laporan Progress List */}
      <div className="space-y-4">
        {loading ? (
          <div className="bg-white p-12 rounded-2xl border border-slate-200/80 text-center text-slate-500 text-sm font-semibold">
            Memuat data laporan progress...
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="bg-white p-16 rounded-2xl border border-slate-200/80 text-center">
            <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <FileText size={24} />
            </div>
            <p className="font-bold text-sm text-slate-800">
              Tidak Ada Laporan Progress Ditemukan
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Belum ada laporan kegiatan yang sesuai filter Anda saat ini.
            </p>
          </div>
        ) : (
          filteredItems.map((item) => {
            const namaPemohon =
              item.user?.nama_lengkap || item.user?.email || "Pemohon PKL";
            const bidang = item.bidang || "Bidang Diskominfo";

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-xs hover:shadow-sm transition-all"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-3 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-bold text-[11px] border border-blue-200/60 flex items-center gap-1">
                        <User size={12} />
                        <span>{namaPemohon}</span>
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-semibold text-[11px] flex items-center gap-1">
                        <Building2 size={12} />
                        <span>{bidang}</span>
                      </span>
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Calendar size={13} />
                        <span>
                          {item.tanggal_kegiatan ||
                            item.created_at?.slice(0, 10)}
                        </span>
                      </span>
                    </div>

                    <div>
                      <h4 className="font-extrabold text-base text-slate-900">
                        {item.title}
                      </h4>
                      <p className="text-xs text-slate-600 mt-1 leading-relaxed whitespace-pre-line">
                        {item.description}
                      </p>
                    </div>

                    {/* File Lampiran */}
                    {item.file_url && (
                      <div className="inline-flex items-center gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
                        <FileText size={18} className="text-blue-600" />
                        <div className="text-xs font-semibold text-slate-800">
                          {item.original_name} (
                          {item.file_type?.toUpperCase() || "FILE"})
                        </div>
                        <div className="flex items-center gap-1.5 ml-2">
                          <button
                            type="button"
                            aria-label="Tutup dialog"
                            onClick={() => handlePreviewFile(item.file_url)}
                            className="p-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 transition-colors"
                            title="Pratinjau file"
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleDownloadFile(
                                item.file_url,
                                item.original_name,
                              )
                            }
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                            title="Unduh file"
                          >
                            <Download size={14} />
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Status & Catatan Admin */}
                    {item.catatan_admin && (
                      <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/70 text-xs text-amber-900">
                        <span className="font-bold">Catatan Admin: </span>
                        <span>{item.catatan_admin}</span>
                      </div>
                    )}
                  </div>

                  {/* Actions & Status Badge */}
                  <div className="flex flex-col items-end gap-3 shrink-0">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-bold border ${
                        item.status === "disetujui"
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : item.status === "revisi"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-blue-50 text-blue-700 border-blue-200"
                      }`}
                    >
                      {item.status === "disetujui"
                        ? "Disetujui"
                        : item.status === "revisi"
                          ? "Revisi"
                          : "Menunggu Verifikasi"}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setActionModal({
                            open: true,
                            item,
                            status: "disetujui",
                            catatan_admin:
                              item.catatan_admin || "Kegiatan disetujui.",
                          })
                        }
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs inline-flex items-center gap-1 transition-all"
                      >
                        <Check size={14} />
                        <span>Setujui</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setActionModal({
                            open: true,
                            item,
                            status: "revisi",
                            catatan_admin:
                              item.catatan_admin ||
                              "Mohon berikan detail foto/laporan yang lebih jelas.",
                          })
                        }
                        className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs inline-flex items-center gap-1 transition-all"
                      >
                        <AlertCircle size={14} />
                        <span>Revisi</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal Beri Catatan / Verifikasi */}
      {actionModal.open && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-xl border border-slate-200/80">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-extrabold text-base text-slate-900">
                {actionModal.status === "disetujui"
                  ? "Setujui Laporan Progress"
                  : "Minta Revisi Laporan"}
              </h3>
              <button
                type="button"
                onClick={() =>
                  setActionModal({
                    open: false,
                    item: null,
                    status: "",
                    catatan_admin: "",
                  })
                }
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleUpdateStatus} className="space-y-4">
              <div>
                <label
                  htmlFor="progress-status-note"
                  className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2"
                >
                  Catatan untuk Pemohon
                </label>
                <textarea
                  id="progress-status-note"
                  rows="3"
                  value={actionModal.catatan_admin}
                  onChange={(e) =>
                    setActionModal({
                      ...actionModal,
                      catatan_admin: e.target.value,
                    })
                  }
                  placeholder="Tambahkan catatan untuk pemohon (opsional)..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() =>
                    setActionModal({
                      open: false,
                      item: null,
                      status: "",
                      catatan_admin: "",
                    })
                  }
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={processing}
                  className={`px-5 py-2 rounded-xl text-white font-bold text-xs shadow-xs ${
                    actionModal.status === "disetujui"
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "bg-amber-500 hover:bg-amber-600"
                  }`}
                >
                  {processing ? "Menyimpan..." : "Simpan Status"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
