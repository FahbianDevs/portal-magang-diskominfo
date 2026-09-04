import { useState, useEffect } from 'react'
import { User, BookOpen, ShieldCheck, Eye, EyeOff } from 'lucide-react'
import api from '../../services/api'
import { useToast } from '../../components/Toast'
import { SectionHeader } from './ProfileShared'

export default function InformasiPribadiTab({ user, updateUser }) {
  const { toast } = useToast()

  const [savingProfile, setSavingProfile] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [profileForm, setProfileForm] = useState({
    nama_lengkap: '',
    jenis_kelamin: 'Perempuan',
    no_whatsapp: '',
    nik_nisn_nim: '',
    institusi: '',
    jurusan: '',
    alamat: '',
    email: '',
    password: '',
  })

  // Sync state ketika objek user tersedia
  useEffect(() => {
    if (user) {
      setProfileForm((prev) => ({
        ...prev,
        nama_lengkap: user.profile?.nama_lengkap || prev.nama_lengkap,
        no_whatsapp: user.profile?.no_whatsapp || prev.no_whatsapp,
        nik_nisn_nim: user.profile?.nik_nisn_nim || prev.nik_nisn_nim,
        institusi: user.profile?.institusi || prev.institusi,
        jurusan: user.profile?.jurusan || prev.jurusan,
        alamat: user.profile?.alamat || prev.alamat,
        email: user.email || prev.email,
      }))
    }
  }, [user])

  // Simpan perubahan profil di tab PROFILE
  const handleSaveProfile = async (e) => {
    e.preventDefault()
    setSavingProfile(true)
    try {
      const formData = new FormData()
      formData.append('nama_lengkap', profileForm.nama_lengkap || '')
      formData.append('no_whatsapp', profileForm.no_whatsapp || '')
      formData.append('nik_nisn_nim', profileForm.nik_nisn_nim || '-')
      formData.append('institusi', profileForm.institusi || 'Belum diisi')
      formData.append('jurusan', profileForm.jurusan || 'Belum diisi')
      formData.append('alamat', profileForm.alamat || '')
      
      if (profileForm.password && profileForm.password.trim()) {
        formData.append('password', profileForm.password)
      }
      
      if (profileForm.foto_profil instanceof File) {
        formData.append('foto_profil', profileForm.foto_profil)
      }
      
      // Axios may require `_method: PUT` if we use POST for file upload in Laravel
      formData.append('_method', 'PUT')

      const res = await api.post('/auth/profile', formData)
      if (updateUser && res.data.data) {
        updateUser(res.data.data)
      }
      toast('Profil berhasil diperbarui!', 'success')
    } catch (err) {
      toast(
        err.response?.data?.message || 'Gagal memperbarui profil.',
        'error'
      )
    } finally {
      setSavingProfile(false)
    }
  }

  return (
    <form onSubmit={handleSaveProfile} className="space-y-6">
      {/* Card 1: Identitas Diri & Foto Profil */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 sm:p-8">
        <SectionHeader
          icon={User}
          title="Identitas & Kontak Aktif"
          subtitle="Informasi utama diri Anda yang digunakan oleh admin untuk keperluan verifikasi."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Foto Profil */}
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label className="text-xs font-bold text-slate-700">
              Foto Profil
            </label>
            <div className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200/80 bg-slate-50/50">
              <div className="flex items-center gap-3">
                {profileForm.foto_profil instanceof File ? (
                  <img src={URL.createObjectURL(profileForm.foto_profil)} alt="Preview" className="w-10 h-10 rounded-full object-cover border border-slate-300" />
                ) : user?.profile?.foto_profil ? (
                  <img src={user.profile.foto_profil} alt="Foto Profil" className="w-10 h-10 rounded-full object-cover border border-slate-300" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-blue-100/70 border border-blue-200/80 flex items-center justify-center text-blue-700 font-bold text-xs">
                    {profileForm.nama_lengkap
                      ? profileForm.nama_lengkap.charAt(0).toUpperCase()
                      : 'U'}
                  </div>
                )}
                <span className="text-sm text-slate-700 font-medium truncate max-w-[150px] sm:max-w-[200px]">
                  {profileForm.foto_profil instanceof File ? profileForm.foto_profil.name : (user?.profile?.foto_profil ? 'Foto terunggah' : 'Belum ada foto')}
                </span>
              </div>
              <div>
                <input
                  type="file"
                  id="foto_profil_input"
                  accept="image/png, image/jpeg, image/jpg"
                  className="hidden"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setProfileForm({ ...profileForm, foto_profil: e.target.files[0] });
                    }
                  }}
                />
                <label
                  htmlFor="foto_profil_input"
                  className="cursor-pointer px-4 py-2 rounded-xl bg-white border border-slate-200/80 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors shadow-xs"
                >
                  Ganti File
                </label>
              </div>
            </div>
          </div>

          {/* Nama Lengkap * */}
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label className="text-xs font-bold text-slate-700">
              Nama Lengkap <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              required
              value={profileForm.nama_lengkap}
              onChange={(e) =>
                setProfileForm({
                  ...profileForm,
                  nama_lengkap: e.target.value,
                })
              }
              className="w-full px-4 py-3 rounded-xl border border-slate-200/80 bg-slate-50/40 hover:bg-white focus:bg-white text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all duration-200"
              placeholder="Maura Resky"
            />
          </div>

          {/* Jenis Kelamin * */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700">
              Jenis Kelamin <span className="text-rose-600">*</span>
            </label>
            <select
              value={profileForm.jenis_kelamin}
              onChange={(e) =>
                setProfileForm({
                  ...profileForm,
                  jenis_kelamin: e.target.value,
                })
              }
              className="w-full px-4 py-3 rounded-xl border border-slate-200/80 bg-slate-50/40 hover:bg-white focus:bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all duration-200"
            >
              <option value="Perempuan">Perempuan</option>
              <option value="Laki-laki">Laki-laki</option>
            </select>
          </div>

          {/* No. Telephone / WhatsApp * */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700">
              No. Telephone / WhatsApp{' '}
              <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              required
              value={profileForm.no_whatsapp}
              onChange={(e) =>
                setProfileForm({
                  ...profileForm,
                  no_whatsapp: e.target.value,
                })
              }
              className="w-full px-4 py-3 rounded-xl border border-slate-200/80 bg-slate-50/40 hover:bg-white focus:bg-white text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all duration-200"
              placeholder="081234567890"
            />
          </div>
        </div>
      </div>

      {/* Card 2: Informasi Akademik */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 sm:p-8">
        <SectionHeader
          icon={BookOpen}
          title="Informasi Akademik & Domisili"
          subtitle="Riwayat pendidikan, nomor induk, serta kampus atau sekolah asal Anda."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Nomor Induk * */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700">
              Nomor Induk Siswa / Mahasiswa{' '}
              <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              required
              value={profileForm.nik_nisn_nim}
              onChange={(e) =>
                setProfileForm({
                  ...profileForm,
                  nik_nisn_nim: e.target.value,
                })
              }
              className="w-full px-4 py-3 rounded-xl border border-slate-200/80 bg-slate-50/40 hover:bg-white focus:bg-white text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all duration-200"
              placeholder="102022330310"
            />
          </div>

          {/* Institusi */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700">
              Institusi / Sekolah / Kampus
            </label>
            <input
              type="text"
              value={profileForm.institusi}
              onChange={(e) =>
                setProfileForm({
                  ...profileForm,
                  institusi: e.target.value,
                })
              }
              className="w-full px-4 py-3 rounded-xl border border-slate-200/80 bg-slate-50/40 hover:bg-white focus:bg-white text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all duration-200"
              placeholder="Universitas / Sekolah Anda"
            />
          </div>

          {/* Jurusan */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700">
              Jurusan / Program Studi
            </label>
            <input
              type="text"
              value={profileForm.jurusan}
              onChange={(e) =>
                setProfileForm({
                  ...profileForm,
                  jurusan: e.target.value,
                })
              }
              className="w-full px-4 py-3 rounded-xl border border-slate-200/80 bg-slate-50/40 hover:bg-white focus:bg-white text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all duration-200"
              placeholder="Sistem Informasi"
            />
          </div>

          {/* Alamat */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700">
              Alamat Domisili
            </label>
            <input
              type="text"
              value={profileForm.alamat}
              onChange={(e) =>
                setProfileForm({
                  ...profileForm,
                  alamat: e.target.value,
                })
              }
              className="w-full px-4 py-3 rounded-xl border border-slate-200/80 bg-slate-50/40 hover:bg-white focus:bg-white text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all duration-200"
              placeholder="Alamat Lengkap"
            />
          </div>
        </div>
      </div>

      {/* Card 3: Keamanan Akun */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 sm:p-8">
        <SectionHeader
          icon={ShieldCheck}
          title="Keamanan & Akses Akun"
          subtitle="Kelola alamat email terdaftar dan kata sandi untuk masuk ke dalam portal."
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700 flex items-center justify-between">
              <span>Email Terdaftar</span>
              <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                Terverifikasi
              </span>
            </label>
            <input
              type="email"
              disabled
              value={profileForm.email}
              className="w-full px-4 py-3 rounded-xl border border-slate-200/80 text-sm font-medium text-slate-500 bg-slate-100/70 cursor-not-allowed"
            />
          </div>

          {/* Kata Sandi */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700">
              Kata Sandi Baru
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={profileForm.password}
                onChange={(e) =>
                  setProfileForm({
                    ...profileForm,
                    password: e.target.value,
                  })
                }
                className="w-full px-4 py-3 rounded-xl border border-slate-200/80 bg-slate-50/40 hover:bg-white focus:bg-white text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all duration-200"
                placeholder="••••••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            <span className="text-[11px] text-slate-400">
              Kosongkan jika tidak ingin mengubah kata sandi.
            </span>
          </div>
        </div>

        {/* Submit Bar */}
        <div className="pt-6 border-t border-slate-100 mt-6 flex justify-end">
          <button
            type="submit"
            disabled={savingProfile}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-semibold text-sm shadow-sm hover:shadow transition-all duration-200 disabled:opacity-60"
          >
            {savingProfile ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </div>
      </div>
    </form>
  )
}
