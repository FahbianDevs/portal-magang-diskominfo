import { useState, useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../hooks'
import { useToast } from '../../components/Toast'
import { ArrowLeft, CheckCircle2, Copy, AlertCircle } from 'lucide-react'
import api from '../../services/api'

export default function VerifyOtpPage() {
  const { login } = useAuth()
  const { toast } = useToast()
  const location = useLocation()
  const navigate = useNavigate()

  const email = location.state?.email || ''
  const [devOtpCode, setDevOtpCode] = useState(location.state?.otp_code || null)

  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const inputRefs = useRef([])

  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const [countdown, setCountdown] = useState(120) // 2 minutes resend timer
  const [canResend, setCanResend] = useState(false)

  useEffect(() => {
    if (!email) {
      navigate('/daftar')
    }
  }, [email, navigate])

  // Timer countdown
  useEffect(() => {
    let timer
    if (countdown > 0) {
      timer = setInterval(() => setCountdown((c) => c - 1), 1000)
    } else {
      setCanResend(true)
    }
    return () => clearInterval(timer)
  }, [countdown])

  // Handle single character change
  const handleChange = (index, value) => {
    if (isNaN(value)) return
    const newOtp = [...otp]
    newOtp[index] = value.substring(value.length - 1)
    setOtp(newOtp)
    setErrorMsg('')

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1].focus()
    }
  }

  // Handle backspace navigation
  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1].focus()
    }
  }

  // Handle full OTP paste
  const handlePaste = (e) => {
    e.preventDefault()
    const pasteData = e.clipboardData.getData('text').trim()
    if (/^\d{6}$/.test(pasteData)) {
      const digits = pasteData.split('')
      setOtp(digits)
      inputRefs.current[5]?.focus()
      setErrorMsg('')
    }
  }

  const handleCopyCode = () => {
    if (devOtpCode) {
      navigator.clipboard.writeText(devOtpCode)
      toast('Kode OTP disalin ke clipboard!', 'success')
      setOtp(devOtpCode.split(''))
      inputRefs.current[5]?.focus()
    }
  }

  const handleVerify = async (e) => {
    e.preventDefault()
    const fullOtp = otp.join('')
    if (fullOtp.length < 6) {
      setErrorMsg('Harap masukkan 6 digit kode OTP.')
      return
    }

    setLoading(true)
    setErrorMsg('')

    try {
      const res = await api.post('/auth/verify-otp', {
        email: email,
        otp: fullOtp,
      })

      const { user, token } = res.data.data
      if (token) {
        login(user, token)
        toast('Akun berhasil diverifikasi! Selamat datang.', 'success')
        navigate('/profile', { replace: true })
      } else {
        toast('Akun diverifikasi! Silakan masuk.', 'success')
        navigate('/masuk')
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Kode OTP salah atau sudah kadaluarsa.'
      setErrorMsg(msg)
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (!canResend) return
    setCanResend(false)
    setCountdown(120)
    setErrorMsg('')

    try {
      const res = await api.post('/auth/resend-otp', { email })
      const newCode = res.data?.data?.otp_code
      if (newCode) {
        setDevOtpCode(newCode)
      }
      toast('Kode OTP baru telah dikirimkan!', 'success')
    } catch (err) {
      toast('Gagal mengirim ulang kode OTP.', 'error')
      setCanResend(true)
    }
  }

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60)
    const s = secs % 60
    return `${String(mins).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  return (
    <div>
      <Link
        to="/daftar"
        className="group inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900 transition-colors mb-6"
      >
        <ArrowLeft size={16} className="transform group-hover:-translate-x-1 transition-transform" />
        <span>Kembali ke Daftar</span>
      </Link>

      <div className="mb-8">
        <h1 className="font-sans text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
          Verifikasi OTP
        </h1>
        <p className="text-sm text-slate-500 font-medium leading-relaxed">
          Kami telah mengirimkan kode verifikasi ke email{' '}
          <span className="text-slate-900 font-bold underline decoration-[#009bde] decoration-2">
            {email}
          </span>
          . Silakan masukkan kode di bawah ini.
        </p>
      </div>

      {/* BANNER KODE OTP (karena MAIL_MAILER=log untuk pengembangan lokal) */}
      {devOtpCode && (
        <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border-2 border-emerald-300 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CheckCircle2 size={24} className="text-emerald-600 shrink-0" />
            <div>
              <p className="text-xs font-bold text-emerald-800 uppercase tracking-wider">
                Kode OTP Anda (Dev Mode)
              </p>
              <p className="font-mono text-2xl font-extrabold text-emerald-900 tracking-widest mt-0.5">
                {devOtpCode}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopyCode}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm transition-all"
          >
            <Copy size={14} />
            <span>Salin & Isi</span>
          </button>
        </div>
      )}

      {errorMsg && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-3 text-rose-700">
          <AlertCircle size={20} className="shrink-0 mt-0.5" />
          <p className="text-sm font-semibold">{errorMsg}</p>
        </div>
      )}

      <form onSubmit={handleVerify} className="space-y-6">
        {/* 6 OTP Inputs */}
        <div className="flex justify-between gap-2 sm:gap-3" onPaste={handlePaste}>
          {otp.map((digit, idx) => (
            <input
              key={idx}
              ref={(el) => (inputRefs.current[idx] = el)}
              type="text"
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(e) => handleChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              className="w-12 h-14 sm:w-14 sm:h-16 text-center text-2xl font-extrabold rounded-xl border border-slate-200 bg-slate-50/50 focus:bg-white focus:border-blue-600 focus:ring-4 focus:ring-blue-600/10 outline-none transition-all text-slate-900 shadow-sm"
              required
            />
          ))}
        </div>

        {/* Countdown / Resend */}
        <div className="flex flex-col items-center justify-center text-sm font-semibold text-slate-500 gap-2">
          {!canResend ? (
            <span>
              Kirim ulang kode dalam{' '}
              <span className="text-blue-600 font-extrabold font-mono">
                {formatTime(countdown)}
              </span>
            </span>
          ) : (
            <button
              type="button"
              onClick={handleResend}
              className="text-[#009bde] hover:underline font-bold"
            >
              Kirim Ulang Kode OTP
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-4 rounded-xl bg-[#2a4d87] text-white font-sans font-bold hover:bg-[#1f3b68] hover:shadow-lg transition-all duration-300 tracking-wide flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              <span>Memverifikasi...</span>
            </>
          ) : (
            <span>Verifikasi & Masuk</span>
          )}
        </button>
      </form>
    </div>
  )
}
