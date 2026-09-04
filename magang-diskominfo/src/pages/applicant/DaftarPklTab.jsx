import { useState, useEffect } from 'react'
import {
  Briefcase,
  UploadCloud,
  CheckCircle2,
  FolderCheck,
  AlertCircle,
  Users,
  UserPlus,
  Trash2,
  User,
} from 'lucide-react'
import api from '../../services/api'
import { useToast } from '../../components/Toast'
import { SectionHeader, BidangInfoCard, hitungDurasiBulan } from './ProfileShared'

export default function DaftarPklTab({
  user,
  bidangList = [],
  fetchApplications,
  onSuccess,
}) {
  const { toast } = useToast()

  const [submittingDaftar, setSubmittingDaftar] = useState(false)
  const [registrationType, setRegistrationType] = useState('individual')
  const [groupName, setGroupName] = useState('')
  const [members, setMembers] = useState([]) // max 5 extra members (total 6 with leader)

  const [daftarForm, setDaftarForm] = useState({
    nama_lengkap: '',
    jenis_kelamin: 'Perempuan',
    no_telephone: '',
    email: '',
    jenjang_pendidikan: 'Kuliah',
    asal_instansi: '',
    jurusan: '',
    tgl_mulai: '',
    tgl_selesai: '',
    bidang_id: bidangList[0]?.id || '',
  })

  // State berkas dokumen
  const [cvFile, setCvFile] = useState(null)
  const [suratPengantarFile, setSuratPengantarFile] = useState(null)

  // Sync state ketika objek user tersedia
  useEffect(() => {
    if (user) {
      setDaftarForm((prev) => ({
        ...prev,
        nama_lengkap: user.profile?.nama_lengkap || prev.nama_lengkap,
        no_telephone: user.profile?.no_whatsapp || prev.no_telephone,
        email: user.email || prev.email,
        asal_instansi: user.profile?.institusi || prev.asal_instansi,
        jurusan: user.profile?.jurusan || prev.jurusan,
      }))
    }
  }, [user])

  // Pastikan bidang_id memiliki nilai awal bila bidangList tersedia
  useEffect(() => {
    if (!daftarForm.bidang_id && bidangList.length > 0) {
      setDaftarForm((prev) => ({ ...prev, bidang_id: bidangList[0].id }))
    }
  }, [bidangList, daftarForm.bidang_id])

  const handleAddMember = () => {
    if (members.length >= 5) {
      toast('Maksimal total anggota kelompok adalah 6 orang (1 Ketua + 5 Anggota)', 'error')
      return
    }
    setMembers((prev) => [
      ...prev,
      { name: '', nim: '', email: '', phone: '', study_program: '' },
    ])
  }

  const handleRemoveMember = (idx) => {
    setMembers((prev) => prev.filter((_, i) => i !== idx))
  }

  const handleMemberChange = (idx, field, val) => {
    setMembers((prev) =>
      prev.map((m, i) => (i === idx ? { ...m, [field]: val } : m))
    )
  }

  // Kirim pengajuan PKL baru
  const handleAjukanPkl = async (e) => {
    e.preventDefault()
    if (!daftarForm.bidang_id) {
      toast('Silakan pilih bidang magang terlebih dahulu.', 'error')
      return
    }

    if (registrationType === 'group') {
      if (!groupName.trim()) {
        toast('Nama kelompok/tim wajib diisi.', 'error')
        return
      }
      for (let i = 0; i < members.length; i++) {
        if (!members[i].name.trim() || !members[i].nim.trim()) {
          toast(`Nama Lengkap dan NIM/NISN pada Anggota #${i + 2} wajib diisi.`, 'error')
          return
        }
      }
    }

    setSubmittingDaftar(true)
    try {
      const tglMulaiStr = daftarForm.tgl_mulai
      const tglSelesaiStr = daftarForm.tgl_selesai

      // Submit pengajuan aplikasi beserta file dokumen sekaligus (FormData)
      const formData = new FormData()
      formData.append('bidang_id', parseInt(daftarForm.bidang_id, 10))
      formData.append('tgl_mulai', tglMulaiStr)
      formData.append('tgl_selesai', tglSelesaiStr)
      
      if (cvFile) {
        formData.append('cv', cvFile)
      }
      
      if (suratPengantarFile) {
        formData.append('recommendation_letter', suratPengantarFile)
      }
      formData.append('nama_lengkap', daftarForm.nama_lengkap || '')
      formData.append('no_telephone', daftarForm.no_telephone || '')
      formData.append('asal_instansi', daftarForm.asal_instansi || '')
      formData.append('jurusan', daftarForm.jurusan || '')

      formData.append('registration_type', registrationType)
      if (registrationType === 'group') {
        formData.append('group_name', groupName)
        members.forEach((m, i) => {
          formData.append(`members[${i}][name]`, m.name || '')
          formData.append(`members[${i}][nim]`, m.nim || '')
          formData.append(`members[${i}][email]`, m.email || '')
          formData.append(`members[${i}][phone]`, m.phone || '')
          formData.append(`members[${i}][study_program]`, m.study_program || '')
        })
      }

      await api.post('/applications', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      if (fetchApplications) await fetchApplications()
      if (onSuccess) onSuccess()
    } catch (err) {
      const errors = err.response?.data?.errors
      if (errors) {
        const firstErr = Object.values(errors)[0][0]
        toast(firstErr, 'error')
      } else {
        const msg = err.response?.data?.message || 'Gagal mengirim pengajuan PKL.'
        toast(msg, 'error')
      }
    } finally {
      setSubmittingDaftar(false)
    }
  }

  const selectedBidang = bidangList.find(
    (b) => String(b.id) === String(daftarForm.bidang_id)
  )
  const isQuotaFull = selectedBidang ? selectedBidang.sisa_kuota <= 0 : false

  return (
    <form onSubmit={handleAjukanPkl}>
      {/* Card 1: Data Pendaftar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 sm:p-8 mb-6">
        <SectionHeader
          icon={Briefcase}
          title="Formulir Pendaftaran PKL"
          subtitle="Lengkapi data diri pendaftar dan pilih bidang magang yang tersedia di Diskominfo."
        />

        {/* SWITCHER TIPE PENDAFTARAN */}
        <div className="mb-6 p-4 rounded-xl bg-slate-50 border border-slate-200/80">
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
            Tipe Pendaftaran <span className="text-rose-600">*</span>
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setRegistrationType('individual')}
              className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all ${
                registrationType === 'individual'
                  ? 'bg-blue-50/80 border-blue-500 text-blue-900 shadow-xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <User
                size={20}
                className={
                  registrationType === 'individual'
                    ? 'text-blue-600'
                    : 'text-slate-400'
                }
              />
              <div>
                <p className="text-xs font-bold">Pendaftaran Individu</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Satu orang pemohon magang / PKL
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setRegistrationType('group')}
              className={`flex items-center gap-3 p-3.5 rounded-xl border text-left transition-all ${
                registrationType === 'group'
                  ? 'bg-blue-50/80 border-blue-500 text-blue-900 shadow-xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              <Users
                size={20}
                className={
                  registrationType === 'group'
                    ? 'text-blue-600'
                    : 'text-slate-400'
                }
              />
              <div>
                <p className="text-xs font-bold">Pendaftaran Kelompok</p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Tim magang (Maksimal 6 Anggota)
                </p>
              </div>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          {/* NAMA KELOMPOK (Muncul jika Kelompok) */}
          {registrationType === 'group' && (
            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <label className="text-xs font-bold text-slate-700">
                Nama Kelompok / Tim Magang <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                required
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200/80 bg-slate-50/40 hover:bg-white focus:bg-white text-sm font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all duration-200"
                placeholder="Contoh: Kelompok PKL Unpad 2026 / Tim Cyber"
              />
            </div>
          )}
          {/* Nama Lengkap * */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700">
              Nama Lengkap <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              required
              value={daftarForm.nama_lengkap}
              onChange={(e) =>
                setDaftarForm({
                  ...daftarForm,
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
              value={daftarForm.jenis_kelamin}
              onChange={(e) =>
                setDaftarForm({
                  ...daftarForm,
                  jenis_kelamin: e.target.value,
                })
              }
              className="w-full px-4 py-3 rounded-xl border border-slate-200/80 bg-slate-50/40 hover:bg-white focus:bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all duration-200"
            >
              <option value="Perempuan" className="text-sm">Perempuan</option>
              <option value="Laki-laki" className="text-sm">Laki-laki</option>
            </select>
          </div>

          {/* No. Telephone * */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700">
              No. Telephone <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              required
              value={daftarForm.no_telephone}
              onChange={(e) =>
                setDaftarForm({
                  ...daftarForm,
                  no_telephone: e.target.value,
                })
              }
              className="w-full px-4 py-3 rounded-xl border border-slate-200/80 bg-slate-50/40 hover:bg-white focus:bg-white text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all duration-200"
              placeholder="081234567890"
            />
          </div>

          {/* Email * */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700">
              Email <span className="text-rose-600">*</span>
            </label>
            <input
              type="email"
              required
              value={daftarForm.email}
              onChange={(e) =>
                setDaftarForm({ ...daftarForm, email: e.target.value })
              }
              className="w-full px-4 py-3 rounded-xl border border-slate-200/80 bg-slate-50/40 hover:bg-white focus:bg-white text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all duration-200"
              placeholder="maura@gmail.com"
            />
          </div>

          {/* Jenjang Pendidikan * */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700">
              Jenjang Pendidikan <span className="text-rose-600">*</span>
            </label>
            <select
              value={daftarForm.jenjang_pendidikan}
              onChange={(e) =>
                setDaftarForm({
                  ...daftarForm,
                  jenjang_pendidikan: e.target.value,
                })
              }
              className="w-full px-4 py-3 rounded-xl border border-slate-200/80 bg-slate-50/40 hover:bg-white focus:bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all duration-200"
            >
              <option value="Kuliah" className="text-sm">Kuliah</option>
              <option value="SMA" className="text-sm">SMA</option>
              <option value="SMK" className="text-sm">SMK</option>
            </select>
          </div>

          {/* Asal Instansi * */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700">
              Asal Instansi <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              required
              value={daftarForm.asal_instansi}
              onChange={(e) =>
                setDaftarForm({
                  ...daftarForm,
                  asal_instansi: e.target.value,
                })
              }
              className="w-full px-4 py-3 rounded-xl border border-slate-200/80 bg-slate-50/40 hover:bg-white focus:bg-white text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all duration-200"
              placeholder="Universitas / Sekolah"
            />
          </div>

          {/* Jurusan * */}
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label className="text-xs font-bold text-slate-700">
              Jurusan <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              required
              value={daftarForm.jurusan}
              onChange={(e) =>
                setDaftarForm({ ...daftarForm, jurusan: e.target.value })
              }
              className="w-full px-4 py-3 rounded-xl border border-slate-200/80 bg-slate-50/40 hover:bg-white focus:bg-white text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all duration-200"
              placeholder="Sistem Informasi"
            />
          </div>

          {/* Tanggal Mulai * */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700">
              Tanggal Mulai <span className="text-rose-600">*</span>
            </label>
            <input
              type="date"
              required
              value={daftarForm.tgl_mulai}
              onChange={(e) =>
                setDaftarForm({ ...daftarForm, tgl_mulai: e.target.value })
              }
              className="w-full px-4 py-3 rounded-xl border border-slate-200/80 bg-slate-50/40 hover:bg-white focus:bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all duration-200"
            />
          </div>

          {/* Tanggal Selesai * */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-bold text-slate-700">
              Tanggal Selesai <span className="text-rose-600">*</span>
            </label>
            <input
              type="date"
              required
              min={daftarForm.tgl_mulai}
              value={daftarForm.tgl_selesai}
              onChange={(e) =>
                setDaftarForm({ ...daftarForm, tgl_selesai: e.target.value })
              }
              className="w-full px-4 py-3 rounded-xl border border-slate-200/80 bg-slate-50/40 hover:bg-white focus:bg-white text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all duration-200"
            />
            {daftarForm.tgl_mulai && daftarForm.tgl_selesai && (
              <span className="text-xs font-medium text-blue-600 mt-1">
                Estimasi Durasi Magang: {hitungDurasiBulan(daftarForm.tgl_mulai, daftarForm.tgl_selesai)}
              </span>
            )}
          </div>

          {/* Pilihan Bidang * (Full Width with Info Card below) */}
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label className="text-xs font-bold text-slate-700">
              Pilihan Bidang <span className="text-rose-600">*</span>
            </label>
            <select
              required
              value={daftarForm.bidang_id}
              onChange={(e) =>
                setDaftarForm({ ...daftarForm, bidang_id: e.target.value })
              }
              className="w-full px-4 py-3 rounded-xl border border-slate-200/80 bg-slate-50/40 hover:bg-white focus:bg-white text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition-all duration-200"
            >
              {bidangList.map((b) => (
                <option
                  key={b.id}
                  value={b.id}
                  disabled={b.sisa_kuota <= 0}
                  className="text-sm"
                >
                  {b.nama_bidang}{' '}
                  {b.sisa_kuota <= 0
                    ? '(Penuh)'
                    : `(Sisa Kuota: ${b.sisa_kuota})`}
                </option>
              ))}
            </select>

            {/* Reusable Bidang Info Card */}
            <BidangInfoCard selectedBidang={selectedBidang} />
          </div>
        </div>
      </div>

      {/* Card 1.5: Data Anggota Kelompok (Muncul jika Kelompok) */}
      {registrationType === 'group' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 sm:p-8 mb-6 animate-fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                <Users size={20} />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900">
                  Data Anggota Kelompok
                </h3>
                <p className="text-xs text-slate-500">
                  Ketua kelompok otomatis menggunakan akun Anda. Tambahkan hingga 5 anggota tim lainnya.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddMember}
              disabled={members.length >= 5}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 font-semibold text-xs transition-all disabled:opacity-50"
            >
              <UserPlus size={15} />
              <span>Tambah Anggota ({members.length + 1}/6)</span>
            </button>
          </div>

          <div className="space-y-6">
            {/* ANGGOTA 1 (LEADER) */}
            <div className="p-4 rounded-xl border border-blue-200 bg-blue-50/40">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-extrabold text-blue-800 uppercase tracking-wider">
                  Anggota 1 — Ketua Kelompok (Anda)
                </span>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-600 text-white">
                  Ketua Tim
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-700 font-medium">
                <div>
                  <span className="text-slate-400 block text-[11px]">Nama Lengkap</span>
                  <span className="font-bold text-slate-900">{daftarForm.nama_lengkap || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Email</span>
                  <span>{daftarForm.email || '-'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">No. Telephone</span>
                  <span>{daftarForm.no_telephone || '-'}</span>
                </div>
              </div>
            </div>

            {/* ANGGOTA TAMBAHAN (MEMBER 2 - 6) */}
            {members.map((member, index) => (
              <div
                key={index}
                className="p-5 rounded-xl border border-slate-200 bg-slate-50/50 space-y-4 relative"
              >
                <div className="flex items-center justify-between border-b border-slate-200/60 pb-3">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    Anggota #{index + 2} — Anggota Tim
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveMember(index)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-rose-600 hover:bg-rose-50 text-xs font-semibold transition-colors"
                  >
                    <Trash2 size={14} />
                    <span>Hapus</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Nama Lengkap Anggota <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Nama lengkap anggota tim"
                      value={member.name}
                      onChange={(e) => handleMemberChange(index, 'name', e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                      NIM / NISN Anggota <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Nomor Induk Mahasiswa/Siswa"
                      value={member.nim}
                      onChange={(e) => handleMemberChange(index, 'nim', e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                      Jurusan / Program Studi
                    </label>
                    <input
                      type="text"
                      placeholder="Contoh: Teknik Informatika"
                      value={member.study_program}
                      onChange={(e) => handleMemberChange(index, 'study_program', e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1">
                      No. WhatsApp / Telepon
                    </label>
                    <input
                      type="text"
                      placeholder="08xxxxxxxxxx"
                      value={member.phone}
                      onChange={(e) => handleMemberChange(index, 'phone', e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-800 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Card 2: Bagian Dokumen Persyaratan */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 sm:p-8 mb-6">
        <SectionHeader
          icon={FolderCheck}
          title="Unggah Dokumen Persyaratan"
          subtitle="Unggah berkas dalam format PDF atau gambar (JPG/PNG), maksimal 5 MB per file."
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* CV Card */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-slate-700">
              Curriculum Vitae (CV) <span className="text-slate-400 font-normal">(Opsional)</span>
            </label>
            {!cvFile ? (
              <label className="border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-2xl p-6 text-center cursor-pointer bg-slate-50/40 hover:bg-blue-50/20 transition-all duration-200 flex flex-col items-center justify-center min-h-[150px] group">
                <UploadCloud
                  className="text-slate-400 group-hover:text-blue-600 mb-2.5 transition-colors"
                  size={28}
                />
                <span className="text-xs font-semibold text-slate-700 group-hover:text-blue-700">
                  Pilih atau Tarik File
                </span>
                <span className="text-[11px] text-slate-400 mt-1">
                  PDF / JPG • Max 5 MB
                </span>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={(e) => setCvFile(e.target.files[0] || null)}
                  className="hidden"
                />
              </label>
            ) : (
              <div className="flex flex-col justify-between p-4 rounded-2xl border border-blue-200 bg-blue-50/30 min-h-[150px]">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2
                    size={18}
                    className="text-emerald-600 shrink-0 mt-0.5"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-800 truncate">
                      {cvFile.name || 'CV_Pemohon.pdf'}
                    </p>
                    <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">
                      Siap Diunggah
                    </p>
                  </div>
                </div>
                <label className="text-xs text-blue-600 hover:text-blue-800 font-bold cursor-pointer text-right mt-3">
                  Ganti File
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg"
                    onChange={(e) => setCvFile(e.target.files[0] || null)}
                    className="hidden"
                  />
                </label>
              </div>
            )}
          </div>



          {/* Surat Pengantar Card */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-bold text-slate-700">
              Surat Pengantar Kampus <span className="text-rose-600">*</span>
            </label>
            {!suratPengantarFile ? (
              <label className="border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-2xl p-6 text-center cursor-pointer bg-slate-50/40 hover:bg-blue-50/20 transition-all duration-200 flex flex-col items-center justify-center min-h-[150px] group">
                <UploadCloud
                  className="text-slate-400 group-hover:text-blue-600 mb-2.5 transition-colors"
                  size={28}
                />
                <span className="text-xs font-semibold text-slate-700 group-hover:text-blue-700">
                  Pilih atau Tarik File
                </span>
                <span className="text-[11px] text-slate-400 mt-1">
                  PDF / JPG • Max 5 MB
                </span>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg"
                  onChange={(e) =>
                    setSuratPengantarFile(e.target.files[0] || null)
                  }
                  className="hidden"
                />
              </label>
            ) : (
              <div className="flex flex-col justify-between p-4 rounded-2xl border border-blue-200 bg-blue-50/30 min-h-[150px]">
                <div className="flex items-start gap-2.5">
                  <CheckCircle2
                    size={18}
                    className="text-emerald-600 shrink-0 mt-0.5"
                  />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-800 truncate">
                      {suratPengantarFile.name || 'Surat_Pengantar.pdf'}
                    </p>
                    <p className="text-[11px] text-emerald-700 font-semibold mt-0.5">
                      Siap Diunggah
                    </p>
                  </div>
                </div>
                <label className="text-xs text-blue-600 hover:text-blue-800 font-bold cursor-pointer text-right mt-3">
                  Ganti File
                  <input
                    type="file"
                    accept=".pdf,.png,.jpg,.jpeg"
                    onChange={(e) =>
                      setSuratPengantarFile(e.target.files[0] || null)
                    }
                    className="hidden"
                  />
                </label>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Warning Kuota & Submit Section */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        {isQuotaFull ? (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 flex items-center gap-3 text-xs font-semibold w-full sm:w-auto">
            <AlertCircle size={18} className="shrink-0 text-rose-600" />
            <span>
              Maaf, kuota magang pada bidang{' '}
              <strong>{selectedBidang?.nama_bidang}</strong> sudah penuh.
            </span>
          </div>
        ) : (
          <div className="text-xs text-slate-500 font-medium">
            Pastikan seluruh data dan dokumen yang terunggah sudah benar
            sebelum mengirim pendaftaran.
          </div>
        )}

        <button
          type="submit"
          disabled={submittingDaftar || isQuotaFull}
          className={`w-full sm:w-auto px-8 py-3.5 rounded-xl font-semibold text-sm transition-all duration-200 flex items-center justify-center gap-2 shadow-sm ${
            !isQuotaFull
              ? 'bg-blue-600 text-white hover:bg-blue-700 active:scale-[0.99] hover:shadow'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
          }`}
        >
          {submittingDaftar
            ? 'Mengajukan...'
            : isQuotaFull
              ? 'Kuota Bidang Ini Penuh'
              : 'Kirim Pengajuan PKL'}
        </button>
      </div>
    </form>
  )
}
