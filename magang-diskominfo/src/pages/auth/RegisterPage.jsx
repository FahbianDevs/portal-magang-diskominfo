import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useToast } from "../../components/Toast";
import { Eye, EyeOff, AlertCircle } from "lucide-react";
import api from "../../services/api";

export default function RegisterPage() {
  const { toast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nama_lengkap: "",
    nik_nisn_nim: "",
    email: "",
    password: "",
    password_confirmation: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrorMsg("");
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (!formData.nama_lengkap.trim() || !formData.nik_nisn_nim.trim()) {
      setErrorMsg("Nama Lengkap dan Nomor Induk Siswa/Mahasiswa wajib diisi.");
      return;
    }

    if (formData.password !== formData.password_confirmation) {
      setErrorMsg("Konfirmasi Kata Sandi tidak cocok.");
      return;
    }

    if (formData.password.length < 8) {
      setErrorMsg("Kata Sandi minimal 8 karakter.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        nama_lengkap: formData.nama_lengkap.trim(),
        nik_nisn_nim: formData.nik_nisn_nim.trim(),
        email: formData.email.trim() || null,
        password: formData.password,
        password_confirmation: formData.password_confirmation,
        institusi: "Belum diisi",
        jurusan: "Belum diisi",
        no_whatsapp: "-",
      };

      const res = await api.post("/auth/register", payload);

      const { otp_code, email } = res.data.data;

      const requiresOtp = res.data.data?.requires_otp !== false && !!email;

      if (requiresOtp) {
        toast(
          "Pendaftaran berhasil! Silakan verifikasi kode OTP Anda.",
          "success",
        );

        navigate("/verify-otp", {
          state: {
            email: email || formData.email,
            otp_code: otp_code || null,
          },
        });
      } else {
        toast(
          "Pendaftaran berhasil! Silakan masuk menggunakan NIK Anda.",
          "success",
        );

        navigate("/masuk");
      }
    } catch (err) {
      const errors = err.response?.data?.errors;

      if (errors) {
        const firstErr = Object.values(errors)[0][0];

        setErrorMsg(firstErr);
      } else {
        const msg =
          err.response?.data?.message ||
          "Pendaftaran gagal. Periksa kembali data diri Anda.";

        setErrorMsg(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-2">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-sans text-4xl font-extrabold text-slate-900 tracking-tight mb-2">
          Daftar Akun
        </h1>

        <p className="text-sm text-slate-500 font-medium">
          Daftarkan akunmu dan nikmati akses ke semua informasi.
        </p>
      </div>

      {/* Alert Error */}
      {errorMsg && (
        <div
          role="alert"
          aria-live="assertive"
          className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3 text-rose-700"
        >
          <AlertCircle size={20} className="shrink-0 mt-0.5" />

          <p className="text-sm font-semibold">{errorMsg}</p>
        </div>
      )}

      {/* Formulir */}
      <form onSubmit={handleRegister} className="space-y-5">
        {/* Nama Lengkap */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="register-name"
            className="font-sans font-bold text-xs text-slate-500 uppercase tracking-wider"
          >
            Nama Lengkap
          </label>

          <input
            type="text"
            id="register-name"
            name="nama_lengkap"
            required
            value={formData.nama_lengkap}
            onChange={handleChange}
            className="font-sans text-sm px-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50/40 focus:bg-white focus:border-blue-600 outline-none transition-all w-full text-slate-900 font-medium placeholder-slate-400"
            placeholder="Nama Anda"
          />
        </div>

        {/* Nomor Induk Siswa/Mahasiswa */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="register-identifier"
            className="font-sans font-bold text-xs text-slate-500 uppercase tracking-wider"
          >
            Nomor Induk Siswa/Mahasiswa
          </label>

          <input
            type="text"
            id="register-identifier"
            name="nik_nisn_nim"
            required
            value={formData.nik_nisn_nim}
            onChange={handleChange}
            className="font-sans text-sm px-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50/40 focus:bg-white focus:border-blue-600 outline-none transition-all w-full text-slate-900 font-medium placeholder-slate-400"
            placeholder="123456789"
          />
        </div>

        {/* E-mail */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="register-email"
            className="font-sans font-bold text-xs text-slate-500 uppercase tracking-wider"
          >
            E-mail
          </label>

          <input
            type="email"
            id="register-email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className="font-sans text-sm px-4 py-3.5 rounded-xl border border-slate-200 bg-slate-50/40 focus:bg-white focus:border-blue-600 outline-none transition-all w-full text-slate-900 font-medium placeholder-slate-400"
            placeholder="Anda@gmail.com"
          />
        </div>

        {/* Kata Sandi */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="register-password"
            className="font-sans font-bold text-xs text-slate-500 uppercase tracking-wider"
          >
            Kata Sandi
          </label>

          <div className="relative w-full">
            <input
              type={showPassword ? "text" : "password"}
              id="register-password"
              name="password"
              required
              value={formData.password}
              onChange={handleChange}
              className="font-sans text-sm pl-4 pr-12 py-3.5 rounded-xl border border-slate-200 bg-slate-50/40 focus:bg-white focus:border-blue-600 outline-none transition-all w-full text-slate-900 font-medium"
            />

            <button
              type="button"
              aria-label={
                showPassword ? "Sembunyikan Kata Sandi" : "Tampilkan Kata Sandi"
              }
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors focus:outline-none"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* Konfirmasi Kata Sandi */}
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="register-password-confirmation"
            className="font-sans font-bold text-xs text-slate-500 uppercase tracking-wider"
          >
            Konfirmasi Kata Sandi
          </label>

          <div className="relative w-full">
            <input
              type={showConfirmPassword ? "text" : "password"}
              id="register-password-confirmation"
              name="password_confirmation"
              required
              value={formData.password_confirmation}
              onChange={handleChange}
              className="font-sans text-sm pl-4 pr-12 py-3.5 rounded-xl border border-slate-200 bg-slate-50/40 focus:bg-white focus:border-blue-600 outline-none transition-all w-full text-slate-900 font-medium"
            />

            <button
              type="button"
              aria-label={
                showConfirmPassword
                  ? "Sembunyikan Konfirmasi Kata Sandi"
                  : "Tampilkan Konfirmasi Kata Sandi"
              }
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors focus:outline-none"
            >
              {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* Tombol Daftar */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 rounded-xl bg-[#2a4d87] text-white font-sans font-bold hover:bg-[#1f3b68] hover:shadow-lg transition-all duration-300 tracking-wide mt-2 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />

              <span>Mendaftarkan...</span>
            </>
          ) : (
            <span>Daftar</span>
          )}
        </button>
      </form>

      {/* Tautan Masuk */}
      <div className="mt-8 text-center text-sm font-semibold text-slate-500">
        Sudah punya akun?{" "}
        <Link to="/masuk" className="text-[#009bde] hover:underline font-bold">
          Masuk
        </Link>
      </div>
    </div>
  );
}
