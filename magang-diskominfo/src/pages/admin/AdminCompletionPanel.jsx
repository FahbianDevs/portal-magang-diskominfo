import { useEffect, useState } from "react";
import { Award, CheckCircle2, Download, FileText, XCircle } from "lucide-react";
import api from "../../services/api";
import { useToast } from "../../components/Toast";

const policyLabels = {
  auto_without_evidence: "Otomatis setelah tanggal selesai, bukti tidak wajib",
  auto_if_report_submitted: "Otomatis setelah tanggal selesai jika laporan diunggah",
  no_auto_with_pending_review:
    "Tunggu review admin bila ada permohonan penyelesaian yang tertunda",
};

export default function AdminCompletionPanel({ application, onRefresh }) {
  const { toast } = useToast();
  const [globalPolicy, setGlobalPolicy] = useState(null);
  const [saving, setSaving] = useState(false);
  const [requireReport, setRequireReport] = useState(false);
  const [note, setNote] = useState("");
  const [reviewNote, setReviewNote] = useState("");
  const [scope, setScope] = useState("all");
  const [signatoryName, setSignatoryName] = useState("Kepala Dinas Komunikasi dan Informatika");
  const [signatoryTitle, setSignatoryTitle] = useState("Kepala Dinas");

  useEffect(() => {
    api
      .get("/admin/completion-settings")
      .then((response) => setGlobalPolicy(response.data?.data?.policy))
      .catch(() => toast("Gagal memuat kebijakan otomatis penyelesaian.", "error"));
  }, [toast]);

  const refresh = async () => {
    await onRefresh?.();
  };

  const updatePolicy = async (value) => {
    setSaving(true);
    try {
      await api.patch(`/applications/${application.id}/completion-policy`, {
        policy: value || null,
      });
      toast("Kebijakan otomatis pendaftaran diperbarui.", "success");
      await refresh();
    } catch (error) {
      toast(error.response?.data?.message || "Gagal memperbarui kebijakan otomatis.", "error");
    } finally {
      setSaving(false);
    }
  };

  const completeManually = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await api.patch(`/applications/${application.id}/completion`, {
        require_report: requireReport,
        note,
      });
      toast("PKL berhasil ditandai selesai.", "success");
      await refresh();
    } catch (error) {
      toast(error.response?.data?.message || "Gagal menandai PKL selesai.", "error");
    } finally {
      setSaving(false);
    }
  };

  const reviewRequest = async (status) => {
    const requestId = application.completion_request?.id;
    if (!requestId) return;
    setSaving(true);
    try {
      await api.patch(
        `/applications/${application.id}/completion-requests/${requestId}`,
        { status, review_note: reviewNote },
      );
      toast(
        status === "disetujui"
          ? "Laporan disetujui dan status PKL menjadi selesai."
          : "Permohonan penyelesaian ditolak.",
        "success",
      );
      await refresh();
    } catch (error) {
      toast(error.response?.data?.message || "Gagal memproses laporan akhir.", "error");
    } finally {
      setSaving(false);
    }
  };

  const downloadReport = async () => {
    try {
      const response = await api.get(
        `/applications/${application.id}/completion-requests/${application.completion_request.id}/report`,
        { responseType: "blob" },
      );
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.download = application.completion_request.report_original_name || "laporan-akhir.pdf";
      link.click();
      window.URL.revokeObjectURL(url);
    } catch {
      toast("Laporan akhir tidak dapat diunduh.", "error");
    }
  };

  const issueCertificate = async () => {
    setSaving(true);
    try {
      await api.post(`/applications/${application.id}/completion-certificate`, {
        recipient_scope: scope,
        signatory_name: signatoryName,
        signatory_title: signatoryTitle,
      });
      toast("Sertifikat penyelesaian berhasil diterbitkan.", "success");
      await refresh();
    } catch (error) {
      toast(error.response?.data?.message || "Gagal menerbitkan sertifikat.", "error");
    } finally {
      setSaving(false);
    }
  };

  const downloadCertificate = async () => {
    try {
      const response = await api.get(
        `/applications/${application.id}/completion-certificate/download`,
        { responseType: "blob" },
      );
      const url = window.URL.createObjectURL(
        new Blob([response.data], { type: "application/pdf" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = `Sertifikat_PKL_${application.nomor_registrasi}.pdf`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch {
      toast("Sertifikat belum tersedia atau gagal diunduh.", "error");
    }
  };

  if (!["diterima", "selesai"].includes(application.status)) return null;

  const pendingRequest =
    application.completion_request?.status === "menunggu_verifikasi";

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
      <div>
        <h4 className="font-bold text-sm text-slate-900">Siklus Akhir PKL</h4>
        <p className="mt-1 text-xs text-slate-600">
          {application.status === "selesai"
            ? `PKL selesai${application.completed_at ? ` pada ${new Date(application.completed_at).toLocaleDateString("id-ID")}` : ""}. Slot kuota sudah dilepas.`
            : "Permohonan laporan diverifikasi admin. Otomatisasi berjalan sehari setelah tanggal selesai."}
        </p>
      </div>

      {application.status === "diterima" && (
        <div className="space-y-3 rounded-xl border border-blue-200 bg-white p-4">
          <label className="block text-xs font-semibold text-slate-700">
            Kebijakan untuk pendaftaran ini
            <select
              value={application.completion_automation_policy || ""}
              disabled={saving}
              onChange={(event) => updatePolicy(event.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-200 p-2"
            >
              <option value="">Ikuti kebijakan global: {policyLabels[globalPolicy] || "memuat..."}</option>
              {Object.entries(policyLabels).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
          </label>
        </div>
      )}

      {pendingRequest && (
        <div className="space-y-3 rounded-xl border border-amber-200 bg-white p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-bold text-slate-900">Laporan akhir menunggu review</p>
              <p className="mt-1 text-xs text-slate-600">
                {application.completion_request.report_original_name}
              </p>
            </div>
            <button
              type="button"
              onClick={downloadReport}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold"
            >
              <Download size={13} /> Unduh Laporan
            </button>
          </div>
          {application.completion_request.request_note && (
            <p className="text-xs text-slate-600">{application.completion_request.request_note}</p>
          )}
          <textarea
            value={reviewNote}
            onChange={(event) => setReviewNote(event.target.value)}
            maxLength={2000}
            rows={2}
            placeholder="Catatan hasil pemeriksaan (opsional)"
            className="w-full rounded-lg border border-slate-200 p-2 text-xs"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => reviewRequest("disetujui")}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-50"
            >
              <CheckCircle2 size={13} /> Setujui & Selesaikan
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={() => reviewRequest("ditolak")}
              className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-50"
            >
              <XCircle size={13} /> Tolak Laporan
            </button>
          </div>
        </div>
      )}

      {application.status === "diterima" && (
        <form onSubmit={completeManually} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-xs font-bold text-slate-900">Tandai selesai secara manual</p>
          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={requireReport}
              onChange={(event) => setRequireReport(event.target.checked)}
            />
            Wajibkan laporan akhir yang sudah diunggah
          </label>
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={2000}
            rows={2}
            placeholder="Catatan penyelesaian (opsional)"
            className="w-full rounded-lg border border-slate-200 p-2 text-xs"
          />
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-emerald-700 px-3 py-2 text-xs font-bold text-white disabled:opacity-50"
          >
            <CheckCircle2 size={13} /> Tandai PKL Selesai
          </button>
        </form>
      )}

      {application.status === "selesai" && (
        <div className="space-y-3 rounded-xl border border-emerald-200 bg-white p-4">
          <p className="text-xs font-bold text-slate-900">Sertifikat penyelesaian</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <label className="text-xs font-semibold text-slate-700">
              Penerima sertifikat
              <select
                value={scope}
                onChange={(event) => setScope(event.target.value)}
                className="mt-1 block w-full rounded-lg border border-slate-200 p-2"
              >
                <option value="leader">Ketua/pemohon utama saja</option>
                <option value="all">Ketua dan seluruh anggota kelompok</option>
              </select>
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Nama penandatangan
              <input
                value={signatoryName}
                onChange={(event) => setSignatoryName(event.target.value)}
                maxLength={255}
                className="mt-1 block w-full rounded-lg border border-slate-200 p-2"
              />
            </label>
            <label className="text-xs font-semibold text-slate-700">
              Jabatan penandatangan
              <input
                value={signatoryTitle}
                onChange={(event) => setSignatoryTitle(event.target.value)}
                maxLength={255}
                className="mt-1 block w-full rounded-lg border border-slate-200 p-2"
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={issueCertificate}
              className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-50"
            >
              <Award size={13} /> Terbitkan / Perbarui Sertifikat
            </button>
            {application.completion_certificate && (
              <button
                type="button"
                onClick={downloadCertificate}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-bold text-slate-700"
              >
                <FileText size={13} /> Unduh PDF Sertifikat
              </button>
            )}
          </div>
          {application.completion_certificate?.generated_at && (
            <p className="text-[11px] text-slate-500">
              Diterbitkan {new Date(application.completion_certificate.generated_at).toLocaleString("id-ID")}.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
