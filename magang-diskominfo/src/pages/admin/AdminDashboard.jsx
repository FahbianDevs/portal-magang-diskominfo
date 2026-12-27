import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useToast } from '../../components/Toast'
import {
  Users,
  Briefcase,
  CheckCircle2,
  Clock,
  XCircle,
  Search,
  Filter,
  Eye,
  Check,
  X,
  AlertTriangle,
  RefreshCw,
  Calendar,
  Building2,
  FolderSearch,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  FileText,
  Download,
  ExternalLink,
  Mail,
  Phone,
  MapPin,
  User,
  FolderOpen,
  Award,
} from 'lucide-react'
import api from '../../services/api'
import { useSocket } from '../../hooks'
import AdminCompletionPanel from './AdminCompletionPanel'

/* ── COMPONENT REUSABLE: STATUS BADGE ─────────────────────────── */
function AdminStatusBadge({ status }) {
  const s = (status || 'menunggu_verifikasi').toLowerCase()
  if (s === 'selesai') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200/70 text-xs font-bold">
        <CheckCircle2 size={13} className="text-blue-600" />
        <span>Selesai PKL</span>
      </span>
    )
  }
  if (s === 'diterima' || s === 'approved') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-xs font-bold">
        <CheckCircle2 size={13} className="text-emerald-600" />
        <span>Diterima</span>
      </span>
    )
  }
  if (s === 'ditolak' || s === 'rejected') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200/70 text-xs font-bold">
        <XCircle size={13} className="text-rose-600" />
        <span>Ditolak</span>
      </span>
    )
  }
  if (s === 'revisi') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200/70 text-xs font-bold">
        <AlertTriangle size={13} className="text-amber-600" />
        <span>Revisi</span>
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200/70 text-xs font-bold">
      <Clock size={13} className="text-blue-600" />
      <span>Menunggu</span>
    </span>
  )
}

/* ── COMPONENT REUSABLE: STAT CARD ────────────────────────────── */
function AdminStatCard({ title, count, subtitle, tagText, icon: Icon, tagColorClass, iconColorClass }) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs hover:shadow-sm transition-all duration-200 flex flex-col justify-between">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
            {title}
          </p>
          <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2 tracking-tight">
            {count}
          </h3>
        </div>
        <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${iconColorClass}`}>
          <Icon size={20} />
        </div>
      </div>
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end text-xs font-medium">
        <span className={`font-bold ${tagColorClass}`}>{tagText}</span>
      </div>
    </div>
  )
}

/* ── COMPONENT REUSABLE: DOCUMENT CARD ────────────────────────── */
function DocumentCard({ doc, slotLabel, onPreview, onDownload }) {
  return (
    <div
      className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
        doc
          ? 'border-slate-200/80 bg-white hover:shadow-2xs hover:border-blue-300'
          : 'border-dashed border-slate-200 bg-slate-50/50'
      }`}
    >
      <div className="flex items-center gap-3.5">
        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
            doc
              ? 'bg-blue-50 text-blue-600 border border-blue-100'
              : 'bg-slate-100 text-slate-400'
          }`}
        >
          <FileText size={20} />
        </div>
        <div className="overflow-hidden">
          <p className="text-xs font-bold text-slate-900 uppercase tracking-wide">
            {slotLabel}
          </p>
          {doc ? (
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-slate-700 font-semibold truncate max-w-[240px]">
                {doc.original_name}
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 border border-slate-200">
                {doc.file_size || 'PDF/JPG'}
              </span>
            </div>
          ) : (
            <p className="text-xs text-slate-400 italic mt-0.5">
              Pemohon belum melampirkan berkas ini
            </p>
          )}
        </div>
      </div>

      {doc && (
        <div className="flex items-center gap-2 sm:self-center">
          <button
            type="button"
            onClick={() => onPreview(doc.id, doc.mime_type)}
            className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs inline-flex items-center gap-1.5 transition-all shadow-2xs"
            title="Buka pratinjau dokumen di tab baru"
          >
            <Eye size={14} />
            <span>Lihat</span>
          </button>
          <button
            type="button"
            onClick={() => onDownload(doc.id, doc.original_name)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs inline-flex items-center gap-1.5 transition-all shadow-2xs"
            title="Unduh file dokumen ke perangkat"
          >
            <Download size={14} />
            <span>Unduh</span>
          </button>
        </div>
      )}
    </div>
  )
}

export default function AdminDashboard() {
  const { toast } = useToast()
  const { subscribe, isConnected, onlineCount, reconnectCount } = useSocket()

  const [stats, setStats] = useState({
    total: 0,
    menunggu: 0,
    diterima: 0,
    ditolak: 0,
    selesai: 0,
  })
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)

  // Filters
  const [filterStatus, setFilterStatus] = useState('semua')
  const [searchQuery, setSearchQuery] = useState('')

  // Modal Detail & Dokumen
  const [detailModal, setDetailModal] = useState({
    open: false,
    loading: false,
    data: null,
  })

  // Action Modal Change Status
  const [actionModal, setActionModal] = useState({
    open: false,
    appId: null,
    status: '',
    note: '',
    signatory_name: 'Kepala Dinas Komunikasi dan Informatika',
    tgl_mulai: '',
    tgl_selesai: '',
  })
  const [processing, setProcessing] = useState(false)

  const fetchApplications = async () => {
    try {
      setLoading(true)
      const params = {}
      if (filterStatus !== 'semua') params.status = filterStatus
      if (searchQuery.trim()) params.search = searchQuery.trim()

      const res = await api.get('/applications', { params })
      let data = res.data?.data || []

      // Fetch stats riil dari backend khusus admin agar selalu akurat meski terpengaruh filter paginasi
      try {
        const statsRes = await api.get('/dashboard/stats')
        if (statsRes.data?.data?.applications) {
          const appStats = statsRes.data.data.applications
          setStats({
            total: appStats.total,
            menunggu: appStats.menunggu_verifikasi,
            diterima: appStats.diterima,
            ditolak: appStats.ditolak,
            selesai: appStats.selesai || 0,
          })
        }
      } catch (err) {
        // Fallback hitung manual jika endpoint gagal (misal untuk user biasa)
        setStats({
          total: data.length,
          menunggu: data.filter((i) =>
            !i.status ||
            i.status.toLowerCase() === 'menunggu_verifikasi' ||
            i.status.toLowerCase() === 'menunggu'
          ).length,
          diterima: data.filter((i) => i.status && (i.status.toLowerCase() === 'diterima' || i.status.toLowerCase() === 'approved')).length,
          ditolak: data.filter((i) => i.status && (i.status.toLowerCase() === 'ditolak' || i.status.toLowerCase() === 'rejected')).length,
          selesai: data.filter((i) => i.status === 'selesai').length,
        })
      }

      // Fallback filter lokal jika backend tidak memfilter (misal saat terdeteksi role 'user')
      if (filterStatus !== 'semua') {
        data = data.filter((i) => i.status?.toLowerCase() === filterStatus)
      }

      setApplications(data)
    } catch {
      toast('Gagal memuat daftar pendaftaran PKL.', 'error')
    } finally {
      setLoading(false)
    }
  }

  const fetchApplicationsRef = useRef(fetchApplications)

  useEffect(() => {
    fetchApplicationsRef.current = fetchApplications
  }, [fetchApplications])

  useEffect(() => {
    fetchApplications()
  }, [filterStatus])

  useEffect(() => {
    if (reconnectCount > 0) {
      fetchApplicationsRef.current()
    }
  }, [reconnectCount])

  // Real-Time Socket Subscriptions
  useEffect(() => {
    const unsubCreated = subscribe('application:created', (newApp) => {
      console.log('[RealTime Admin] New application received:', newApp)
      toast(`📬 Pengajuan baru dari ${newApp.user?.profile?.nama_lengkap || 'Pemohon'}`, 'info')
      fetchApplications()
    })

    const unsubUpdated = subscribe('application:updated', (updatedApp) => {
      console.log('[RealTime Admin] Application updated:', updatedApp)
      fetchApplications()
    })

    const unsubUserCreated = subscribe('user:created', (userData) => {
      console.log('[RealTime Admin] New user registered:', userData)
      toast(`👤 Pemohon baru mendaftar: ${userData.nama_lengkap || userData.email}`, 'info')
    })

    return () => {
      unsubCreated()
      unsubUpdated()
      unsubUserCreated()
    }
  }, [subscribe, filterStatus, searchQuery])

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    fetchApplications()
  }

  // Buka detail & dokumen pengajuan
  const openDetailModal = async (appId) => {
    setDetailModal({ open: true, loading: true, data: null })
    try {
      const res = await api.get(`/applications/${appId}`)
      setDetailModal({
        open: true,
        loading: false,
        data: res.data?.data || null,
      })
    } catch {
      toast('Gagal memuat detail pengajuan & dokumen.', 'error')
      setDetailModal({ open: false, loading: false, data: null })
    }
  }

  const refreshDetail = async () => {
    const applicationId = detailModal.data?.id
    await fetchApplications()
    if (applicationId) await openDetailModal(applicationId)
  }

  const handlePreviewDoc = async (docId, mimeType) => {
    try {
      toast('Membuka pratinjau dokumen...', 'info')
      const res = await api.get(`/documents/${docId}/download`, {
        responseType: 'blob',
      })
      const blob = new Blob([res.data], { type: mimeType || 'application/pdf' })
      const url = window.URL.createObjectURL(blob)
      window.open(url, '_blank')
    } catch {
      toast('Gagal membuka pratinjau dokumen.', 'error')
    }
  }

  const handleDownloadDoc = async (docId, fileName) => {
    try {
      toast('Mengunduh dokumen...', 'info')
      const res = await api.get(`/documents/${docId}/download`, {
        responseType: 'blob',
      })
      const url = window.URL.createObjectURL(new Blob([res.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', fileName || 'dokumen_pkl.pdf')
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      toast('Dokumen berhasil diunduh.', 'success')
    } catch {
      toast('Gagal mengunduh dokumen.', 'error')
    }
  }

  const openStatusModal = (appId, targetStatus, appItem = null) => {
    setActionModal({
      open: true,
      appId,
      status: targetStatus,
      note: targetStatus === 'diterima' ? 'Selamat! Pendaftaran Anda disetujui.' : '',
      signatory_name: 'Kepala Dinas Komunikasi dan Informatika',
      tgl_mulai: appItem?.tgl_mulai || '',
      tgl_selesai: appItem?.tgl_selesai || '',
    })
  }

  const handleDownloadAcceptanceLetter = async (appId) => {
    try {
      toast('Mengunduh Surat Balasan Diskominfo...', 'info')
      const res = await api.get(`/applications/${appId}/acceptance-letter/download`, {
        responseType: 'blob',
      })
      const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `Surat_Balasan_Diskominfo_${appId}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
      toast('Surat balasan berhasil diunduh', 'success')
    } catch {
      toast('Gagal mengunduh surat balasan. Surat mungkin belum tersedia.', 'error')
    }
  }

  const handleStatusChange = async (e) => {
    e.preventDefault()
    if (!actionModal.appId) return
    setProcessing(true)

    try {
      const payload = {
        status: actionModal.status,
        catatan: actionModal.note,
      }
      if (actionModal.status === 'diterima') {
        payload.signatory_name = actionModal.signatory_name || 'Kepala Dinas Komunikasi dan Informatika'
        if (actionModal.tgl_mulai) payload.tgl_mulai = actionModal.tgl_mulai
        if (actionModal.tgl_selesai) payload.tgl_selesai = actionModal.tgl_selesai
      }
      await api.patch(`/applications/${actionModal.appId}/status`, payload)

      toast(`Status pengajuan berhasil diubah menjadi "${actionModal.status}"`, 'success')
      setActionModal({
        open: false,
        appId: null,
        status: '',
        note: '',
        signatory_name: 'Kepala Dinas Komunikasi dan Informatika',
        tgl_mulai: '',
        tgl_selesai: '',
      })
      fetchApplications()
    } catch (err) {
      toast('Gagal memperbarui status pengajuan.', 'error')
    } finally {
      setProcessing(false)
    }
  }

  const getStatusBadge = (status) => {
    return <AdminStatusBadge status={status} />
  }

  return (
    <div className="space-y-8">


      {/* ── STATS CARDS (CLEAN MINIMALIST SAAS CARDS) ────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        <AdminStatCard
          title="Total Pengajuan"
          count={stats.total}
          subtitle="Semua pemohon PKL"
          tagText="100%"
          icon={Briefcase}
          tagColorClass="text-blue-600"
          iconColorClass="bg-blue-50/80 text-blue-600 border border-blue-100/80"
        />
        <AdminStatCard
          title="Menunggu Verifikasi"
          count={stats.menunggu}
          subtitle="Perlu ditinjau admin"
          tagText="Pending"
          icon={Clock}
          tagColorClass="text-amber-600"
          iconColorClass="bg-amber-50/80 text-amber-600 border border-amber-100/80"
        />
        <AdminStatCard
          title="Diterima & Aktif"
          count={stats.diterima}
          subtitle="Peserta lolos seleksi"
          tagText="Approved"
          icon={CheckCircle2}
          tagColorClass="text-emerald-600"
          iconColorClass="bg-emerald-50/80 text-emerald-600 border border-emerald-100/80"
        />
        <AdminStatCard
          title="Ditolak"
          count={stats.ditolak}
          subtitle="Tidak memenuhi kriteria"
          tagText="Rejected"
          icon={XCircle}
          tagColorClass="text-rose-600"
          iconColorClass="bg-rose-50/80 text-rose-600 border border-rose-100/80"
        />
        <AdminStatCard
          title="PKL Selesai"
          count={stats.selesai}
          subtitle="Slot kuota sudah dilepas"
          tagText="Selesai"
          icon={Award}
          tagColorClass="text-blue-600"
          iconColorClass="bg-blue-50/80 text-blue-600 border border-blue-100/80"
        />
      </div>

      {/* ── TABLE CONTAINER ────────────────────────────────────── */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Top Filters & Search */}
        <div className="p-6 border-b border-slate-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          {/* Segmented Filter Control */}
          <div className="flex items-center p-1 rounded-xl bg-slate-100/80 border border-slate-200/60">
            {[
              { label: 'Semua', value: 'semua' },
              { label: 'Menunggu', value: 'menunggu_verifikasi' },
              { label: 'Diterima', value: 'diterima' },
              { label: 'Ditolak', value: 'ditolak' },
              { label: 'Selesai', value: 'selesai' },
            ].map((f) => (
              <button
                key={f.value}
                onClick={() => setFilterStatus(f.value)}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-all duration-200 ${
                  filterStatus === f.value
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Search Form & Actions */}
          <form
            onSubmit={handleSearchSubmit}
            className="flex items-center gap-2 w-full md:w-auto"
          >
            <div className="relative flex-1 md:w-72">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama, NIK/NIM, atau institusi..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200/80 bg-slate-50/60 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all text-xs font-semibold text-slate-800 placeholder:text-slate-400"
              />
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-all shadow-2xs"
            >
              Cari
            </button>
            <button
              type="button"
              onClick={fetchApplications}
              className="p-2.5 rounded-xl border border-slate-200/80 bg-white hover:bg-slate-50 text-slate-600 hover:text-blue-600 transition-all shadow-2xs group"
              title="Refresh tabel data"
            >
              <RefreshCw
                size={16}
                className="group-hover:rotate-180 transition-transform duration-500"
              />
            </button>
          </form>
        </div>

        {/* Applications Table */}
        {loading ? (
          <div className="py-20 text-center">
            <div className="inline-flex items-center gap-3 px-5 py-3 rounded-2xl bg-slate-50 border border-slate-200/70 text-slate-500 font-semibold text-sm animate-pulse">
              <div className="w-5 h-5 border-2 border-blue-600/30 border-t-blue-600 rounded-full animate-spin" />
              <span>Memuat data pengajuan PKL...</span>
            </div>
          </div>
        ) : applications.length === 0 ? (
          <div className="py-20 text-center max-w-md mx-auto px-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200/80 flex items-center justify-center text-slate-400 mx-auto mb-4">
              <FolderSearch size={32} />
            </div>
            <h4 className="font-extrabold text-base text-slate-900 mb-1">
              Tidak Ada Data Pengajuan Ditemukan
            </h4>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              Belum ada pendaftaran magang atau PKL yang cocok dengan kata kunci ataupun filter
              status yang Anda pilih saat ini.
            </p>
            {(filterStatus !== 'semua' || searchQuery.trim() !== '') && (
              <button
                type="button"
                onClick={() => {
                  setFilterStatus('semua')
                  setSearchQuery('')
                }}
                className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition-all shadow-xs inline-flex items-center gap-2"
              >
                <span>Reset Semua Filter</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                  <th className="py-3.5 pl-8 pr-4">Pemohon</th>
                  <th className="py-3.5 px-4">Bidang Magang</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 pr-8 pl-4 text-right">Dokumen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {applications.map((item) => {
                  const pemohon = item.user?.profile || {}
                  const initials = (pemohon.nama_lengkap || item.user?.email || 'P')
                    .substring(0, 2)
                    .toUpperCase()

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/70 transition-colors duration-150 group"
                    >
                      <td className="py-4 pl-8 pr-4">
                        <div className="flex items-center gap-3.5">
                          <div className="w-10 h-10 rounded-xl bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0 shadow-2xs">
                            {initials}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                              {pemohon.nama_lengkap || item.user?.email || 'Pemohon'}
                            </p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded text-[11px] font-mono font-bold">
                                {pemohon.nik_nisn_nim || 'No NIK/NIM'}
                              </span>
                              <span className="text-slate-300">•</span>
                              <span className="text-xs text-slate-500 font-medium truncate max-w-[200px]">
                                {pemohon.institusi || '-'}{' '}
                                {pemohon.jurusan ? `— ${pemohon.jurusan}` : ''}
                              </span>
                            </div>
                            {item.registration_type === 'group' && (
                              <span className="inline-flex items-center gap-1 mt-1.5 text-[11px] font-semibold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-full border border-blue-200/60">
                                <Users size={12} />
                                <span>Kelompok: {item.group_name} ({item.members_count || (item.members?.length ? item.members.length + 1 : '-') } Orang)</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50/80 text-blue-700 border border-blue-200/60 font-semibold text-xs">
                          <Building2 size={13} className="text-blue-600" />
                          <span>
                            {item.division?.nama_bidang ||
                              item.bidang?.nama_bidang ||
                              'Bidang Magang Diskominfo'}
                          </span>
                        </span>
                      </td>
                      <td className="py-4 px-4">{getStatusBadge(item.status)}</td>
                      <td className="py-4 pr-8 pl-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          {/* Tombol Lihat Detail & Dokumen */}
                          <button
                            type="button"
                            onClick={() => openDetailModal(item.id)}
                            className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200/80 font-semibold text-xs inline-flex items-center gap-1.5 transition-all duration-200 shadow-2xs hover:border-blue-300"
                            title="Lihat Detail & Dokumen Pengajuan"
                          >
                            <FileText size={14} className="text-blue-600" />
                            <span>Dokumen</span>
                          </button>

                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── MODAL DETAIL PENGAJUAN & DOKUMEN ───────────────────── */}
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
                      Detail Pengajuan & Dokumen PKL
                    </h3>
                    {detailModal.data && getStatusBadge(detailModal.data.status)}
                  </div>
                  <p className="text-xs text-slate-500 font-medium">
                    Nomor Registrasi:{' '}
                    <span className="font-mono font-bold text-slate-800">
                      #{detailModal.data?.nomor_registrasi || '-'}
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
                    <span>Memuat berkas dokumen dan profil pemohon...</span>
                  </div>
                </div>
              ) : !detailModal.data ? (
                <div className="py-12 text-center text-slate-500 font-semibold text-sm">
                  Data pengajuan tidak dapat dimuat.
                </div>
              ) : (
                <>
                  {/* 1. SECTION DOKUMEN PERSYARATAN */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-bold text-sm text-slate-900 uppercase tracking-wider">
                          Dokumen Persyaratan yang Diajukan
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Klik tombol &quot;Lihat&quot; untuk preview di browser (tab baru) atau &quot;Unduh&quot; untuk mengunduh file asli.
                        </p>
                      </div>
                      <span className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-bold text-xs border border-blue-200/60">
                        {detailModal.data.documents?.length || 0} File Terlampir
                      </span>
                    </div>

                    <div className="grid grid-cols-1 gap-3">
                      {[
                        { type: 'cv', label: 'Curriculum Vitae (CV)' },

                        { type: 'recommendation_letter', label: 'Surat Pengantar / Rekomendasi' },
                      ].map((slot) => {
                        const doc = detailModal.data.documents?.find(
                          (d) => d.tipe_dokumen === slot.type
                        )
                        return (
                          <DocumentCard
                            key={slot.type}
                            doc={doc}
                            slotLabel={slot.label}
                            onPreview={handlePreviewDoc}
                            onDownload={handleDownloadDoc}
                          />
                        )
                      })}
                    </div>
                  </div>

                  {/* 2. SECTION PROFIL & JADWAL PKL */}
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 uppercase tracking-wider mb-3">
                      Informasi Pemohon & Jadwal PKL
                    </h4>
                    <div className="bg-slate-50/70 rounded-2xl p-5 border border-slate-200/80 grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div>
                        <span className="text-slate-400 font-bold uppercase tracking-wider block mb-0.5">
                          Nama Lengkap
                        </span>
                        <span className="font-extrabold text-slate-900 text-sm">
                          {detailModal.data.user?.profile?.nama_lengkap ||
                            detailModal.data.user?.email ||
                            '-'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold uppercase tracking-wider block mb-0.5">
                          NIK / NIM / NISN
                        </span>
                        <span className="font-mono font-extrabold text-slate-800 text-sm">
                          {detailModal.data.user?.profile?.nik_nisn_nim || '-'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold uppercase tracking-wider block mb-0.5">
                          Institusi / Sekolah / Kampus
                        </span>
                        <span className="font-bold text-slate-800">
                          {detailModal.data.user?.profile?.institusi || '-'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold uppercase tracking-wider block mb-0.5">
                          Jurusan / Program Studi
                        </span>
                        <span className="font-bold text-slate-800">
                          {detailModal.data.user?.profile?.jurusan || '-'}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold uppercase tracking-wider block mb-0.5">
                          Email & WhatsApp
                        </span>
                        <div className="font-semibold text-slate-700">
                          <p>{detailModal.data.user?.email || '-'}</p>
                          <p className="text-slate-600 font-mono mt-0.5">
                            HP/WA: {detailModal.data.user?.profile?.no_whatsapp || detailModal.data.no_telephone || detailModal.data.user?.profile?.no_hp || '-'}
                          </p>
                        </div>
                      </div>
                      <div>
                        <span className="text-slate-400 font-bold uppercase tracking-wider block mb-0.5">
                          Bidang & Periode PKL
                        </span>
                        <div className="font-bold text-blue-700">
                          <p>
                            {detailModal.data.bidang?.nama_bidang ||
                              'Bidang Magang Diskominfo'}
                          </p>
                          <p className="text-slate-600 font-medium mt-0.5">
                            {detailModal.data.tgl_mulai} s.d. {detailModal.data.tgl_selesai}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* SURAT BALASAN DISKOMINFO (JIKA DITERIMA) */}
                  {['diterima', 'selesai'].includes(detailModal.data.status) && (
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
                            Surat balasan resmi untuk pemohon telah dibuat oleh sistem.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDownloadAcceptanceLetter(detailModal.data.id)}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.99] text-white font-bold text-xs shadow-xs transition-all"
                      >
                        <Download size={15} />
                        <span>Download Surat Balasan</span>
                      </button>
                    </div>
                  )}

                  {/* DATA ANGGOTA KELOMPOK (JIKA KELOMPOK) */}
                  {detailModal.data.registration_type === 'group' && detailModal.data.members && detailModal.data.members.length > 0 && (
                    <div>
                      <h4 className="font-bold text-sm text-slate-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                        <Users size={16} className="text-blue-600" />
                        <span>Daftar Anggota Tim ({detailModal.data.group_name})</span>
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
                                {detailModal.data.nama_lengkap || 'Ketua Kelompok'}
                              </td>
                              <td className="py-2.5 px-3">-</td>
                              <td className="py-2.5 px-3">{detailModal.data.jurusan || '-'}</td>
                              <td className="py-2.5 px-3">
                                <span className="px-2 py-0.5 rounded-full bg-blue-600 text-white font-bold text-[10px]">
                                  Ketua
                                </span>
                              </td>
                            </tr>
                            {detailModal.data.members.map((m, idx) => (
                              <tr key={idx}>
                                <td className="py-2.5 px-3">{idx + 2}</td>
                                <td className="py-2.5 px-3 font-bold text-slate-800">{m.name}</td>
                                <td className="py-2.5 px-3 font-mono">{m.nim}</td>
                                <td className="py-2.5 px-3">{m.study_program || '-'}</td>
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

                  {/* 3. CATATAN ADMIN (JIKA ADA) */}
                  {detailModal.data.catatan_admin && (
                    <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-amber-900 text-xs">
                      <div className="font-extrabold uppercase tracking-wider mb-1 flex items-center gap-1.5">
                        <AlertTriangle size={14} className="text-amber-600" />
                        <span>Catatan Admin Sebelumnya</span>
                      </div>
                      <p className="font-medium text-amber-800 leading-relaxed">
                        {detailModal.data.catatan_admin}
                      </p>
                    </div>
                  )}

                  <AdminCompletionPanel
                    application={detailModal.data}
                    onRefresh={refreshDetail}
                  />
                </>
              )}
            </div>

            {/* Footer Modal: Tombol Aksi Langsung */}
            {detailModal.data && (
              <div className="p-6 bg-slate-50 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-xs text-slate-500 font-medium">
                  Verifikasi status pendaftaran langsung dari modal ini:
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                  {detailModal.data.status !== 'selesai' && (
                    <>
                  <button
                    type="button"
                    onClick={() => {
                      const id = detailModal.data.id
                      setDetailModal({ open: false, loading: false, data: null })
                      openStatusModal(id, 'diterima')
                    }}
                    className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs inline-flex items-center gap-1.5 transition-all shadow-xs"
                  >
                    <Check size={14} />
                    <span>Terima</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const id = detailModal.data.id
                      setDetailModal({ open: false, loading: false, data: null })
                      openStatusModal(id, 'revisi')
                    }}
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs inline-flex items-center gap-1.5 transition-all shadow-xs"
                  >
                    <AlertTriangle size={14} />
                    <span>Revisi</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const id = detailModal.data.id
                      setDetailModal({ open: false, loading: false, data: null })
                      openStatusModal(id, 'ditolak')
                    }}
                    className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs inline-flex items-center gap-1.5 transition-all shadow-xs"
                  >
                    <X size={14} />
                    <span>Tolak</span>
                  </button>
                    </>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setDetailModal({ open: false, loading: false, data: null })
                    }
                    className="px-4 py-2 rounded-xl border border-slate-300 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-colors"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── MODAL UPDATE STATUS / CATATAN ──────────────────────── */}
      {actionModal.open && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-md p-8 shadow-xl border border-slate-200/80 relative animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-extrabold text-xl text-slate-900">
                Verifikasi Status Pengajuan
              </h3>
              <button
                type="button"
                onClick={() =>
                  setActionModal({ open: false, appId: null, status: '', note: '' })
                }
                className="p-1.5 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X size={18} />
              </button>
            </div>
            <p className="text-xs text-slate-500 mb-6 leading-relaxed">
              Mengubah status pengajuan menjadi{' '}
              <span
                className={`font-extrabold uppercase px-2 py-0.5 rounded-md ${
                  actionModal.status === 'diterima'
                    ? 'bg-emerald-100 text-emerald-800'
                    : actionModal.status === 'revisi'
                    ? 'bg-amber-100 text-amber-800'
                    : 'bg-rose-100 text-rose-800'
                }`}
              >
                {actionModal.status}
              </span>
              . Kamu juga dapat menambahkan catatan untuk pemohon.
            </p>

            <form onSubmit={handleStatusChange} className="space-y-4">
              {actionModal.status === 'diterima' && (
                <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-200/80 space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-blue-900 uppercase tracking-wider mb-1">
                      Nama Pejabat Penandatangan Surat Balasan <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={actionModal.signatory_name || ''}
                      onChange={(e) =>
                        setActionModal({ ...actionModal, signatory_name: e.target.value })
                      }
                      placeholder="Contoh: Drs. H. Ahmad Sunarto, M.Si."
                      className="w-full px-3.5 py-2 rounded-xl border border-blue-200 bg-white text-xs font-semibold text-blue-950 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                    />
                    <p className="text-[11px] text-blue-700 mt-1">
                      Nama ini akan dicetak pada bagian penanda tangan di Surat Balasan PKL.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-blue-900 uppercase tracking-wider mb-1">
                        Tanggal Mulai PKL
                      </label>
                      <input
                        type="date"
                        value={actionModal.tgl_mulai || ''}
                        onChange={(e) =>
                          setActionModal({ ...actionModal, tgl_mulai: e.target.value })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-blue-200 bg-white text-xs font-semibold text-blue-950 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-blue-900 uppercase tracking-wider mb-1">
                        Tanggal Selesai PKL
                      </label>
                      <input
                        type="date"
                        value={actionModal.tgl_selesai || ''}
                        onChange={(e) =>
                          setActionModal({ ...actionModal, tgl_selesai: e.target.value })
                        }
                        className="w-full px-3.5 py-2 rounded-xl border border-blue-200 bg-white text-xs font-semibold text-blue-950 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Catatan untuk Pemohon
                </label>
                <textarea
                  rows="4"
                  value={actionModal.note}
                  onChange={(e) =>
                    setActionModal({ ...actionModal, note: e.target.value })
                  }
                  placeholder="Contoh: Selamat! Silakan melapor ke Kantor Diskominfo pada hari pertama PKL..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/60 focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all text-sm font-medium text-slate-800"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() =>
                    setActionModal({ open: false, appId: null, status: '', note: '' })
                  }
                  className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-100 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={processing}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs transition-all shadow-xs inline-flex items-center gap-2"
                >
                  {processing ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      <span>Menyimpan...</span>
                    </>
                  ) : (
                    <span>Simpan Verifikasi</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
