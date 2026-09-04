import { useState, useEffect, useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useToast } from '../components/Toast'
import {
  X, ChevronDown, Send, Briefcase, CheckCircle, Clock,
  Users, Award, Building2, FileText, ClipboardCheck, UserCheck,
  BadgeCheck, Shield, Lightbulb, Rocket, GraduationCap, Heart,
  MapPin, Phone, Mail, Globe, ChevronRight, ArrowRight,
  MonitorSmartphone, Network, Lock, Megaphone, Settings,
  BarChart3, Eye
} from 'lucide-react'
import api from '../services/api'
import { useSocket } from '../hooks'

/* ═══════════════════════════════════════════════════════════════════════════
   SCROLL REVEAL HOOK — IntersectionObserver for entrance animations
   ═══════════════════════════════════════════════════════════════════════════ */
function useReveal(threshold = 0.15) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add('visible')
          observer.unobserve(el)
        }
      },
      { threshold }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [threshold])
  return ref
}

/* ═══════════════════════════════════════════════════════════════════════════
   SECTION HEADER — Reusable heading component
   ═══════════════════════════════════════════════════════════════════════════ */
function SectionHeader({ label, title, subtitle, align = 'center', dark = false }) {
  const ref = useReveal()
  return (
    <div ref={ref} className={`reveal mb-14 ${align === 'center' ? 'text-center' : 'text-left'}`}>
      {label && (
        <span className={`inline-block text-xs font-bold tracking-[0.2em] uppercase mb-3 ${dark ? 'text-blue-300' : 'text-blue-600'}`}>
          {label}
        </span>
      )}
      <h2 className={`font-[Outfit] text-3xl md:text-4xl font-extrabold tracking-tight leading-tight ${dark ? 'text-white' : 'text-slate-900'}`}>
        {title}
      </h2>
      {subtitle && (
        <p className={`mt-4 text-base md:text-lg leading-relaxed max-w-2xl ${align === 'center' ? 'mx-auto' : ''} ${dark ? 'text-slate-300' : 'text-slate-500'}`}>
          {subtitle}
        </p>
      )}
      <div className={`section-divider mt-5 ${align === 'center' ? 'mx-auto' : ''}`}></div>
    </div>
  )
}

/* ═══════════════════════════════════════════════════════════════════════════
   BIDANG ICON MAP — icon per bidang name
   ═══════════════════════════════════════════════════════════════════════════ */
const bidangIconMap = {
  aptika: MonitorSmartphone,
  persandian: Lock,
  'informasi': Megaphone,
  'komunikasi': Megaphone,
  'keuangan': BarChart3,
  'sekretariat': Settings,
  'sekertariat': Settings,
  'kesekretariatan': Settings,
  'umum': Settings,
  'ketataklaksanaan': Settings,
  'kepegawaian': Users,
  'statistik': BarChart3,
}

function getBidangIcon(nama) {
  const lower = (nama || '').toLowerCase()
  for (const [key, Icon] of Object.entries(bidangIconMap)) {
    if (lower.includes(key)) return Icon
  }
  return Briefcase
}

/* ═══════════════════════════════════════════════════════════════════════════
   LANDING PAGE COMPONENT
   ═══════════════════════════════════════════════════════════════════════════ */
export default function LandingPage() {
  const { toast } = useToast()
  const { subscribe } = useSocket()
  const [bidangList, setBidangList] = useState([])
  const [loadingBidang, setLoadingBidang] = useState(true)
  const [showAllBidang, setShowAllBidang] = useState(false)

  // Dynamic Landing Page CMS Content
  const [content, setContent] = useState({
    hero_title: 'Portal Magang & Praktik Kerja Lapangan',
    hero_subtitle:
      'Platform resmi pengajuan Magang dan PKL di lingkungan Diskominfo Kutai Kartanegara. Kembangkan keahlian, raih pengalaman, dan bangun karier bersama kami.',
    hero_image: '/assets/hero-bg.png',
    about_title: 'Kenali Program Magang & PKL Kami',
    about_content:
      'Program magang dan PKL Diskominfo Kutai Kartanegara memberikan kesempatan bagi mahasiswa dan pelajar untuk mendapatkan pengalaman kerja nyata di lingkungan pemerintahan.',
    announcement_title: '',
    announcement_content: '',
    features: [],
  })

  // FAQ state
  const [activeFaq, setActiveFaq] = useState(null)

  // Modal contact state
  const [contactModalOpen, setContactModalOpen] = useState(false)
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' })
  const [submittingContact, setSubmittingContact] = useState(false)

  const faqs = [
    {
      id: 1,
      pertanyaan: 'Surat Pengajuan Magang/PKL ditujukan ke siapa?',
      jawaban:
        'Surat ditujukan kepada Kepala Dinas Komunikasi dan Informatika Kab. Kukar.',
    },
    {
      id: 2,
      pertanyaan: 'Dokumen Apa yang Dibutuhkan?',
      jawaban:
        'Dokumen utama yang diperlukan meliputi Surat Pengantar dari Kampus/Sekolah, Curriculum Vitae (CV) terbaru, Proposal Magang (jika ada), serta Transkrip Nilai atau KHS terakhir.',
    },
    {
      id: 3,
      pertanyaan: 'Apakah Terdapat Seleksi Wawancara?',
      jawaban:
        'Ya, setelah seleksi berkas selesai, calon peserta magang akan dihubungi untuk mengikuti sesi wawancara singkat (online/offline) guna keselarasan kompetensi.',
    },
    {
      id: 4,
      pertanyaan: 'Apakah Mendapatkan Uang Saku?',
      jawaban:
        'Program magang/PKL di Diskominfo Kukar bersifat sukarela (non-paid) dengan fokus pada pengembangan keahlian, pengalaman industri, dan perluasan jaringan profesional.',
    },
    {
      id: 5,
      pertanyaan: 'Apakah Mendapatkan Surat Keterangan Magang/PKL?',
      jawaban:
        'Tentu saja. Setelah menyelesaikan masa magang dan mengumpulkan laporan, Anda akan mendapatkan Surat Keterangan Magang resmi beserta Sertifikat Nilai dari Diskominfo Kukar.',
    },
  ]

  // ── FETCH BIDANG DATA ─────────────────────────────────────
  useEffect(() => {
    const fetchBidang = async () => {
      try {
        setLoadingBidang(true)
        const res = await api.get('/divisions/quotas')
        if (res.data && res.data.data) {
          setBidangList(
            res.data.data.map((b) => ({
              ...b,
              kuota_total: b.kuota_maksimal !== undefined ? b.kuota_maksimal : b.kuota_total,
              kuota_tersedia: b.sisa_kuota !== undefined ? b.sisa_kuota : b.kuota_tersedia,
            }))
          )
        }
      } catch {
        // Fallback data if offline or error
        setBidangList([
          {
            id: 1,
            nama_bidang: 'Bidang Aptika',
            deskripsi:
              'Berfokus pada pengembangan, pengelolaan, dan pemeliharaan aplikasi serta sistem informasi informatika.',
            kuota_total: 10,
            kuota_tersedia: 8,
          },
          {
            id: 2,
            nama_bidang: 'Bidang Persandian',
            deskripsi:
              'Berfokus pada perlindungan data dan keamanan siber serta pengelolaan persandian pemerintah.',
            kuota_total: 10,
            kuota_tersedia: 5,
          },
          {
            id: 3,
            nama_bidang: 'Bidang Keuangan (Sekertariat)',
            deskripsi:
              'Mengelola administrasi keuangan, anggaran, serta dukungan kesekretariatan dinas.',
            kuota_total: 10,
            kuota_tersedia: 7,
          },
          {
            id: 4,
            nama_bidang: 'Bidang Informasi Komunikasi Publik',
            deskripsi:
              'Mengelola penyebarluasan informasi kepada masyarakat melalui berbagai media komunikasi publik.',
            kuota_total: 10,
            kuota_tersedia: 6,
          },
          {
            id: 5,
            nama_bidang: 'Umum Ketataklaksanaan dan Kepegawaian',
            deskripsi:
              'Menangani tata kelola umum, administrasi perkantoran, dan manajemen kepegawaian Diskominfo.',
            kuota_total: 10,
            kuota_tersedia: 9,
          },
        ])
      } finally {
        setLoadingBidang(false)
      }
    }
    fetchBidang()

    const fetchContent = async () => {
      try {
        const res = await api.get('/landing-page')
        if (res.data?.data) {
          const d = res.data.data
          setContent({
            hero_title: d.hero_title || 'Portal Magang & Praktik Kerja Lapangan',
            hero_subtitle:
              d.hero_subtitle ||
              'Platform resmi pengajuan Magang dan PKL di lingkungan Diskominfo Kutai Kartanegara. Kembangkan keahlian, raih pengalaman, dan bangun karier bersama kami.',
            hero_image: d.hero_image
              ? d.hero_image.startsWith('http') || d.hero_image.startsWith('/')
                ? d.hero_image
                : `/storage/${d.hero_image}`
              : '/assets/hero-bg.png',
            about_title: d.about_title || 'Kenali Program Magang & PKL Kami',
            about_content:
              d.about_content ||
              'Program magang dan PKL Diskominfo Kutai Kartanegara memberikan kesempatan bagi mahasiswa dan pelajar untuk mendapatkan pengalaman kerja nyata di lingkungan pemerintahan.',
            announcement_title: d.announcement_title || '',
            announcement_content: d.announcement_content || '',
            features: Array.isArray(d.features) ? d.features : [],
          })
        }
      } catch {
        // use default state
      }
    }
    fetchContent()
  }, [])

  // ── REAL-TIME SOCKET QUOTA UPDATES ────────────────────────
  useEffect(() => {
    const unsubQuota = subscribe('quota:updated', (updatedBidang) => {
      console.log('[RealTime Landing] Quota updated:', updatedBidang)
      setBidangList((prev) =>
        prev.map((b) =>
          b.id === updatedBidang.id
            ? {
                ...b,
                kuota_total: updatedBidang.kuota_maksimal ?? b.kuota_total,
                kuota_tersedia: updatedBidang.sisa_kuota ?? b.kuota_tersedia,
              }
            : b
        )
      )
    })

    const unsubBulk = subscribe('quota:bulk_updated', (allBidang) => {
      console.log('[RealTime Landing] Bulk quota updated:', allBidang)
      if (Array.isArray(allBidang)) {
        setBidangList(
          allBidang.map((b) => ({
            id: b.id,
            nama_bidang: b.nama_bidang,
            deskripsi: b.deskripsi || '',
            kuota_total: b.kuota_maksimal,
            kuota_tersedia: b.sisa_kuota,
          }))
        )
      }
    })

    return () => {
      unsubQuota()
      unsubBulk()
    }
  }, [subscribe])

  // ── CONTACT FORM HANDLER ──────────────────────────────────
  const handleContactSubmit = async (e) => {
    e.preventDefault()
    setSubmittingContact(true)
    setTimeout(() => {
      setSubmittingContact(false)
      setContactModalOpen(false)
      setContactForm({ name: '', email: '', message: '' })
      toast('Pesan Anda berhasil terkirim! Tim kami akan segera merespons.', 'success')
    }, 800)
  }

  const displayedBidang = showAllBidang ? bidangList : bidangList.slice(0, 4)

  // Total kuota stats
  const totalKuota = bidangList.reduce((s, b) => s + (b.kuota_total || 0), 0)
  const totalTersedia = bidangList.reduce((s, b) => s + (b.kuota_tersedia ?? 0), 0)

  // ── ALUR PENDAFTARAN STEPS ────────────────────────────────
  const steps = [
    { icon: UserCheck, title: 'Registrasi Akun', desc: 'Buat akun dengan email aktif dan verifikasi OTP' },
    { icon: FileText, title: 'Lengkapi Profil', desc: 'Isi data diri, institusi, dan informasi akademik' },
    { icon: ClipboardCheck, title: 'Upload Dokumen', desc: 'Unggah CV, surat pengantar, dan dokumen pendukung' },
    { icon: Eye, title: 'Seleksi Admin', desc: 'Tim admin memverifikasi berkas dan menentukan keputusan' },
    { icon: BadgeCheck, title: 'Konfirmasi', desc: 'Terima notifikasi status penerimaan magang' },
  ]

  const persyaratan = [
    { icon: GraduationCap, text: 'Mahasiswa aktif D3/D4/S1 atau siswa SMK/SMA sederajat' },
    { icon: FileText, text: 'Surat pengantar resmi dari institusi pendidikan' },
    { icon: ClipboardCheck, text: 'Curriculum Vitae (CV) terbaru dan lengkap' },
    { icon: Award, text: 'Transkrip nilai / rapor terakhir' },
    { icon: Shield, text: 'Berkelakuan baik dan siap mematuhi aturan instansi' },
    { icon: Clock, text: 'Bersedia mengikuti jam kerja dan tata tertib yang berlaku' },
  ]

  // ── BENEFITS ──────────────────────────────────────────────
  const benefits = [
    { icon: Rocket, title: 'Pengalaman Nyata', desc: 'Terlibat langsung dalam proyek dan layanan digital pemerintahan daerah.' },
    { icon: Lightbulb, title: 'Pengembangan Skill', desc: 'Tingkatkan hard skill & soft skill melalui mentoring dari profesional.' },
    { icon: Award, title: 'Sertifikat Resmi', desc: 'Dapatkan Surat Keterangan Magang dan Sertifikat Nilai resmi.' },
    { icon: Network, title: 'Networking', desc: 'Bangun relasi profesional dengan ASN dan praktisi teknologi.' },
    { icon: Building2, title: 'Lingkungan Kerja', desc: 'Rasakan atmosfer kerja instansi pemerintah yang modern.' },
    { icon: GraduationCap, title: 'Portofolio', desc: 'Kerjakan proyek nyata yang memperkaya portofolio karier Anda.' },
  ]

  return (
    <div className="font-sans">
      {/* ══════════════════════════════════════════════════════════════
          1. HERO SECTION
          ══════════════════════════════════════════════════════════════ */}
      <header
        className="relative min-h-screen -mt-20 flex items-center bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url('${content.hero_image}')` }}
      >
        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a1e3d]/90 via-[#0f2b52]/85 to-[#0a1e3d]/90 z-10"></div>

        {/* Subtle pattern overlay */}
        <div className="absolute inset-0 z-10 opacity-[0.03]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Ccircle cx='30' cy='30' r='1.5'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
          }}
        ></div>

        <div className="relative z-20 max-w-5xl mx-auto px-6 py-32 text-center flex flex-col items-center">
          {/* Institutional badge */}
          <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-blue-200 bg-white/10 backdrop-blur-sm px-5 py-2 rounded-full border border-white/15 mb-8 uppercase">
            <Building2 size={14} />
            <span>Dinas Komunikasi dan Informatika Kab. Kutai Kartanegara</span>
          </div>

          <h1 className="font-[Outfit] text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black leading-[1.1] tracking-tight text-white mb-6">
            {content.hero_title}
          </h1>

          <p className="text-base md:text-lg font-normal leading-relaxed max-w-2xl text-slate-300 mb-10">
            {content.hero_subtitle}
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 mb-16">
            <Link
              to="/daftar"
              className="group px-8 py-3.5 rounded-full bg-blue-600 text-white font-bold hover:bg-blue-700 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-600/25 transition-all duration-300 text-sm md:text-base flex items-center justify-center gap-2"
            >
              Daftar PKL Sekarang
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/status"
              className="px-8 py-3.5 rounded-full border-2 border-white/30 text-white font-bold hover:bg-white hover:text-slate-900 hover:-translate-y-0.5 transition-all duration-300 text-sm md:text-base inline-flex items-center justify-center gap-2"
            >
              Cek Status Pengajuan
            </Link>
            </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-6 md:gap-12">
            {[
              { value: bidangList.length || 5, label: 'Bidang Tersedia' },
              { value: totalKuota || 35, label: 'Total Kuota' },
              { value: '100+', label: 'Alumni Magang' },
            ].map((stat, i) => (
              <div key={i} className="text-center">
                <div className="font-[Outfit] text-3xl md:text-4xl font-extrabold text-white mb-1">
                  {stat.value}
                </div>
                <div className="text-xs md:text-sm text-slate-400 font-medium">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom fade */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white to-transparent z-20"></div>
      </header>

      {/* ANNOUNCEMENT BANNER IF PROVIDED */}
      {content.announcement_title && content.announcement_content && (
        <section className="bg-gradient-to-r from-blue-600 to-sky-600 text-white py-6 px-6 shadow-md">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <Megaphone size={20} />
              </div>
              <div>
                <h3 className="font-extrabold text-base">{content.announcement_title}</h3>
                <p className="text-xs sm:text-sm text-blue-100 mt-0.5 leading-relaxed">
                  {content.announcement_content}
                </p>
              </div>
            </div>
            <Link
              to="/daftar"
              className="px-5 py-2 rounded-xl bg-white text-blue-700 font-bold text-xs hover:bg-blue-50 transition-colors shrink-0 text-center"
            >
              Daftar Sekarang
            </Link>
          </div>
        </section>
      )}

      {/* ══════════════════════════════════════════════════════════════
          2. TENTANG PROGRAM PKL
          ══════════════════════════════════════════════════════════════ */}
      <section className="bg-white py-20 md:py-28 px-6" id="tentang">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            {/* Left — Text */}
            <div>
              <SectionHeader
                label="Tentang Program"
                title={content.about_title}
                subtitle={content.about_content}
                align="left"
              />
              <div className="space-y-5 mt-2">
                {(content.features && content.features.length > 0
                  ? content.features.map((item, idx) => ({
                      icon: idx % 2 === 0 ? Clock : Users,
                      text: `${item.title ? item.title + ': ' : ''}${item.description || ''}`,
                    }))
                  : [
                      { icon: Clock, text: 'Durasi magang fleksibel, 1-6 bulan sesuai kebutuhan akademik' },
                      { icon: Users, text: 'Pembimbing profesional dari ASN Diskominfo berpengalaman' },
                      { icon: Briefcase, text: 'Penempatan sesuai bidang keahlian dan minat peserta' },
                      { icon: BadgeCheck, text: 'Sertifikat resmi dan surat keterangan magang dari instansi' },
                    ]
                ).map((item, i) => {
                  const ref = useRef(null)
                  useEffect(() => {
                    const el = ref.current
                    if (!el) return
                    const obs = new IntersectionObserver(([e]) => {
                      if (e.isIntersecting) { el.classList.add('visible'); obs.unobserve(el) }
                    }, { threshold: 0.2 })
                    obs.observe(el)
                    return () => obs.disconnect()
                  }, [])
                  return (
                    <div
                      key={i}
                      ref={ref}
                      className="reveal flex items-start gap-4 p-4 rounded-xl hover:bg-slate-50 transition-colors"
                      style={{ transitionDelay: `${i * 0.08}s` }}
                    >
                      <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
                        <item.icon size={20} className="text-blue-600" />
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed font-medium pt-2">{item.text}</p>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Right — Visual Card */}
            <div className="relative">
              <div className="bg-gradient-to-br from-blue-50 to-sky-50 rounded-3xl p-8 md:p-10 border border-blue-100/50">
                <div className="grid grid-cols-2 gap-5">
                  {[
                    { value: '5+', label: 'Bidang Penempatan', icon: Building2 },
                    { value: '100+', label: 'Alumni Magang', icon: Users },
                    { value: '6', label: 'Bulan Maks. Durasi', icon: Clock },
                    { value: '100%', label: 'Gratis Pendaftaran', icon: Heart },
                  ].map((card, i) => (
                    <div key={i} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
                      <card.icon size={22} className="text-blue-600 mb-3" />
                      <div className="font-[Outfit] text-2xl font-extrabold text-slate-900">{card.value}</div>
                      <div className="text-xs text-slate-500 font-medium mt-1">{card.label}</div>
                    </div>
                  ))}
                </div>
              </div>
              {/* Decorative dot */}
              <div className="absolute -top-4 -right-4 w-8 h-8 rounded-full bg-blue-600/10 hidden lg:block"></div>
              <div className="absolute -bottom-4 -left-4 w-12 h-12 rounded-full bg-sky-600/10 hidden lg:block"></div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          3. BIDANG PENEMPATAN PKL
          ══════════════════════════════════════════════════════════════ */}
      <section className="bg-slate-50 py-20 md:py-28 px-6" id="bidang">
        <div className="max-w-6xl mx-auto">
          <SectionHeader
            label="Bidang Penempatan"
            title="Pilih Bidang Sesuai Minatmu"
            subtitle="Temukan bidang magang yang sesuai dengan jurusan dan minatmu. Setiap bidang menawarkan pengalaman dan pembelajaran yang berbeda."
          />

          {loadingBidang ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="animate-pulse bg-white border border-slate-200 rounded-2xl h-52 flex items-center justify-center text-slate-400 font-medium"
                >
                  Memuat data bidang...
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
              {displayedBidang.map((item, idx) => {
                const rawSisa =
                  item.kuota_tersedia !== undefined
                    ? item.kuota_tersedia
                    : (item.kuota_total || 0) - (item.terpakai || 0)
                const sisa = Math.max(0, rawSisa || 0)
                const total = item.kuota_total || 0
                const penuh = sisa <= 0
                const BidangIcon = getBidangIcon(item.nama_bidang || item.nama)
                const persen = total > 0 ? Math.round(((total - sisa) / total) * 100) : 0

                return (
                  <div
                    key={item.id}
                    className="group bg-white rounded-2xl p-7 border border-slate-200/80 hover:border-blue-200 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between"
                    style={{ animationDelay: `${idx * 0.05}s` }}
                  >
                    <div>
                      <div className="flex items-start justify-between mb-5">
                        <div className="w-12 h-12 rounded-xl bg-blue-50 group-hover:bg-blue-100 flex items-center justify-center transition-colors">
                          <BidangIcon size={22} className="text-blue-600" />
                        </div>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-bold ${
                            penuh
                              ? 'bg-rose-50 text-rose-600 border border-rose-200'
                              : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}
                        >
                          {penuh ? 'Kuota Penuh' : `${sisa} Slot Tersedia`}
                        </span>
                      </div>
                      <h3 className="font-[Outfit] font-bold text-lg text-slate-900 mb-2">
                        {item.nama_bidang || item.nama}
                      </h3>
                      <p className="text-sm text-slate-500 leading-relaxed mb-5">
                        {item.deskripsi || 'Bidang magang dan praktik kerja lapangan Diskominfo Kukar.'}
                      </p>

                      {/* Progress bar */}
                      <div className="mb-2">
                        <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                          <span>Terisi {total - sisa}/{total}</span>
                          <span>{persen}%</span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-700 ${penuh ? 'bg-rose-400' : 'bg-blue-500'}`}
                            style={{ width: `${persen}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100">
                      <Link
                        to="/daftar"
                        className="group/link inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors"
                      >
                        Ajukan Sekarang
                        <ChevronRight size={16} className="group-hover/link:translate-x-1 transition-transform" />
                      </Link>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {bidangList.length > 4 && (
            <div className="text-center mt-10">
              <button
                onClick={() => setShowAllBidang(!showAllBidang)}
                className="px-7 py-3 rounded-full border-2 border-slate-300 text-slate-700 font-bold hover:border-blue-600 hover:text-blue-600 transition-all duration-300 text-sm inline-flex items-center gap-2"
              >
                {showAllBidang ? 'Tampilkan Lebih Sedikit' : `Lihat Semua ${bidangList.length} Bidang`}
                <ChevronDown size={16} className={`transition-transform duration-300 ${showAllBidang ? 'rotate-180' : ''}`} />
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          4. ALUR PENDAFTARAN (Timeline Stepper)
          ══════════════════════════════════════════════════════════════ */}
      <section className="bg-white py-20 md:py-28 px-6" id="alur">
        <div className="max-w-6xl mx-auto">
          <SectionHeader
            label="Alur Pendaftaran"
            title="Langkah Mudah Mendaftar PKL"
            subtitle="Ikuti 5 langkah sederhana untuk memulai pengalaman magang Anda di Diskominfo Kutai Kartanegara."
          />

          {/* Desktop Stepper */}
          <div className="hidden md:grid grid-cols-5 gap-0 mt-8 relative">
            {steps.map((step, i) => {
              const StepIcon = step.icon
              return (
                <div key={i} className="flex flex-col items-center text-center relative group">
                  {/* Connector line */}
                  {i < steps.length - 1 && (
                    <div className="absolute top-7 left-[calc(50%+24px)] w-[calc(100%-48px)] h-0.5 bg-blue-100 z-0">
                      <div className="h-full bg-blue-400 rounded-full" style={{ width: '100%' }}></div>
                    </div>
                  )}
                  {/* Step circle */}
                  <div className="relative z-10 w-14 h-14 rounded-2xl bg-blue-50 group-hover:bg-blue-600 border-2 border-blue-200 group-hover:border-blue-600 flex items-center justify-center transition-all duration-300 mb-5">
                    <StepIcon size={22} className="text-blue-600 group-hover:text-white transition-colors" />
                  </div>
                  {/* Step number */}
                  <span className="text-[11px] font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded-full mb-2">
                    Langkah {i + 1}
                  </span>
                  <h4 className="font-[Outfit] font-bold text-sm text-slate-900 mb-1">{step.title}</h4>
                  <p className="text-xs text-slate-500 leading-relaxed max-w-[160px]">{step.desc}</p>
                </div>
              )
            })}
          </div>

          {/* Mobile Vertical Stepper */}
          <div className="md:hidden space-y-0 mt-8">
            {steps.map((step, i) => {
              const StepIcon = step.icon
              return (
                <div key={i} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                      <StepIcon size={18} />
                    </div>
                    {i < steps.length - 1 && (
                      <div className="w-0.5 h-full bg-blue-100 my-1 min-h-[40px]"></div>
                    )}
                  </div>
                  <div className="pb-8">
                    <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Langkah {i + 1}</span>
                    <h4 className="font-bold text-sm text-slate-900 mt-0.5">{step.title}</h4>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </section>



      {/* ══════════════════════════════════════════════════════════════
          6. PERSYARATAN PKL
          ══════════════════════════════════════════════════════════════ */}
      <section className="bg-white py-20 md:py-28 px-6" id="persyaratan">
        <div className="max-w-6xl mx-auto">
          <SectionHeader
            label="Persyaratan"
            title="Persyaratan Pendaftaran PKL"
            subtitle="Pastikan Anda memenuhi seluruh persyaratan berikut sebelum melakukan pendaftaran."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-4">
            {persyaratan.map((item, i) => (
              <div
                key={i}
                className="flex items-start gap-4 p-5 rounded-xl bg-slate-50 border border-slate-100 hover:bg-blue-50/50 hover:border-blue-100 transition-all duration-300"
              >
                <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
                  <item.icon size={20} className="text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-800 leading-relaxed">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          7. BENEFIT / KEUNTUNGAN MAGANG
          ══════════════════════════════════════════════════════════════ */}
      <section className="bg-[#0b1f3f] py-20 md:py-28 px-6" id="benefit">
        <div className="max-w-6xl mx-auto">
          <SectionHeader
            label="Keuntungan"
            title="Mengapa Magang di Diskominfo?"
            subtitle="Berbagai manfaat yang akan Anda peroleh selama menjalani program magang di lingkungan Diskominfo Kutai Kartanegara."
            dark
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mt-4">
            {benefits.map((item, i) => (
              <div
                key={i}
                className="group bg-white/5 backdrop-blur-sm rounded-2xl p-7 border border-white/10 hover:bg-white/10 hover:border-white/20 hover:-translate-y-1 transition-all duration-300"
              >
                <div className="w-12 h-12 rounded-xl bg-blue-600/20 group-hover:bg-blue-600/30 flex items-center justify-center mb-5 transition-colors">
                  <item.icon size={22} className="text-blue-300" />
                </div>
                <h3 className="font-[Outfit] font-bold text-base text-white mb-2">{item.title}</h3>
                <p className="text-sm text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          8. TESTIMONI ALUMNI
          ══════════════════════════════════════════════════════════════ */}
      <section className="bg-white py-20 md:py-28 px-6" id="testimoni">
        <div className="max-w-6xl mx-auto">
          <SectionHeader
            label="Testimoni"
            title="Apa Kata Alumni Magang?"
            subtitle="Dengarkan pengalaman langsung dari mereka yang telah menyelesaikan program magang di Diskominfo."
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch mt-4">
            {/* Testimoni 1 */}
            <div className="bg-slate-50 rounded-2xl p-7 flex flex-col justify-between border border-slate-100 hover:shadow-lg hover:-translate-y-1.5 transition-all duration-300">
              <div>
                <div className="flex gap-1 mb-4">
                  {[1,2,3,4,5].map(s => <span key={s} className="text-amber-400 text-sm">★</span>)}
                </div>
                <p className="text-[0.95rem] leading-relaxed text-slate-600 font-medium mb-6">
                  "Magang di Diskominfo memberikan saya pemahaman mendalam tentang tata kelola e-government dan digitalisasi layanan publik."
                </p>
              </div>
              <div className="flex items-center gap-3 border-t border-slate-200/50 pt-5">
                <img
                  src="/assets/alumni-dafi.png"
                  alt="Foto Michael"
                  className="w-11 h-11 rounded-full object-cover border-2 border-white shadow-sm"
                />
                <div>
                  <h4 className="font-bold text-sm text-slate-900">Michael</h4>
                  <span className="text-xs text-slate-500">Mahasiswa, 21 Tahun</span>
                </div>
              </div>
            </div>

            {/* Testimoni 2 - Featured */}
            <div className="bg-blue-600 text-white rounded-2xl p-7 md:p-8 flex flex-col justify-between shadow-xl shadow-blue-600/15 hover:-translate-y-1.5 transition-all duration-300 lg:scale-[1.03] z-10">
              <div>
                <div className="flex gap-1 mb-4">
                  {[1,2,3,4,5].map(s => <span key={s} className="text-amber-300 text-sm">★</span>)}
                </div>
                <p className="text-[0.95rem] leading-relaxed text-blue-50 font-medium mb-6">
                  "Lingkungan kerja yang suportif serta proyek nyata yang menantang membuat saya siap terjun ke industri teknologi. Terima kasih Diskominfo Kukar!"
                </p>
              </div>
              <div className="flex items-center gap-3 border-t border-blue-500/30 pt-5">
                <img
                  src="/assets/alumni-amanda.png"
                  alt="Foto Sarah Jenkins"
                  className="w-11 h-11 rounded-full object-cover border-2 border-blue-500 shadow-sm"
                />
                <div>
                  <h4 className="font-bold text-sm text-white">Sarah Jenkins</h4>
                  <span className="text-xs text-blue-200">Mahasiswi, 21 Tahun</span>
                </div>
              </div>
            </div>

            {/* Testimoni 3 */}
            <div className="bg-slate-50 rounded-2xl p-7 flex flex-col justify-between border border-slate-100 hover:shadow-lg hover:-translate-y-1.5 transition-all duration-300">
              <div>
                <div className="flex gap-1 mb-4">
                  {[1,2,3,4,5].map(s => <span key={s} className="text-amber-400 text-sm">★</span>)}
                </div>
                <p className="text-[0.95rem] leading-relaxed text-slate-600 font-medium mb-6">
                  "Sangat bersyukur bisa berkontribusi dalam pengembangan sistem informasi desa. Pengalaman luar biasa yang tak ternilai."
                </p>
              </div>
              <div className="flex items-center gap-3 border-t border-slate-200/50 pt-5">
                <img
                  src="/assets/alumni-dafi.png"
                  alt="Foto David"
                  className="w-11 h-11 rounded-full object-cover border-2 border-white shadow-sm"
                />
                <div>
                  <h4 className="font-bold text-sm text-slate-900">David</h4>
                  <span className="text-xs text-slate-500">Mahasiswa, 21 Tahun</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          9. FAQ ACCORDION
          ══════════════════════════════════════════════════════════════ */}
      <section className="bg-slate-50 py-20 md:py-28 px-6" id="faq">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.6fr] gap-12 lg:gap-16 items-start">
            {/* Left Side: Header & CTA */}
            <div className="lg:sticky lg:top-28">
              <span className="inline-block text-xs font-bold tracking-[0.2em] uppercase mb-3 text-blue-600">
                FAQ
              </span>
              <h2 className="font-[Outfit] text-3xl md:text-4xl font-extrabold text-slate-900 leading-tight mb-4 tracking-tight">
                Pertanyaan Yang<br />
                <span className="text-blue-600">Sering Ditanyakan</span>
              </h2>
              <div className="section-divider mb-6"></div>
              <p className="text-slate-500 mb-8 text-sm font-medium leading-relaxed">
                Temukan jawaban untuk pertanyaan umum seputar program magang dan PKL di Diskominfo Kukar. Masih ada pertanyaan lain?
              </p>
              <a
                href="https://wa.me/6281280577713"
                target="_blank"
                rel="noreferrer"
                className="px-7 py-3 rounded-full bg-emerald-600 text-white font-bold hover:bg-emerald-700 hover:-translate-y-0.5 transition-all duration-300 shadow-md shadow-emerald-600/15 text-sm inline-flex items-center gap-2"
              >
                <Send size={15} />
                Hubungi Kami (WhatsApp)
              </a>
            </div>

            {/* Right Side: Accordion */}
            <div className="flex flex-col gap-3">
              {faqs.map((faq) => {
                const isOpen = activeFaq === faq.id
                return (
                  <div
                    key={faq.id}
                    className={`rounded-2xl border transition-all duration-300 overflow-hidden ${
                      isOpen
                        ? 'bg-white border-blue-200 shadow-md'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <button
                      onClick={() => setActiveFaq(isOpen ? null : faq.id)}
                      className="w-full px-6 py-5 flex items-center justify-between text-left font-bold text-sm text-slate-800 hover:text-blue-600 transition-colors"
                    >
                      <span className="pr-4">{faq.pertanyaan}</span>
                      <div
                        className={`p-1.5 rounded-full transition-all duration-300 shrink-0 ${
                          isOpen ? 'bg-blue-600 text-white rotate-180' : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        <ChevronDown size={16} />
                      </div>
                    </button>
                    <div className={`accordion-content ${isOpen ? 'open' : ''}`}>
                      <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed border-t border-slate-100 pt-4">
                        {faq.jawaban}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════
          10. KONTAK DISKOMINFO
          ══════════════════════════════════════════════════════════════ */}
      <section className="bg-white py-20 md:py-28 px-6" id="kontak">
        <div className="max-w-6xl mx-auto">
          <SectionHeader
            label="Hubungi Kami"
            title="Kontak Diskominfo Kukar"
            subtitle="Jangan ragu untuk menghubungi kami jika Anda memiliki pertanyaan atau membutuhkan informasi lebih lanjut."
          />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-4">
            <div className="bg-slate-50 rounded-2xl p-7 border border-slate-100 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-5">
                <MapPin size={22} className="text-blue-600" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 mb-2">Alamat Kantor</h3>
              <p className="text-sm text-slate-500 leading-relaxed">
                Jl. Wolter Monginsidi No. 1, Tenggarong, Kutai Kartanegara, Kalimantan Timur
              </p>
            </div>

            <div className="bg-slate-50 rounded-2xl p-7 border border-slate-100 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-5">
                <Phone size={22} className="text-blue-600" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 mb-2">Telepon</h3>
              <p className="text-sm text-slate-500 leading-relaxed">
                (0541) 661350
              </p>
              <p className="text-xs text-slate-400 mt-1">Senin - Jumat, 08:00 - 16:00 WITA</p>
            </div>

            <div className="bg-slate-50 rounded-2xl p-7 border border-slate-100 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center mb-5">
                <Mail size={22} className="text-blue-600" />
              </div>
              <h3 className="font-bold text-sm text-slate-900 mb-2">Email</h3>
              <p className="text-sm text-slate-500 leading-relaxed">
                diskominfo@kukarkab.go.id
              </p>
              <p className="text-xs text-slate-400 mt-1">Respons dalam 1×24 jam kerja</p>
            </div>
          </div>
        </div>
      </section>


      {/* ══════════════════════════════════════════════════════════════
          MODAL HUBUNGI KAMI
          ══════════════════════════════════════════════════════════════ */}

    </div>
  )
}
