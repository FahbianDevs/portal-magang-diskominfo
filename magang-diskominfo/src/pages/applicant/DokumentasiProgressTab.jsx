import { useState, useEffect } from "react";
import {
  Upload,
  FileText,
  Image as ImageIcon,
  Trash2,
  Calendar,
  MessageSquare,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Plus,
  ExternalLink,
} from "lucide-react";
import api from "../../services/api";
import { useToast } from "../../components/Toast";
import ConfirmDialog from "../../components/ConfirmDialog";

export default function DokumentasiProgressTab({
  applications,
  fetchApplications,
}) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [selectedAppId, setSelectedAppId] = useState("");
  const [docs, setDocs] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, id: null });

  // Form state
  const [formData, setFormData] = useState({
    title: "",
    activity_date: new Date().toISOString().split("T")[0],
    description: "",
    file: null,
  });

  // Filter accepted applications
  const acceptedApps = (applications || []).filter(
    (app) => ["diterima", "selesai"].includes(app.status),
  );
  const selectedApplication = acceptedApps.find(
    (app) => String(app.id) === String(selectedAppId),
  );
  const isCompleted = selectedApplication?.status === "selesai";

  useEffect(() => {
    if (acceptedApps.length > 0 && !selectedAppId) {
      setSelectedAppId(acceptedApps[0].id);
    }
    setLoading(false);
  }, [applications]);

  useEffect(() => {
    if (selectedAppId) {
      fetchProgressDocs(selectedAppId);
    }
  }, [selectedAppId]);

  const fetchProgressDocs = async (appId) => {
    setLoading(true);
    try {
      const res = await api.get(`/applications/${appId}/progress`);
      if (res.data?.success) {
        setDocs(res.data.data || []);
      }
    } catch (err) {
      console.error("Gagal mengambil dokumentasi progress:", err);
      toast("Gagal memuat dokumentasi kegiatan", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validasi ukuran max 10MB
    if (file.size > 10 * 1024 * 1024) {
      toast("Ukuran file maksimal 10 MB", "error");
      e.target.value = "";
      return;
    }

    const validTypes = [
      "image/jpeg",
      "image/png",
      "image/jpg",
      "application/pdf",
    ];
    if (!validTypes.includes(file.type)) {
      toast("File harus berupa foto (JPG/PNG) atau PDF", "error");
      e.target.value = "";
      return;
    }

    setFormData((prev) => ({ ...prev, file }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedAppId) {
      toast("Pilih pendaftaran terlebih dahulu", "error");
      return;
    }
    if (!formData.title || !formData.activity_date || !formData.file) {
      toast("Judul, tanggal, dan file wajib diisi", "error");
      return;
    }

    setUploading(true);
    try {
      const payload = new FormData();
      payload.append("title", formData.title);
      payload.append("activity_date", formData.activity_date);
      payload.append("description", formData.description);
      payload.append("file", formData.file);

      const res = await api.post(
        `/applications/${selectedAppId}/progress`,
        payload,
        {
          headers: { "Content-Type": "multipart/form-data" },
        },
      );

      if (res.data?.success) {
        toast("Dokumentasi progress berhasil disimpan", "success");
        setFormData({
          title: "",
          activity_date: new Date().toISOString().split("T")[0],
          description: "",
          file: null,
        });
        // Reset file input ID if present
        const fileInput = document.getElementById("progress-file-input");
        if (fileInput) fileInput.value = "";
        fetchProgressDocs(selectedAppId);
      }
    } catch (err) {
      console.error("Gagal mengunggah dokumentasi:", err);
      const msg =
        err.response?.data?.message || "Gagal mengunggah dokumentasi kegiatan";
      toast(msg, "error");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!id) return;
    setDeletingId(id);
    try {
      const res = await api.delete(`/progress/${id}`);
      if (res.data?.success) {
        toast("Dokumentasi berhasil dihapus", "success");
        setDocs((prev) => prev.filter((item) => item.id !== id));
        setDeleteDialog({ open: false, id: null });
      }
    } catch (err) {
      console.error("Gagal menghapus dokumentasi:", err);
      toast("Gagal menghapus dokumentasi", "error");
    } finally {
      setDeletingId(null);
    }
  };

  if (loading && acceptedApps.length === 0) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      </div>
    );
  }

  if (acceptedApps.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center shadow-xs">
        <div className="w-14 h-14 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4 border border-amber-100">
          <AlertCircle size={28} />
        </div>
        <h3 className="text-lg font-bold text-slate-900 mb-2">
          Belum Ada Pendaftaran Diterima
        </h3>
        <p className="text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
          Dokumentasi progress dan kegiatan PKL/Magang baru dapat diunggah
          setelah permohonan Anda disetujui (berstatus <strong>Diterima</strong>
          ) oleh Dinas Komunikasi dan Informatika.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* SELECT APPLICATION (If applicant has more than 1 accepted application) */}
      {acceptedApps.length > 1 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
            Pilih Pendaftaran PKL Diterima
          </label>
          <select
            value={selectedAppId}
            onChange={(e) => setSelectedAppId(Number(e.target.value))}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
          >
            {acceptedApps.map((app) => (
              <option key={app.id} value={app.id}>
                {app.nomor_registrasi} — {app.bidang?.nama_bidang} (
                {app.tgl_mulai} s.d. {app.tgl_selesai})
              </option>
            ))}
          </select>
        </div>
      )}

      {isCompleted && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-xs text-blue-800">
          PKL ini sudah selesai. Riwayat progress tetap dapat dilihat, tetapi tidak dapat diubah atau dihapus.
        </div>
      )}

      {!isCompleted && (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
        <div className="flex items-center gap-3 pb-5 mb-6 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
            <Upload size={20} />
          </div>
          <div>
            <h3 className="font-bold text-base text-slate-900">
              Unggah Dokumentasi Kegiatan Baru
            </h3>
            <p className="text-xs text-slate-500">
              Unggah foto kegiatan (JPG/PNG) atau laporan (PDF) dengan batas
              ukuran 10 MB per file.
            </p>
          </div>
          <ConfirmDialog
            open={deleteDialog.open}
            title="Hapus dokumentasi"
            message="Apakah Anda yakin ingin menghapus dokumentasi progress ini?"
            confirmLabel="Hapus"
            loading={deletingId !== null}
            onConfirm={() => handleDelete(deleteDialog.id)}
            onCancel={() => {
              if (deletingId === null)
                setDeleteDialog({ open: false, id: null });
            }}
          />
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="progress-title"
                className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
              >
                Judul Kegiatan <span className="text-rose-500">*</span>
              </label>
              <input
                id="progress-title"
                type="text"
                required
                placeholder="Contoh: Implementasi UI Dashboard"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
              />
            </div>

            <div>
              <label
                htmlFor="progress-date"
                className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
              >
                Tanggal Kegiatan <span className="text-rose-500">*</span>
              </label>
              <input
                id="progress-date"
                type="date"
                required
                value={formData.activity_date}
                onChange={(e) =>
                  setFormData({ ...formData, activity_date: e.target.value })
                }
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="progress-description"
              className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5"
            >
              Deskripsi / Catatan Kegiatan
            </label>
            <textarea
              id="progress-description"
              rows={3}
              placeholder="Jelaskan secara ringkas apa yang dilakukan pada hari/minggu tersebut..."
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              File Dokumentasi (JPG/PNG atau PDF, Max 10 MB){" "}
              <span className="text-rose-500">*</span>
            </label>
            <input
              id="progress-file-input"
              type="file"
              required
              accept=".jpg,.jpeg,.png,.pdf"
              onChange={handleFileChange}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 transition-all"
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={uploading}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-semibold text-sm shadow-sm transition-all duration-200 disabled:opacity-50"
            >
              {uploading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  <span>Mengunggah...</span>
                </>
              ) : (
                <>
                  <Upload size={16} />
                  <span>Simpan Dokumentasi</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
      )}

      {/* LIST DOKUMENTASI */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
        <h3 className="font-bold text-base text-slate-900 mb-6 flex items-center justify-between">
          <span>Riwayat Dokumentasi Progress</span>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
            {docs.length} Catatan
          </span>
        </h3>

        {docs.length === 0 ? (
          <div className="py-12 text-center text-slate-400">
            <FileText size={40} className="mx-auto mb-3 opacity-50" />
            <p className="text-sm font-medium">
              Belum ada dokumentasi kegiatan yang diunggah.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {docs.map((doc) => (
              <div
                key={doc.id}
                className="rounded-xl border border-slate-200/80 p-5 bg-slate-50/50 hover:bg-white transition-all hover:shadow-xs flex flex-col sm:flex-row sm:items-start justify-between gap-4"
              >
                <div className="flex items-start gap-4 flex-1 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    {doc.file_type === "image" ? (
                      <ImageIcon size={20} />
                    ) : (
                      <FileText size={20} />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h4 className="font-bold text-sm sm:text-base text-slate-900 truncate">
                        {doc.title}
                      </h4>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 bg-slate-100 px-2.5 py-0.5 rounded-full">
                        <Calendar size={12} />
                        {doc.activity_date}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                          doc.status === "disetujui"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : doc.status === "revisi"
                              ? "bg-amber-50 text-amber-700 border-amber-200"
                              : "bg-blue-50 text-blue-700 border-blue-200"
                        }`}
                      >
                        {doc.status === "disetujui"
                          ? "Disetujui"
                          : doc.status === "revisi"
                            ? "Perlu Revisi"
                            : "Menunggu Verifikasi"}
                      </span>
                    </div>

                    {doc.description && (
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                        {doc.description}
                      </p>
                    )}

                    <div className="flex items-center gap-3 mt-3 text-xs">
                      <a
                        href={doc.file_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 font-semibold text-blue-600 hover:text-blue-700 underline underline-offset-2"
                      >
                        <span>Lihat File ({doc.original_name})</span>
                        <ExternalLink size={12} />
                      </a>
                      <span className="text-slate-400">•</span>
                      <span className="text-slate-500">{doc.file_size}</span>
                    </div>

                    {/* ADMIN COMMENT BOX */}
                    {doc.admin_comment && (
                      <div className="mt-3.5 p-3 rounded-xl bg-blue-50/70 border border-blue-100 text-xs text-blue-900 flex items-start gap-2.5">
                        <MessageSquare
                          size={15}
                          className="text-blue-600 shrink-0 mt-0.5"
                        />
                        <div>
                          <p className="font-bold text-[11px] uppercase tracking-wider text-blue-700 mb-0.5">
                            Catatan / Respon Admin Diskominfo:
                          </p>
                          <p className="leading-relaxed">{doc.admin_comment}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {!isCompleted && (
                  <div className="flex items-center justify-end gap-2 shrink-0">
                    <button
                      onClick={() => setDeleteDialog({ open: true, id: doc.id })}
                      disabled={deletingId === doc.id}
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors disabled:opacity-50"
                      title="Hapus Dokumentasi"
                    >
                      {deletingId === doc.id ? (
                        <Loader2 size={16} className="animate-spin" />
                      ) : (
                        <Trash2 size={16} />
                      )}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
