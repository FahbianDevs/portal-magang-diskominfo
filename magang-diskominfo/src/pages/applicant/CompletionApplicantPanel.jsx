import { useState } from "react";
import { Award, CheckCircle2, Download, FileCheck2, Upload } from "lucide-react";
import api from "../../services/api";
import { useToast } from "../../components/Toast";

export default function CompletionApplicantPanel({ application, onRefresh }) {
  const { toast } = useToast();
  const [report, setReport] = useState(null);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [downloading, setDownloading] = useState(false);

  if (!["diterima", "selesai"].includes(application.status)) return null;

  const completionRequest = application.completion_request;
  const isPending = completionRequest?.status === "menunggu_verifikasi";

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!report) {
      toast("Pilih laporan akhir dalam format PDF.", "error");
      return;
    }

    const payload = new FormData();
    payload.append("report", report);
    payload.append("note", note);
    setSubmitting(true);

    try {
      await api.post(
        `/applications/${application.id}/completion-requests`,
        payload,
        { headers: { "Content-Type": "multipart/form-data" } },
      );
      toast("Laporan akhir dikirim untuk verifikasi admin.", "success");
      setReport(null);
      setNote("");
      await onRefresh?.();
    } catch (error) {
      toast(
        error.response?.data?.message || "Gagal mengirim permohonan penyelesaian PKL.",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const downloadCertificate = async () => {
    setDownloading(true);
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
    } finally {
      setDownloading(false);
    }
  };

  return (
    <section className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 space-y-4">
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-emerald-100 p-2 text-emerald-700">
          {application.status === "selesai" ? (
            <CheckCircle2 size={20} />
          ) : (
            <FileCheck2 size={20} />
          )}
        </div>
        <div className="flex-1">
          <h4 className="font-bold text-sm text-emerald-950">
            {application.status === "selesai"
              ? "PKL Telah Selesai"
              : "Penyelesaian PKL"}
          </h4>
          <p className="mt-1 text-xs leading-relaxed text-emerald-800">
            {application.status === "selesai"
              ? `Penyelesaian tercatat${application.completed_at ? ` pada ${new Date(application.completed_at).toLocaleDateString("id-ID")}` : ""}. Riwayat kegiatan tetap tersedia.`
              : "Ajukan penyelesaian dengan mengunggah laporan akhir PDF. Admin akan memeriksa laporan sebelum mengubah status menjadi selesai."}
          </p>
        </div>
      </div>

      {completionRequest && (
        <div className="rounded-xl border border-emerald-200 bg-white p-4 text-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <strong className="text-slate-800">
              Status laporan: {completionRequest.status.replaceAll("_", " ")}
            </strong>
            {completionRequest.report_original_name && (
              <span className="text-slate-500">
                {completionRequest.report_original_name}
              </span>
            )}
          </div>
          {completionRequest.review_note && (
            <p className="mt-2 text-slate-600">
              Catatan admin: {completionRequest.review_note}
            </p>
          )}
        </div>
      )}

      {application.status === "diterima" && !isPending && (
        <form onSubmit={handleSubmit} className="space-y-3">
          <label className="block text-xs font-semibold text-slate-700">
            Laporan akhir (PDF, maksimal 10 MB)
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={(event) => setReport(event.target.files?.[0] || null)}
              className="mt-1 block w-full rounded-xl border border-emerald-200 bg-white p-2 text-xs"
            />
          </label>
          <textarea
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={2000}
            rows={2}
            placeholder="Catatan penyelesaian (opsional)"
            className="w-full rounded-xl border border-emerald-200 bg-white px-3 py-2 text-xs"
          />
          <button
            type="submit"
            disabled={!report || submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
          >
            <Upload size={14} />
            {submitting ? "Mengirim..." : "Kirim Laporan untuk Diverifikasi"}
          </button>
        </form>
      )}

      {application.status === "selesai" && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-emerald-800">
            {application.completion_certificate
              ? `Sertifikat tersedia (${application.completion_certificate.recipient_scope === "all" ? "ketua dan anggota" : "ketua/pemohon utama"}).`
              : "Sertifikat akan tersedia setelah diterbitkan admin."}
          </div>
          {application.completion_certificate && (
            <button
              type="button"
              onClick={downloadCertificate}
              disabled={downloading}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-bold text-white disabled:opacity-50"
            >
              <Award size={14} />
              <Download size={14} />
              {downloading ? "Mengunduh..." : "Unduh Sertifikat"}
            </button>
          )}
        </div>
      )}
    </section>
  );
}
