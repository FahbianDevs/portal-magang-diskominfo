import { useState } from "react";
import {
  FileText,
  Clock,
  Award,
  Plus,
  Eye,
  Download,
  AlertCircle,
  X,
  XCircle,
  Users,
  CheckCircle2,
} from "lucide-react";
import api from "../../services/api";
import ConfirmDialog from "../../components/ConfirmDialog";
import { EmptyState, LoadingState } from "../../components/DataState";
import { useToast } from "../../components/Toast";
import { useSocket } from "../../hooks";
import {
  StatCard,
  StatusBadge,
  formatTanggalIndo,
  hitungDurasiBulan,
} from "./ProfileShared";
import CompletionApplicantPanel from "./CompletionApplicantPanel";

export default function StatusPengajuanTab({
  applications = [],
  loadingApps = false,
  fetchApplications,
  onNavigateToDaftar,
}) {
  const { toast } = useToast();
  const { isConnected } = useSocket();

  // Modal Detail Status Pengajuan PKL & Dokumen
  const [detailModal, setDetailModal] = useState({
    open: false,
    loading: false,
    data: null,
  });
  const [cancelDialog, setCancelDialog] = useState({
    open: false,
    appId: null,
    loading: false,
  });

  // Buka detail & dokumen pengajuan
  const openDetailModal = async (app) => {
    setDetailModal({ open: true, loading: true, data: app });
    try {
      const res = await api.get(`/applications/${app.id}`);
      setDetailModal({
        open: true,
        loading: false,
        data: res.data?.data || app,
      });
    } catch {
      toast("Gagal memuat detail pengajuan & dokumen.", "error");
      setDetailModal({ open: true, loading: false, data: app });
    }
  };

  const handlePreviewDoc = async (docId, mimeType) => {
    try {
      toast("Membuka pratinjau dokumen...", "info");
      const res = await api.get(`/documents/${docId}/download`, {
        responseType: "blob",
      });
      const blob = new Blob([res.data], {
        type: mimeType || "application/pdf",
      });
      const url = window.URL.createObjectURL(blob);
      window.open(url, "_blank");
    } catch {
      toast("Gagal membuka pratinjau dokumen.", "error");
    }
  };

  const handleDownloadDoc = async (docId, fileName) => {
    try {
      toast("Mengunduh dokumen...", "info");
      const res = await api.get(`/documents/${docId}/download`, {
        responseType: "blob",
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", fileName || "dokumen.pdf");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      toast("Gagal mengunduh dokumen.", "error");
    }
  };

  const handleDownloadAcceptanceLetter = async (appId) => {
    try {
      toast("Mengunduh Surat Balasan Diskominfo...", "info");
      const res = await api.get(
        `/applications/${appId}/acceptance-letter/download`,
        {
          responseType: "blob",
        },
      );
      const url = window.URL.createObjectURL(
        new Blob([res.data], { type: "application/pdf" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `Surat_Balasan_Diskominfo_${appId}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast("Surat balasan berhasil diunduh", "success");
    } catch {
      toast(
        "Gagal mengunduh surat balasan. Surat mungkin sedang diproses oleh admin.",
        "error",
      );
    }
  };

  const refreshDetail = async () => {
    const applicationId = detailModal.data?.id;
    if (!applicationId) return;
    const response = await api.get(`/applications/${applicationId}`);
    setDetailModal((current) => ({
      ...current,
      loading: false,
      data: response.data?.data || current.data,
    }));
    await fetchApplications?.();
  };

  // Batalkan lamaran
  const handleBatalkan = async () => {
    if (!cancelDialog.appId) return;
    setCancelDialog((prev) => ({ ...prev, loading: true }));
    try {
      await api.put(`/applications/${cancelDialog.appId}/cancel`, {
        reason: "Dibatalkan oleh pemohon",
      });
      toast("Pendaftaran berhasil dibatalkan", "success");
      setCancelDialog({ open: false, appId: null, loading: false });
      if (fetchApplications) fetchApplications();
    } catch (err) {
      const msg =
        err.response?.data?.message || "Gagal membatalkan pendaftaran.";
      toast(msg, "error");
      setCancelDialog((prev) => ({ ...prev, loading: false }));
    }
  };

  return (
    <div className="space-y-6">
      {/* Mini Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total Pengajuan"
          value={applications.length}
          icon={FileText}
          colorClass="bg-blue-50 text-blue-600 border border-blue-100"
        />
        <StatCard
          title="Dalam Screening"
          value={
            applications.filter(
              (a) =>
                a.status === "menunggu_verifikasi" || a.status === "menunggu",
            ).length
          }
          icon={Clock}
          colorClass="bg-amber-50 text-amber-600 border border-amber-100"
        />
        <StatCard
          title="Diterima Magang"
          value={applications.filter((a) => a.status === "diterima").length}
          icon={Award}
          colorClass="bg-emerald-50 text-emerald-600 border border-emerald-100"
        />
        <StatCard
          title="PKL Selesai"
          value={applications.filter((a) => a.status === "selesai").length}
          icon={CheckCircle2}
          colorClass="bg-blue-50 text-blue-600 border border-blue-100"
        />
      </div>

      {/* Real-time sync bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 bg-white px-3.5 py-2 rounded-xl border border-slate-200/80 shadow-xs">
          <span
            className={`w-2 h-2 rounded-full ${
              isConnected ? "bg-emerald-500 animate-pulse" : "bg-rose-500"
            }`}
          />
          <span>
            {isConnected
              ? "Real-Time Server Connected"
              : "Menghubungkan ke server..."}
          </span>
        </div>
      </div>

      {/* Tabel Status Pengajuan ala SaaS */}
      <div className="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 text-xs font-bold uppercase tracking-wider">
                <th className="py-4 px-6">No. Registrasi & Tanggal</th>
                <th className="py-4 px-6">Bidang Magang</th>
                <th className="py-4 px-6">Durasi</th>
                <th className="py-4 px-6">Status Verifikasi</th>
                <th className="py-4 px-6 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
              {loadingApps ? (
                <tr>
                  <td colSpan="5" className="px-6">
                    <LoadingState label="Memuat data pengajuan..." />
                  </td>
                </tr>
              ) : applications.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-16 text-center">
                    <EmptyState
                      title="Belum Ada Pengajuan PKL"
                      description="Anda belum mengajukan pendaftaran magang atau PKL pada periode ini."
                      action={
                        <button
                          onClick={onNavigateToDaftar}
                          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-xs transition-all duration-200"
                        >
                          <Plus size={15} />
                          <span>Ajukan Pendaftaran Sekarang</span>
                        </button>
                      }
                    />
                  </td>
                </tr>
              ) : (
                applications.map((app) => (
                  <tr
                    key={app.id}
                    className="hover:bg-blue-50/20 transition-colors duration-150"
                  >
                    <td className="py-4 px-6">
                      <button
                        type="button"
                        onClick={() => openDetailModal(app)}
                        className="font-mono font-extrabold text-blue-600 hover:underline block text-xs"
                        title="Klik untuk membuka detail pengajuan PKL"
                      >
                        #{app.nomor_registrasi || "PKL-" + app.id}
                      </button>
                      <span className="text-xs text-slate-500 mt-0.5 block">
                        {formatTanggalIndo(app.created_at || app.tgl_mulai)}
                      </span>
                    </td>
                    <td className="py-4 px-6 font-bold text-slate-900">
                      <div>
                        {app.bidang?.nama_bidang ||
                          app.division?.nama_bidang ||
                          "Bidang Aplikasi Informatika"}
                      </div>
                      {app.registration_type === "group" && (
                        <span className="inline-flex items-center gap-1 mt-1 text-[11px] font-semibold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200/60">
                          <Users size={12} />
                          <span>
                            Kelompok: {app.group_name} (
                            {app.members_count ||
                              (app.members?.length
                                ? app.members.length + 1
                                : "-")}{" "}
                            Orang)
                          </span>
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-6 text-slate-600">
                      <div className="font-semibold text-xs">
                        {hitungDurasiBulan(app.tgl_mulai, app.tgl_selesai)}
                      </div>
                      <span className="text-[11px] text-slate-400">
                        {app.tgl_mulai} - {app.tgl_selesai}
                      </span>
                    </td>
                    <td className="py-4 px-6">
                      <StatusBadge status={app.status} />
                    </td>
                    <td className="py-4 px-6 text-right">
                      <div className="inline-flex items-center gap-2 justify-end">
                        <button
                          type="button"
                          onClick={() => openDetailModal(app)}
                          className="px-3.5 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hover:text-blue-600 font-bold text-xs shadow-2xs transition-all inline-flex items-center gap-1.5"
                        >
                          <Eye size={13} />
                          <span>Lihat Detail</span>
                        </button>
                        {(app.status === "menunggu_verifikasi" ||
                          app.status === "menunggu") && (
                          <button
                            type="button"
                            onClick={() =>
                              setCancelDialog({
                                open: true,
                                appId: app.id,
                                loading: false,
                              })
                            }
                            className="px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 font-bold text-xs transition-colors"
                          >
                            Batalkan
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ────────────────────────────────────────────────────────
          MODAL DETAIL STATUS PENGAJUAN PKL & DOKUMEN
          ──────────────────────────────────────────────────────── */}
      {detailModal.open && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-xl border border-slate-200/80 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            {/* Header Modal */}
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-2xs">
                  <FileText size={20} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-extrabold text-lg text-slate-900">
                      Detail Status Pengajuan PKL
                    </h3>
                    {detailModal.data && (
                      <StatusBadge status={detailModal.data.status} />
                    )}
                  </div>
                  <p className="text-xs text-slate-500 font-medium">
                    Nomor Registrasi:{" "}
                    <span className="font-mono font-bold text-slate-800">
                      #{detailModal.data?.nomor_registrasi || "-"}
                    </span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() =>
                  setDetailModal({ open: false, loading: false, data: null })
                }
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Body Modal */}
            <div className="p-6 md:p-8 space-y-8 overflow-y-auto flex-1">
              {detailModal.loading ? (
                <div className="py-16 text-center">
                  <div className="inline-flex items-center gap-3 px-5 py-3 rounded-2xl bg-slate-50 border border-slate-200/70 text-slate-500 font-semibold text-sm animate-pulse">
                    <div className="w-5 h-5 border-2 border-blue-600/30 border-t-blue-600 rounded-full animate-spin" />
                    <span>
                      Memuat informasi detail pengajuan & dokumen Anda...
                    </span>
                  </div>
                </div>
              ) : !detailModal.data ? (
                <div className="py-12 text-center text-slate-500 font-semibold text-sm">
                  Data pengajuan tidak ditemukan.
                </div>
              ) : (
                <>
                  {/* 1. CATATAN ADMIN (JIKA ADA) */}
                  {detailModal.data.catatan_admin && (
                    <div
                      className={`p-5 rounded-2xl border text-xs ${
                        detailModal.data.status === "diterima"
                          ? "bg-emerald-50/80 border-emerald-200/80 text-emerald-900"
                          : detailModal.data.status === "revisi"
                            ? "bg-amber-50/80 border-amber-200/80 text-amber-900"
                            : detailModal.data.status === "ditolak"
                              ? "bg-rose-50/80 border-rose-200/80 text-rose-900"
                              : "bg-blue-50/80 border-blue-200/80 text-blue-900"
                      }`}
                    >
                      <div className="font-extrabold uppercase tracking-wider mb-1 flex items-center gap-2 text-sm">
                        <AlertCircle size={16} />
                        <span>Catatan & Instruksi dari Admin Diskominfo</span>
                      </div>
                      <p className="font-medium text-sm leading-relaxed mt-1">
                        {detailModal.data.catatan_admin}
                      </p>
                    </div>
                  )}

                  {/* 2. RINGKASAN DATA PENGAJUAN */}
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 uppercase tracking-wider mb-3">
                      Informasi Pendaftaran PKL
                    </h4>
                    <div className="bg-slate-50/70 rounded-2xl p-5 border border-slate-200/80 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="text-slate-400 font-bold uppercase tracking-wider block mb-0.5">
                          Bidang Magang Diskominfo
                        </span>
                        <span className="font-extrabold text-blue-700 text-sm">
                          {detailModal.data.bidang?.nama_bidang ||
                            detailModal.data.division?.nama_bidang ||
                            "Bidang Aplikasi Informatika"}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold uppercase tracking-wider block mb-0.5">
                          Nomor Registrasi PKL
                        </span>
                        <span className="font-mono font-extrabold text-slate-900 text-sm">
                          #{detailModal.data.nomor_registrasi || "-"}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold uppercase tracking-wider block mb-0.5">
                          Periode Magang / PKL
                        </span>
                        <div className="font-bold text-slate-800 text-sm">
                          {detailModal.data.tgl_mulai}{" "}
                          <span className="text-slate-400 font-normal">
                            s.d.
                          </span>{" "}
                          {detailModal.data.tgl_selesai}
                        </div>
                        <span className="text-slate-500 font-medium">
                          (
                          {hitungDurasiBulan(
                            detailModal.data.tgl_mulai,
                            detailModal.data.tgl_selesai,
                          )}
                          )
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold uppercase tracking-wider block mb-0.5">
                          Tanggal Pengajuan
                        </span>
                        <span className="font-bold text-slate-800 text-sm">
                          {formatTanggalIndo(
                            detailModal.data.created_at ||
                              detailModal.data.tgl_mulai,
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  <CompletionApplicantPanel
                    application={detailModal.data}
                    onRefresh={refreshDetail}
                  />

                  {/* SURAT BALASAN DISKOMINFO (JIKA DITERIMA) */}
                  {["diterima", "selesai"].includes(detailModal.data.status) && (
                    <div className="p-5 rounded-2xl bg-emerald-50/90 border border-emerald-200 text-emerald-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <div className="w-11 h-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                          <Award size={22} />
                        </div>
                        <div>
                          <p className="font-extrabold text-sm text-emerald-950">
                            Surat Balasan Penerimaan PKL Diskominfo
                          </p>
                          <p className="text-xs text-emerald-800 mt-0.5">
                            Permohonan Anda disetujui. Silakan unduh surat resmi
                            untuk keperluan kampus/sekolah.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          handleDownloadAcceptanceLetter(detailModal.data.id)
                        }
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold text-xs shadow-xs transition-all"
                      >
                        <Download size={15} />
                        <span>Download Surat Balasan</span>
                      </button>
                    </div>
                  )}

                  {/* DATA ANGGOTA KELOMPOK (JIKA KELOMPOK) */}
                  {detailModal.data.registration_type === "group" &&
                    detailModal.data.members &&
                    detailModal.data.members.length > 0 && (
                      <div>
                        <h4 className="font-bold text-sm text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                          <Users size={16} className="text-blue-600" />
                          <span>
                            Daftar Anggota Tim ({detailModal.data.group_name})
                          </span>
                        </h4>
                        <div className="bg-slate-50/70 rounded-2xl p-4 border border-slate-200/80 overflow-x-auto">
                          <table className="w-full text-left text-xs">
                            <thead>
                              <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase">
                                <th className="py-2 px-3">No</th>
                                <th className="py-2 px-3">Nama Lengkap</th>
                                <th className="py-2 px-3">NIM / NISN</th>
                                <th className="py-2 px-3">Prodi / Jurusan</th>
                                <th className="py-2 px-3">Peran</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                              <tr>
                                <td className="py-2.5 px-3">1</td>
                                <td className="py-2.5 px-3 font-bold text-slate-900">
                                  {detailModal.data.nama_lengkap ||
                                    "Ketua Kelompok"}
                                </td>
                                <td className="py-2.5 px-3">-</td>
                                <td className="py-2.5 px-3">
                                  {detailModal.data.jurusan || "-"}
                                </td>
                                <td className="py-2.5 px-3">
                                  <span className="px-2 py-0.5 rounded-full bg-blue-600 text-white font-bold text-[10px]">
                                    Ketua
                                  </span>
                                </td>
                              </tr>
                              {detailModal.data.members.map((m, idx) => (
                                <tr key={idx}>
                                  <td className="py-2.5 px-3">{idx + 2}</td>
                                  <td className="py-2.5 px-3 font-bold text-slate-800">
                                    {m.name}
                                  </td>
                                  <td className="py-2.5 px-3 font-mono">
                                    {m.nim}
                                  </td>
                                  <td className="py-2.5 px-3">
                                    {m.study_program || "-"}
                                  </td>
                                  <td className="py-2.5 px-3">
                                    <span className="px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-bold text-[10px]">
                                      Anggota
                                    </span>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                  {/* 3. DOKUMEN PERSYARATAN YANG DIUNGGAH */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-bold text-sm text-slate-900 uppercase tracking-wider">
                          Berkas Dokumen Persyaratan
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Anda dapat melihat pratinjau di browser atau mengunduh
                          kembali dokumen yang telah Anda ajukan.
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-bold text-xs border border-blue-200/60">
                        {detailModal.data.documents?.length || 0} File Terlampir
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                      {[
                        { type: "cv", label: "Curriculum Vitae (CV)" },
                        {
                          type: "motivation_letter",
                          label: "Motivation Letter",
                        },
                        {
                          type: "recommendation_letter",
                          label: "Surat Pengantar / Rekomendasi",
                        },
                      ].map((slot) => {
                        const doc = detailModal.data.documents?.find(
                          (d) => d.tipe_dokumen === slot.type,
                        );
                        return (
                          <div
                            key={slot.type}
                            className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                              doc
                                ? "border-slate-200/80 bg-white hover:shadow-2xs hover:border-blue-300"
                                : "border-dashed border-slate-200 bg-slate-50/50"
                            }`}
                          >
                            <div className="flex items-center gap-3.5">
                              <div
                                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                                  doc
                                    ? "bg-blue-50 text-blue-600 border border-blue-100"
                                    : "bg-slate-100 text-slate-400"
                                }`}
                              >
                                <FileText size={20} />
                              </div>
                              <div className="overflow-hidden">
                                <p className="text-xs font-bold text-slate-900 uppercase tracking-wide">
                                  {slot.label}
                                </p>
                                {doc ? (
                                  <div className="flex items-center gap-2 mt-0.5">
                                    <span className="text-xs text-slate-700 font-semibold truncate max-w-[240px]">
                                      {doc.original_name}
                                    </span>
                                    {doc.file_size && (
                                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 border border-slate-200">
                                        {doc.file_size}
                                      </span>
                                    )}
                                  </div>
                                ) : (
                                  <span className="text-xs text-slate-400 italic">
                                    Dokumen ini opsional dan tidak dilampirkan
                                    saat pendaftaran.
                                  </span>
                                )}
                              </div>
                            </div>

                            {doc && (
                              <div className="flex items-center gap-2 shrink-0">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handlePreviewDoc(doc.id, doc.mime_type)
                                  }
                                  className="px-3.5 py-2 rounded-xl bg-blue-50/80 hover:bg-blue-100 text-blue-700 font-bold text-xs inline-flex items-center gap-1.5 transition-colors"
                                >
                                  <Eye size={14} />
                                  <span>Pratinjau</span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleDownloadDoc(doc.id, doc.original_name)
                                  }
                                  className="px-3.5 py-2 rounded-xl border border-slate-200/80 hover:bg-slate-100 text-slate-700 font-bold text-xs inline-flex items-center gap-1.5 transition-colors"
                                >
                                  <Download size={14} />
                                  <span>Unduh</span>
                                </button>
                              </div>
                            )}
                            <ConfirmDialog
                              open={cancelDialog.open}
                              title="Batalkan pendaftaran"
                              message="Apakah Anda yakin ingin membatalkan pendaftaran PKL ini? Tindakan ini tidak dapat dibatalkan."
                              confirmLabel="Batalkan Pendaftaran"
                              loading={cancelDialog.loading}
                              onConfirm={handleBatalkan}
                              onCancel={() => {
                                if (!cancelDialog.loading)
                                  setCancelDialog({
                                    open: false,
                                    appId: null,
                                    loading: false,
                                  });
                              }}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* 4. RIWAYAT PERUBAHAN STATUS */}
                  {detailModal.data.riwayat &&
                    detailModal.data.riwayat.length > 0 && (
                      <div>
                        <h4 className="font-bold text-sm text-slate-900 uppercase tracking-wider mb-3">
                          Riwayat Verifikasi & Pemeriksaan
                        </h4>
                        <div className="space-y-3 bg-slate-50/50 p-4 rounded-2xl border border-slate-200/60">
                          {detailModal.data.riwayat.map((r, i) => (
                            <div
                              key={i}
                              className="flex items-start justify-between gap-4 p-3 bg-white rounded-xl border border-slate-200/80 shadow-2xs"
                            >
                              <div>
                                <div className="flex items-center gap-2">
                                  <StatusBadge status={r.status} />
                                  <span className="text-xs font-bold text-slate-800">
                                    oleh{" "}
                                    {r.changed_by_name || "Admin Diskominfo"}
                                  </span>
                                </div>
                                {r.catatan && (
                                  <p className="text-xs text-slate-600 mt-1 italic">
                                    &ldquo;{r.catatan}&rdquo;
                                  </p>
                                )}
                              </div>
                              <div className="text-[11px] text-slate-400 font-medium shrink-0">
                                {r.changed_at
                                  ? new Date(r.changed_at).toLocaleDateString(
                                      "id-ID",
                                      {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      },
                                    )
                                  : "-"}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                </>
              )}
            </div>

            {/* Footer Modal */}
            {detailModal.data && (
              <div className="p-6 bg-slate-50 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-slate-500 font-medium">
                  Informasi ini diperbarui dari server Diskominfo.
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  {(detailModal.data.status === "menunggu_verifikasi" ||
                    detailModal.data.status === "menunggu") && (
                    <button
                      type="button"
                      onClick={() => {
                        const id = detailModal.data.id;
                        setDetailModal({
                          open: false,
                          loading: false,
                          data: null,
                        });
                        setCancelDialog({
                          open: true,
                          appId: id,
                          loading: false,
                        });
                      }}
                      className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs inline-flex items-center gap-1.5 transition-all shadow-xs"
                    >
                      <XCircle size={14} />
                      <span>Batalkan Pendaftaran</span>
                    </button>
                  )}
                  {detailModal.data.status === "revisi" && (
                    <button
                      type="button"
                      onClick={() => {
                        setDetailModal({
                          open: false,
                          loading: false,
                          data: null,
                        });
                        if (onNavigateToDaftar) onNavigateToDaftar();
                      }}
                      className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs inline-flex items-center gap-1.5 transition-all shadow-xs"
                    >
                      <AlertCircle size={14} />
                      <span>Perbaiki Dokumen Sekarang</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setDetailModal({
                        open: false,
                        loading: false,
                        data: null,
                      })
                    }
                    className="px-5 py-2 rounded-xl border border-slate-300 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
