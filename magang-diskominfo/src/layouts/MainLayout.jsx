import { useState, useEffect } from 'react'
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks'
import { useToast } from '../components/Toast'
import { Menu, X, LogOut, User, LayoutDashboard, MapPin, Phone, Mail, Globe } from 'lucide-react'
import api from '../services/api'

export default function MainLayout() {
  const { user, isAuthenticated, logout } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout')
    } catch {
      // ignore
    } finally {
      logout()
      toast('Berhasil keluar dari akun', 'success')
      navigate('/')
    }
  }

  const isHome = location.pathname === '/'

  // ── SCROLL LISTENER for Navbar transparency ────────────
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 40)
    }

    window.addEventListener('scroll', handleScroll, { passive: true })
    handleScroll()

    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const navLinks = [
    { label: 'Beranda', href: '/', isLink: true },
    {
      label: 'Tentang',
      href: isHome ? '#tentang' : '/#tentang',
      isLink: false,
    },
    {
      label: 'Bidang',
      href: isHome ? '#bidang' : '/#bidang',
      isLink: false,
    },
    {
      label: 'Alur',
      href: isHome ? '#alur' : '/#alur',
      isLink: false,
    },
    {
      label: 'Cek Status',
      href: '/status',
      isLink: true,
    },
    {
      label: 'FAQ',
      href: isHome ? '#faq' : '/#faq',
      isLink: false,
    },
  ]

  // Style navbar berdasarkan posisi scroll
  const navbarBg =
    isHome && !scrolled
      ? 'navbar-transparent'
      : 'navbar-solid'

  const navTextColor =
    isHome && !scrolled
      ? 'text-white/80 hover:text-white'
      : 'text-slate-600 hover:text-blue-600'

  const logoFilter =
    isHome && !scrolled
      ? 'brightness-0 invert'
      : ''

  return (
    <div className="min-h-screen flex flex-col pt-20 bg-white font-sans">

      {/* ── NAVBAR ─────────────────────────────────────────────── */}
      <nav
        className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${navbarBg}`}
      >
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">

          {/* Logo */}
          <Link to="/" className="flex items-center">
            <img
              src="/assets/logo-kominfo.png"
              alt="Logo Diskominfo Kukar"
              className={`h-9 w-auto transition-all duration-300 ${logoFilter}`}
            />
          </Link>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className={`md:hidden p-2 rounded-lg focus:outline-none transition-colors ${
              isHome && !scrolled
                ? 'text-white hover:text-white/80'
                : 'text-slate-700 hover:text-slate-900'
            }`}
            aria-label="Toggle navigasi menu"
          >
            {mobileMenuOpen ? (
              <X size={24} />
            ) : (
              <Menu size={24} />
            )}
          </button>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">

            <ul className="flex items-center gap-7">
              {navLinks.map((link, i) => (
                <li key={i}>
                  {link.isLink ? (
                    <Link
                      to={link.href}
                      className={`font-semibold text-sm transition-colors ${navTextColor}`}
                    >
                      {link.label}
                    </Link>
                  ) : (
                    <a
                      href={link.href}
                      className={`font-semibold text-sm transition-colors ${navTextColor}`}
                    >
                      {link.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>

            {/* Desktop Actions */}
            <div className="flex items-center gap-3">

              {!isAuthenticated ? (

                /* Login Admin sudah dihapus */
                <Link
                  to="/daftar"
                  className="px-5 py-2 rounded-full bg-blue-600 text-white font-bold text-sm hover:bg-blue-700 transition-all duration-300 shadow-md shadow-blue-600/15"
                >
                  Daftar PKL
                </Link>

              ) : (

                <div className="flex items-center gap-3">

                  {user?.role === 'admin' ? (

                    <Link
                      to="/admin"
                      className="flex items-center gap-2 px-5 py-2 rounded-full bg-blue-600 text-white font-bold text-sm hover:bg-blue-700 transition-all"
                    >
                      <LayoutDashboard size={16} />
                      Dashboard Admin
                    </Link>

                  ) : (

                    <Link
                      to="/profile"
                      className="flex items-center gap-2 px-5 py-2 rounded-full bg-slate-100 text-slate-900 font-bold text-sm hover:bg-slate-200 transition-all"
                    >
                      <User size={16} />

                      {user?.profile?.nama_lengkap ||
                        user?.email?.split('@')[0] ||
                        'Profil Saya'}
                    </Link>

                  )}

                  <button
                    onClick={handleLogout}
                    className="p-2 rounded-full text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    title="Keluar"
                  >
                    <LogOut size={18} />
                  </button>

                </div>

              )}

            </div>
          </div>
        </div>

        {/* ── MOBILE DROPDOWN ─────────────────────────────────── */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-100 px-6 py-5 space-y-4 shadow-lg animate-fade-in-down">

            <ul className="space-y-3 font-medium text-slate-700">

              {navLinks.map((link, i) => (
                <li key={i}>

                  {link.isLink ? (

                    <Link
                      to={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block py-1 hover:text-blue-600 text-sm"
                    >
                      {link.label}
                    </Link>

                  ) : (

                    <a
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className="block py-1 hover:text-blue-600 text-sm"
                    >
                      {link.label}
                    </a>

                  )}

                </li>
              ))}

            </ul>

            <div className="pt-4 border-t border-slate-100 flex flex-col gap-3">

              {!isAuthenticated ? (

                /* Login Admin mobile juga sudah dihapus */
                <Link
                  to="/daftar"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-full bg-blue-600 text-white font-bold text-sm"
                >
                  Daftar PKL
                </Link>

              ) : (

                <>

                  <Link
                    to={
                      user?.role === 'admin'
                        ? '/admin'
                        : '/profile'
                    }
                    onClick={() => setMobileMenuOpen(false)}
                    className="w-full text-center py-2.5 rounded-full bg-blue-600 text-white font-bold text-sm"
                  >
                    {user?.role === 'admin'
                      ? 'Dashboard Admin'
                      : 'Profil Saya'}
                  </Link>

                  <button
                    onClick={() => {
                      setMobileMenuOpen(false)
                      handleLogout()
                    }}
                    className="w-full py-2 text-rose-600 font-bold text-sm"
                  >
                    Keluar
                  </button>

                </>

              )}

            </div>
          </div>
        )}

      </nav>

      {/* ── CONTENT ────────────────────────────────────────────── */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* ── FOOTER RESMI DISKOMINFO KUKAR ─────────────────────── */}
      <footer className="bg-[#0b1f3f] text-slate-300 pt-16 pb-8 px-6">

        <div className="max-w-6xl mx-auto">

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">

            {/* Kolom 1: Logo & Deskripsi */}
            <div className="lg:col-span-1 flex flex-col gap-4">

              <Link to="/" className="flex items-center">
                <img
                  src="/assets/logo-kominfo.png"
                  alt="Logo Diskominfo Kukar"
                  className="h-12 w-auto brightness-0 invert"
                />
              </Link>

              <p className="text-sm text-slate-400 leading-relaxed">
                Portal resmi pendaftaran Magang dan Praktik Kerja
                Lapangan (PKL) di Dinas Komunikasi dan Informatika
                Kabupaten Kutai Kartanegara.
              </p>

            </div>

            {/* Kolom 2: Navigasi */}
            <div className="flex flex-col gap-3">

              <h5 className="text-sm font-bold text-white mb-1 uppercase tracking-wider">
                Navigasi
              </h5>

              <a
                href="#tentang"
                className="text-sm text-slate-400 hover:text-white transition-colors"
              >
                Tentang Program
              </a>

              <a
                href="#bidang"
                className="text-sm text-slate-400 hover:text-white transition-colors"
              >
                Bidang Penempatan
              </a>

              <a
                href="#alur"
                className="text-sm text-slate-400 hover:text-white transition-colors"
              >
                Alur Pendaftaran
              </a>

              <a
                href="#faq"
                className="text-sm text-slate-400 hover:text-white transition-colors"
              >
                FAQ
              </a>

              <Link
                to="/daftar"
                className="text-sm text-slate-400 hover:text-white transition-colors"
              >
                Daftar PKL
              </Link>

            </div>

            {/* Kolom 3: Link Terkait */}
            <div className="flex flex-col gap-3">

              <h5 className="text-sm font-bold text-white mb-1 uppercase tracking-wider">
                Link Terkait
              </h5>

              <a
                href="https://kukarkab.go.id"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-slate-400 hover:text-white transition-colors"
              >
                Website Pemkab Kukar
              </a>

              <a
                href="https://kominfo.go.id"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-slate-400 hover:text-white transition-colors"
              >
                Kemenkominfo RI
              </a>

              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-slate-400 hover:text-white transition-colors"
              >
                Instagram Diskominfo
              </a>

              <a
                href="https://facebook.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm text-slate-400 hover:text-white transition-colors"
              >
                Facebook Diskominfo
              </a>

            </div>

            {/* Kolom 4: Kontak */}
            <div className="flex flex-col gap-3">

              <h5 className="text-sm font-bold text-white mb-1 uppercase tracking-wider">
                Kontak
              </h5>

              <div className="flex items-start gap-2.5 text-sm text-slate-400">
                <MapPin
                  size={15}
                  className="shrink-0 mt-0.5 text-slate-500"
                />

                <span>
                  Jl. Wolter Monginsidi No. 1, Tenggarong,
                  Kutai Kartanegara, Kaltim
                </span>
              </div>

              <div className="flex items-center gap-2.5 text-sm text-slate-400">
                <Phone
                  size={15}
                  className="shrink-0 text-slate-500"
                />
                <span>(0541) 661350</span>
              </div>

              <div className="flex items-center gap-2.5 text-sm text-slate-400">
                <Mail
                  size={15}
                  className="shrink-0 text-slate-500"
                />
                <span>diskominfo@kukarkab.go.id</span>
              </div>

              <div className="flex items-center gap-2.5 text-sm text-slate-400">

                <Globe
                  size={15}
                  className="shrink-0 text-slate-500"
                />

                <a
                  href="https://kukarkab.go.id"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  kukarkab.go.id
                </a>

              </div>

            </div>

          </div>

          {/* Divider */}
          <div className="border-t border-white/10 my-6"></div>

          {/* Footer Bottom */}
          <div id="kebijakan-privasi" className="flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500">

            <p>
              &copy; {new Date().getFullYear()} Dinas Komunikasi
              dan Informatika Kabupaten Kutai Kartanegara.
              Seluruh Hak Cipta Dilindungi.
            </p>

            <div className="flex items-center gap-4">

              <a
                href="#kebijakan-privasi"
                className="hover:text-white transition-colors"
              >
                Kebijakan Privasi
              </a>

              <span className="text-slate-700">
                •
              </span>

              <a
                href="#syarat-ketentuan"
                className="hover:text-white transition-colors"
                id="syarat-ketentuan"
              >
                Syarat & Ketentuan
              </a>

            </div>

          </div>

        </div>

      </footer>

    </div>
  )
}