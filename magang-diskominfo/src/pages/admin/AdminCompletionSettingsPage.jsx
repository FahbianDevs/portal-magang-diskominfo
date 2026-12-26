import { useEffect, useState } from "react";
import { CalendarClock, Save } from "lucide-react";
import api from "../../services/api";
import { useToast } from "../../components/Toast";
import { ErrorState, LoadingState } from "../../components/DataState";

const policies = [
  {
    value: "no_auto_with_pending_review",
    label: "Tunggu review jika ada laporan tertunda",
    description:
      "Jika ada permohonan peserta yang menunggu review, sistem tidak menyelesaikan otomatis. Tanpa permohonan tertunda, PKL diselesaikan sehari setelah tanggal akhir.",
  },
  {
    value: "auto_if_report_submitted",
    label: "Otomatis jika laporan akhir sudah diunggah",
    description:
      "Sistem menyelesaikan PKL sehari setelah tanggal akhir hanya jika laporan akhir pernah diunggah, tanpa menunggu review admin.",
  },
  {
    value: "auto_without_evidence",
    label: "Otomatis tanpa syarat laporan",
    description:
      "Sistem menyelesaikan PKL sehari setelah tanggal akhir, meskipun laporan akhir belum diunggah atau masih menunggu review.",
  },
];

export default function AdminCompletionSettingsPage() {
  const { toast } = useToast();
  const [policy, setPolicy] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  const loadSettings = async () => {
    setLoading(true);
    setLoadFailed(false);
    try {
      const response = await api.get("/admin/completion-settings");
      setPolicy(response.data?.data?.policy || "");
    } catch {
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const saveSettings = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await api.put("/admin/completion-settings", { policy });
      toast("Kebijakan otomatis penyelesaian PKL berhasil disimpan.", "success");
    } catch (error) {
      toast(
        error.response?.data?.message || "Gagal menyimpan kebijakan otomatis.",
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState label="Memuat kebijakan penyelesaian..." />;
  if (loadFailed) {
    return (
      <ErrorState
        title="Kebijakan tidak dapat dimuat"
        description="Periksa koneksi lalu coba kembali."
        onRetry={loadSettings}
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="mb-5 flex items-start gap-3">
          <div className="rounded-xl bg-blue-50 p-2 text-blue-700">
            <CalendarClock size={20} />
          </div>
          <div>
            <h2 className="font-extrabold text-lg text-slate-900">
              Otomatisasi Penyelesaian PKL
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Kebijakan ini berlaku global sebagai default. Admin dapat
              menggantinya untuk masing-masing pendaftaran dari halaman detail.
              Proses berjalan setiap hari pukul 02.15 setelah tanggal
              `tgl_selesai` terlewati.
            </p>
          </div>
        </div>

        <form onSubmit={saveSettings} className="space-y-4">
          {policies.map((option) => (
            <div
              key={option.value}
              className={`flex cursor-pointer gap-3 rounded-xl border p-4 ${
                policy === option.value
                  ? "border-blue-400 bg-blue-50/70"
                  : "border-slate-200 bg-white"
              }`}
            >
              <input
                type="radio"
                id={`completion-policy-${option.value}`}
                name="completion-policy"
                value={option.value}
                checked={policy === option.value}
                onChange={(event) => setPolicy(event.target.value)}
                className="mt-1"
              />
              <span>
                <label
                  htmlFor={`completion-policy-${option.value}`}
                  className="block cursor-pointer text-sm font-bold text-slate-900"
                >
                  {option.label}
                </label>
                <span className="mt-1 block text-xs leading-relaxed text-slate-600">
                  {option.description}
                </span>
              </span>
            </div>
          ))}
          <button
            type="submit"
            disabled={!policy || saving}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-xs font-bold text-white disabled:opacity-50"
          >
            <Save size={15} />
            {saving ? "Menyimpan..." : "Simpan Kebijakan"}
          </button>
        </form>
      </section>
    </div>
  );
}
