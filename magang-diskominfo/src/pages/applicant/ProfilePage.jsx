import { useState, useEffect } from 'react'
import {
  Link,
  useNavigate,
  useLocation,
  useSearchParams,
  Navigate,
} from 'react-router-dom'

import { useAuth, useSocket } from '../../hooks'
import { useToast } from '../../components/Toast'

import {
  User,
  Briefcase,
  RefreshCw,
  ChevronDown,
  LogOut,
  Sparkles,
  X,
  Plus,
  Menu,
} from 'lucide-react'

import api from '../../services/api'

import NotificationDropdown from '../../components/NotificationDropdown'

import { DEFAULT_BIDANG_LIST } from './ProfileShared'

import InformasiPribadiTab from './InformasiPribadiTab'
import DaftarPklTab from './DaftarPklTab'
import StatusPengajuanTab from './StatusPengajuanTab'

export default function ProfilePage({ defaultTab }) {
  const {
    user,
    isAuthenticated,
    loading: authLoading,
    logout,
    updateUser,
  } = useAuth()

  const { subscribe } = useSocket()
  const { toast } = useToast()

  const navigate = useNavigate()
  const location = useLocation()

  const [searchParams, setSearchParams] = useSearchParams()

  // ============================================================
  // ACTIVE TAB
  // ============================================================

  const [activeTab, setActiveTab] = useState(() => {
    return defaultTab || searchParams.get('tab') || 'profile'
  })

  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  useEffect(() => {
    const tabParam = searchParams.get('tab') || defaultTab

    if (
      tabParam &&
      ['profile', 'daftar', 'status', 'progress'].includes(tabParam)
    ) {
      setActiveTab(tabParam)
    }
  }, [searchParams, defaultTab])

  const handleTabChange = (tab) => {
    setActiveTab(tab)
    setSearchParams({ tab })
    setIsSidebarOpen(false)
  }

  // ============================================================
  // APPLICATIONS & BIDANG
  // ============================================================

  const [applications, setApplications] = useState([])
  const [bidangList, setBidangList] = useState(DEFAULT_BIDANG_LIST)
  const [loadingApps, setLoadingApps] = useState(false)

  const [showSuccessModal, setShowSuccessModal] = useState(false)

  const fetchApplications = async () => {
    setLoadingApps(true)

    try {
      const res = await api.get('/applications')
      setApplications(res.data.data || [])
    } catch {
      // Abaikan error
    } finally {
      setLoadingApps(false)
    }
  }

  const fetchBidangList = async () => {
    try {
      const res = await api.get('/divisions/quotas')
      const list = res.data.data || []

      if (Array.isArray(list) && list.length > 0) {
        setBidangList(list)
      } else {
        setBidangList(DEFAULT_BIDANG_LIST)
      }
    } catch {
      setBidangList(DEFAULT_BIDANG_LIST)
    }
  }

  // ============================================================
  // LOAD DATA
  // ============================================================

  useEffect(() => {
    if (isAuthenticated) {
      fetchApplications()
      fetchBidangList()
    }
  }, [isAuthenticated])

  // ============================================================
  // REALTIME SOCKET
  // ============================================================

  useEffect(() => {
    const unsubApp = subscribe(
      'application:updated',
      (updatedApp) => {
        console.log(
          '[RealTime User] Application updated:',
          updatedApp
        )

        toast(
          `Status pengajuan PKL Anda diperbarui menjadi "${
            updatedApp.status || 'Diperbarui'
          }"`,
          'info'
        )

        fetchApplications()
      }
    )

    const unsubQuota = subscribe(
      'quota:updated',
      (updatedBidang) => {
        console.log(
          '[RealTime User] Quota updated:',
          updatedBidang
        )

        setBidangList((prev) =>
          prev.map((b) =>
            b.id === updatedBidang.id
              ? {
                  ...b,
                  ...updatedBidang,
                }
              : b
          )
        )
      }
    )

    const unsubBulkQuota = subscribe(
      'quota:bulk_updated',
      (allBidang) => {
        console.log(
          '[RealTime User] Bulk quota updated:',
          allBidang
        )

        if (Array.isArray(allBidang)) {
          setBidangList(allBidang)
        }
      }
    )

    return () => {
      unsubApp()
      unsubQuota()
      unsubBulkQuota()
    }
  }, [subscribe])

  // ============================================================
  // LOGOUT
  // ============================================================

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout')
    } catch {
      // Abaikan error
    } finally {
      logout()

      toast(
        'Berhasil keluar dari akun',
        'success'
      )

      navigate('/')
    }
  }

  // ============================================================
  // AUTH LOADING
  // ============================================================

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-4 border-blue-600/30 border-t-blue-600 rounded-full animate-spin" />

          <p className="text-xs font-semibold text-slate-500">
            Memuat profil pengguna...
          </p>
        </div>
      </div>
    )
  }

  // ============================================================
  // AUTH CHECK
  // ============================================================

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        state={{
          from: location.pathname + location.search,
          message:
            'Silakan masuk akun untuk melanjutkan ke portal pemohon.',
        }}
        replace
      />
    )
  }

  // ============================================================
  // UI
  // ============================================================

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-slate-100/60 flex flex-col font-sans selection:bg-blue-600 selection:text-white">

      {/* ========================================================
          TOP NAVBAR
          Tidak sticky, sehingga ikut bergerak saat scroll
      ======================================================== */}

      <header
        className="
          relative
          z-30
          h-14
          sm:h-16
          bg-white
          border-b
          border-slate-200/80
          px-3
          sm:px-4
          lg:px-6
          flex
          items-center
          justify-between
          shadow-sm
        "
      >

        {/* LEFT NAVBAR */}
        <div className="flex items-center min-w-0 gap-1.5 sm:gap-3">

          {/* Hamburger Mobile */}
          <button
            type="button"
            onClick={() => setIsSidebarOpen(true)}
            className="
              md:hidden
              shrink-0
              w-9
              h-9
              flex
              items-center
              justify-center
              rounded-lg
              text-slate-600
              hover:bg-slate-100
              transition-colors
            "
            aria-label="Buka menu"
          >
            <Menu size={20} />
          </button>

          {/* LOGO */}
          <Link
            to="/"
            className="
              flex
              items-center
              gap-2
              min-w-0
              group
              focus:outline-none
            "
          >
            <div
              className="
                shrink-0
                w-8
                h-8
                sm:w-9
                sm:h-9
                rounded-xl
                bg-blue-600
                text-white
                flex
                items-center
                justify-center
                font-black
                text-[11px]
                sm:text-sm
                shadow-sm
                transition-transform
                group-hover:scale-105
              "
            >
              DK
            </div>

            <div className="min-w-0">
              <span
                className="
                  font-extrabold
                  text-[13px]
                  sm:text-base
                  text-slate-900
                  tracking-tight
                  block
                  leading-none
                  whitespace-nowrap
                "
              >
                DISKOMINFO
              </span>

              <span
                className="
                  hidden
                  sm:block
                  mt-1
                  text-[9px]
                  font-bold
                  uppercase
                  tracking-wider
                  text-blue-600
                  whitespace-nowrap
                "
              >
                Portal PKL & Magang
              </span>
            </div>
          </Link>

          {/* Divider desktop */}
          <span
            className="
              hidden
              lg:inline-block
              h-5
              w-px
              bg-slate-200
              mx-1
            "
          />

          {/* Applicant Portal desktop */}
          <span
            className="
              hidden
              lg:inline-block
              text-xs
              font-semibold
              text-slate-500
              bg-slate-100
              px-2.5
              py-1
              rounded-md
              whitespace-nowrap
            "
          >
            Applicant Portal
          </span>

        </div>

        {/* RIGHT NAVBAR */}
        <div className="flex items-center shrink-0 gap-1.5 sm:gap-2.5">

          {/* Refresh - hidden HP */}
          <button
            type="button"
            onClick={() => {
              fetchApplications()
              fetchBidangList()

              toast(
                'Data berhasil diperbarui',
                'info'
              )
            }}
            className="
              hidden
              sm:flex
              w-9
              h-9
              items-center
              justify-center
              rounded-xl
              border
              border-slate-200
              text-slate-600
              hover:text-blue-600
              hover:bg-blue-50
              transition-all
            "
            title="Perbarui data"
          >
            <RefreshCw size={16} />
          </button>

          {/* Notification */}
          <div className="shrink-0">
            <NotificationDropdown />
          </div>

          {/* USER DROPDOWN */}
          <div className="relative shrink-0">

            <button
              type="button"
              onClick={() =>
                setDropdownOpen((prev) => !prev)
              }
              className="
                h-9
                sm:h-10
                flex
                items-center
                gap-2
                pl-1.5
                sm:pl-2
                pr-1.5
                sm:pr-3
                rounded-xl
                border
                border-slate-200
                bg-white
                hover:bg-slate-50
                transition-all
                focus:outline-none
              "
            >

              {/* Avatar */}
              <div
                className="
                  shrink-0
                  w-7
                  h-7
                  sm:w-8
                  sm:h-8
                  rounded-lg
                  bg-blue-100
                  text-blue-700
                  font-extrabold
                  text-xs
                  flex
                  items-center
                  justify-center
                "
              >
                {user?.profile?.nama_lengkap
                  ? user.profile.nama_lengkap
                      .charAt(0)
                      .toUpperCase()
                  : 'U'}
              </div>

              {/* Nama */}
              <span
                className="
                  hidden
                  min-[480px]:block
                  text-xs
                  font-bold
                  text-slate-800
                  max-w-[90px]
                  sm:max-w-[130px]
                  truncate
                "
              >
                {user?.profile?.nama_lengkap
                  ? user.profile.nama_lengkap.split(' ')[0]
                  : 'User'}
              </span>

              {/* Chevron */}
              <ChevronDown
                size={14}
                className="
                  hidden
                  min-[480px]:block
                  text-slate-400
                  shrink-0
                "
              />
            </button>

            {/* DROPDOWN MENU */}
            {dropdownOpen && (
              <div
                className="
                  absolute
                  right-0
                  top-full
                  mt-2
                  w-[calc(100vw-24px)]
                  max-w-64
                  sm:w-64
                  bg-white
                  rounded-xl
                  shadow-xl
                  border
                  border-slate-200
                  py-1.5
                  z-50
                "
              >

                {/* User Detail */}
                <div className="px-4 py-3 border-b border-slate-100">
                  <p className="text-xs font-bold text-slate-900 truncate">
                    {user?.profile?.nama_lengkap || 'Pengguna'}
                  </p>

                  <p className="text-[11px] text-slate-500 truncate mt-1">
                    {user?.email || '-'}
                  </p>
                </div>

                {/* Home */}
                <Link
                  to="/"
                  onClick={() => setDropdownOpen(false)}
                  className="
                    block
                    px-4
                    py-3
                    text-xs
                    font-medium
                    text-slate-600
                    hover:bg-slate-50
                    hover:text-slate-900
                    transition-colors
                  "
                >
                  Kembali ke Beranda
                </Link>

                {/* Logout */}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="
                    w-full
                    px-4
                    py-3
                    text-left
                    text-xs
                    font-semibold
                    text-rose-600
                    hover:bg-rose-50
                    transition-colors
                    flex
                    items-center
                    gap-2
                  "
                >
                  <LogOut size={14} />
                  Keluar Akun
                </button>

              </div>
            )}

          </div>

        </div>

      </header>

      {/* ========================================================
          MAIN WORKSPACE
      ======================================================== */}

      <div
        className="
          flex-1
          flex
          min-h-screen
          relative
          min-w-0
        "
      >

        {/* ======================================================
            SIDEBAR OVERLAY MOBILE
        ====================================================== */}

        {isSidebarOpen && (
          <div
            className="
              fixed
              inset-0
              bg-slate-900/50
              backdrop-blur-[2px]
              z-40
              md:hidden
            "
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        {/* ======================================================
            SIDEBAR
        ====================================================== */}

        <aside
          className={`
            fixed
            inset-y-0
            left-0
            z-50

            w-[82vw]
            max-w-[290px]

            bg-white
            border-r
            border-slate-200

            flex
            flex-col
            justify-between

            transform
            transition-transform
            duration-300

            overflow-y-auto

            p-4
            sm:p-5
            md:p-6

            md:w-64
            md:max-w-none
            md:translate-x-0
            md:static
            md:sticky
            md:top-0
            md:h-screen
            md:z-auto

            ${
              isSidebarOpen
                ? 'translate-x-0'
                : '-translate-x-full'
            }
          `}
        >

          {/* Sidebar top */}
          <div>

            <div
              className="
                flex
                items-center
                justify-between
                mb-4
                px-2
              "
            >

              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                Navigasi Utama
              </div>

              <button
                type="button"
                className="
                  md:hidden
                  w-8
                  h-8
                  rounded-lg
                  flex
                  items-center
                  justify-center
                  text-slate-400
                  hover:text-slate-700
                  hover:bg-slate-100
                "
                onClick={() => setIsSidebarOpen(false)}
              >
                <X size={18} />
              </button>

            </div>

            {/* NAVIGATION */}
            <nav className="space-y-1.5">

              {/* PROFILE */}
              <button
                type="button"
                onClick={() => handleTabChange('profile')}
                className={`
                  w-full
                  flex
                  items-center
                  gap-3
                  px-3.5
                  py-3
                  rounded-xl
                  font-medium
                  text-sm
                  transition-all
                  duration-200
                  text-left

                  ${
                    activeTab === 'profile'
                      ? `
                        bg-blue-50
                        text-blue-700
                        font-semibold
                        border
                        border-blue-200
                        shadow-sm
                      `
                      : `
                        text-slate-600
                        hover:bg-slate-100
                        hover:text-slate-900
                      `
                  }
                `}
              >
                <User
                  size={18}
                  className={
                    activeTab === 'profile'
                      ? 'text-blue-600'
                      : 'text-slate-400'
                  }
                />

                <span>
                  Informasi Pribadi
                </span>
              </button>

              {/* DAFTAR */}
              <button
                type="button"
                onClick={() => handleTabChange('daftar')}
                className={`
                  w-full
                  flex
                  items-center
                  gap-3
                  px-3.5
                  py-3
                  rounded-xl
                  font-medium
                  text-sm
                  transition-all
                  duration-200
                  text-left

                  ${
                    activeTab === 'daftar'
                      ? `
                        bg-blue-50
                        text-blue-700
                        font-semibold
                        border
                        border-blue-200
                        shadow-sm
                      `
                      : `
                        text-slate-600
                        hover:bg-slate-100
                        hover:text-slate-900
                      `
                  }
                `}
              >
                <Briefcase
                  size={18}
                  className={
                    activeTab === 'daftar'
                      ? 'text-blue-600'
                      : 'text-slate-400'
                  }
                />

                <span>
                  Daftar PKL Baru
                </span>
              </button>

              {/* STATUS */}
              <button
                type="button"
                onClick={() => handleTabChange('status')}
                className={`
                  w-full
                  flex
                  items-center
                  gap-3
                  px-3.5
                  py-3
                  rounded-xl
                  font-medium
                  text-sm
                  transition-all
                  duration-200
                  text-left

                  ${
                    activeTab === 'status'
                      ? `
                        bg-blue-50
                        text-blue-700
                        font-semibold
                        border
                        border-blue-200
                        shadow-sm
                      `
                      : `
                        text-slate-600
                        hover:bg-slate-100
                        hover:text-slate-900
                      `
                  }
                `}
              >
                <RefreshCw
                  size={18}
                  className={
                    activeTab === 'status'
                      ? 'text-blue-600'
                      : 'text-slate-400'
                  }
                />

                <span>
                  Status Pengajuan
                </span>
              </button>

            </nav>

          </div>

          {/* ====================================================
              SIDEBAR USER CARD
          ==================================================== */}

          <div
            className="
              rounded-xl
              border
              border-slate-200
              bg-slate-50
              p-3.5
              mt-8
              flex
              items-center
              gap-3
            "
          >

            {/* Avatar */}
            <div
              className="
                w-9
                h-9
                rounded-full
                overflow-hidden
                bg-slate-200
                border
                border-slate-300
                shrink-0
              "
            >
              <img
                src={
                  user?.profile?.foto_profil ||
                  '/assets/default-avatar.png'
                }
                alt="Avatar"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.src =
                    'https://ui-avatars.com/api/?name=' +
                    encodeURIComponent(
                      user?.profile?.nama_lengkap || 'User'
                    )
                }}
              />
            </div>

            {/* User info */}
            <div className="min-w-0 flex-1">

              <p
                className="
                  text-xs
                  font-semibold
                  text-slate-800
                  truncate
                "
                title={user?.email}
              >
                {user?.email || 'email@example.com'}
              </p>

              <div className="flex items-center gap-1.5 mt-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />

                <span className="text-[11px] text-slate-500 truncate">
                  Akun Aktif
                </span>
              </div>

            </div>

          </div>

        </aside>

        {/* ======================================================
            CONTENT
        ====================================================== */}

        <main
          className="
            flex-1
            min-w-0
            w-full
            max-w-5xl
            mx-auto

            px-3
            py-5

            sm:px-6
            sm:py-7

            md:p-8
            lg:p-10
          "
        >

          {/* ====================================================
              PAGE HEADER
          ==================================================== */}

          <div
            className="
              mb-5
              sm:mb-7
              md:mb-8

              flex
              flex-col

              sm:flex-row
              sm:items-start

              justify-between
              gap-4
            "
          >

            <div className="min-w-0">

              <h1
                className="
                  text-xl
                  sm:text-2xl
                  lg:text-3xl

                  leading-tight
                  font-extrabold
                  text-slate-900
                  tracking-tight
                "
              >
                {activeTab ===
                  'profile' &&
                  'Informasi Pribadi Pemohon'}

                {activeTab ===
                  'daftar' &&
                  'Daftar PKL / Magang Baru'}

                {activeTab ===
                  'status' &&
                  'Status Pengajuan PKL'}

                {activeTab ===
                  'progress' &&
                  'Dokumentasi & Progress PKL'}
              </h1>

              <p
                className="
                  text-[13px]
                  sm:text-sm

                  leading-relaxed
                  text-slate-500

                  mt-1.5
                  sm:mt-2

                  max-w-2xl
                "
              >
                {activeTab ===
                  'profile' &&
                  'Kelola identitas diri, nomor kontak aktif, dan informasi riwayat akademik Anda untuk mempercepat proses verifikasi admin.'}

                {activeTab ===
                  'daftar' &&
                  'Lengkapi formulir pengajuan magang, pilih bidang kerja yang tersedia, dan unggah berkas persyaratan wajib Anda.'}

                {activeTab ===
                  'status' &&
                  'Pantau progres pemeriksaan berkas dan seleksi pendaftaran magang Anda secara real-time.'}

                {activeTab ===
                  'progress' &&
                  'Unggah laporan kegiatan mingguan atau foto dokumentasi PKL Anda untuk dipantau dan dinilai oleh admin pembimbing Diskominfo.'}
              </p>

            </div>

            {/* STATUS ACTION */}
            {activeTab === 'status' && (
              <div className="w-full sm:w-auto shrink-0">

                <button
                  type="button"
                  onClick={() => handleTabChange('daftar')}
                  className="
                    w-full
                    sm:w-auto

                    inline-flex
                    items-center
                    justify-center
                    gap-2

                    px-4
                    sm:px-5

                    py-3

                    rounded-xl

                    bg-blue-600
                    hover:bg-blue-700

                    active:scale-[0.99]

                    text-white
                    font-semibold
                    text-sm

                    shadow-sm

                    transition-all
                    duration-200
                  "
                >
                  <Plus size={16} />

                  <span>
                    Ajukan PKL Baru
                  </span>
                </button>

              </div>
            )}

          </div>

          {/* ====================================================
              TAB PROFILE
          ==================================================== */}

          {activeTab === 'profile' && (
            <div className="w-full min-w-0">
              <InformasiPribadiTab
                user={user}
                updateUser={updateUser}
              />
            </div>
          )}

          {/* ====================================================
              TAB DAFTAR
          ==================================================== */}

          {activeTab === 'daftar' && (
            <div className="w-full min-w-0">
              <DaftarPklTab
                user={user}
                bidangList={bidangList}
                fetchApplications={fetchApplications}
                onSuccess={() => {
                  handleTabChange('status')
                  setShowSuccessModal(true)
                }}
              />
            </div>
          )}

          {/* ====================================================
              TAB STATUS
          ==================================================== */}

          {activeTab === 'status' && (
            <div className="w-full min-w-0">
              <StatusPengajuanTab
                applications={applications}
                loadingApps={loadingApps}
                fetchApplications={fetchApplications}
                user={user}
                onTabChange={handleTabChange}
              />
            </div>
          )}

        </main>

      </div>

      {/* ========================================================
          SUCCESS MODAL
      ======================================================== */}

      {showSuccessModal && (
        <div
          className="
            fixed
            inset-0
            bg-slate-900/50
            backdrop-blur-sm

            z-50

            flex
            items-center
            justify-center

            p-3
            sm:p-4
          "
        >

          <div
            className="
              bg-white
              rounded-2xl

              p-5
              sm:p-8

              max-w-sm
              w-full

              mx-auto

              text-center

              relative

              shadow-xl

              border
              border-slate-100
            "
          >

            {/* CLOSE */}
            <button
              type="button"
              onClick={() => {
                setShowSuccessModal(false)
                handleTabChange('status')
              }}
              className="
                absolute
                top-3
                right-3

                sm:top-4
                sm:right-4

                w-8
                h-8

                flex
                items-center
                justify-center

                rounded-lg

                text-slate-400

                hover:text-slate-700
                hover:bg-slate-100

                transition-colors
              "
            >
              <X size={18} />
            </button>

            {/* ICON */}
            <div
              className="
                w-14
                h-14
                rounded-full

                bg-emerald-50
                text-emerald-600

                flex
                items-center
                justify-center

                mx-auto
                mb-4

                border
                border-emerald-100
              "
            >
              <Sparkles size={26} />
            </div>

            {/* TITLE */}
            <h3
              className="
                font-bold
                text-lg
                sm:text-xl
                text-slate-900
                mb-2
                leading-tight
              "
            >
              Pengajuan Berhasil Dikirim!
            </h3>

            {/* DESCRIPTION */}
            <p
              className="
                text-xs
                sm:text-sm
                text-slate-500
                font-medium
                mb-6
                leading-relaxed
              "
            >
              Berkas pendaftaran magang Anda
              telah masuk antrean pemeriksaan
              oleh tim Admin Diskominfo.
            </p>

            {/* BUTTON */}
            <button
              type="button"
              onClick={() => {
                setShowSuccessModal(false)
                handleTabChange('status')
              }}
              className="
                w-full
                py-3

                rounded-xl

                bg-blue-600
                hover:bg-blue-700

                text-white
                font-semibold
                text-sm

                transition-all

                shadow-sm
              "
            >
              Lihat Status Pengajuan
            </button>

          </div>

        </div>
      )}

    </div>
  )
}