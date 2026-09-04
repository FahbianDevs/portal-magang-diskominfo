import { useState } from 'react'
import {
  Link,
  useNavigate,
} from 'react-router-dom'

import {
  ArrowLeft,
  Mail,
  AlertCircle,
} from 'lucide-react'

import { useToast } from '../../components/Toast'
import api from '../../services/api'

export default function ForgotPasswordPage() {
  const { toast } = useToast()
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()

    setErrorMsg('')

    const cleanEmail = email
      .trim()
      .toLowerCase()

    if (!cleanEmail) {
      setErrorMsg('E-mail wajib diisi.')
      return
    }

    const emailPattern =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/

    if (!emailPattern.test(cleanEmail)) {
      setErrorMsg('Format e-mail tidak valid.')
      return
    }

    setLoading(true)

    try {
      const res = await api.post(
        '/auth/forgot-password',
        {
          email: cleanEmail,
        }
      )

      const message =
        res?.data?.message ||
        'Kode OTP reset kata sandi telah dikirim ke e-mail Anda.'

      toast(
        message,
        'success'
      )

      /*
       * Setelah kode OTP berhasil dikirim,
       * langsung pindah ke halaman verifikasi OTP.
       */
      navigate(
        '/verifikasi-reset-otp',
        {
          state: {
            email: cleanEmail,
          },
        }
      )
    } catch (err) {
      console.error(
        'Forgot password error:',
        err
      )

      const errors =
        err.response?.data?.errors

      const message =
        errors?.email?.[0] ||
        err.response?.data?.message ||
        err.response?.data?.error ||
        'Kode OTP reset kata sandi gagal dikirim. Silakan coba kembali.'

      setErrorMsg(message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full">

      {/* ========================================================
          KEMBALI KE LOGIN
      ======================================================== */}

      <div className="mb-7 sm:mb-8">

        <Link
          to="/masuk"
          className="
            inline-flex
            items-center
            gap-2
            text-sm
            font-semibold
            text-slate-500
            hover:text-[#2a4d87]
            transition-colors
          "
        >
          <ArrowLeft
            size={18}
            strokeWidth={2}
          />

          <span>
            Kembali ke Login
          </span>
        </Link>

      </div>

      {/* ========================================================
          HEADER
      ======================================================== */}

      <div className="mb-8">

        <div
          className="
            w-12
            h-12
            sm:w-14
            sm:h-14
            rounded-2xl
            bg-blue-50
            border
            border-blue-100
            text-blue-600
            flex
            items-center
            justify-center
            mb-5
          "
        >
          <Mail
            size={24}
            strokeWidth={2}
          />
        </div>

        <h1
          className="
            font-sans
            text-3xl
            sm:text-4xl
            font-extrabold
            text-slate-900
            tracking-tight
            leading-tight
            mb-3
          "
        >
          Lupa Kata Sandi
        </h1>

        <p
          className="
            text-sm
            sm:text-[15px]
            text-slate-500
            font-medium
            leading-relaxed
            max-w-md
          "
        >
          Masukkan e-mail yang terdaftar pada akun Anda.
          Kami akan mengirimkan kode OTP untuk mengatur ulang
          kata sandi.
        </p>

      </div>

      {/* ========================================================
          ERROR
      ======================================================== */}

      {errorMsg && (
        <div
          className="
            mb-6
            p-4
            rounded-xl
            bg-rose-50
            border
            border-rose-200
            flex
            items-start
            gap-3
            text-rose-700
          "
        >
          <AlertCircle
            size={19}
            className="shrink-0 mt-0.5"
          />

          <p className="text-sm font-semibold leading-relaxed">
            {errorMsg}
          </p>
        </div>
      )}

      {/* ========================================================
          FORM
      ======================================================== */}

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >

        {/* EMAIL */}
        <div className="flex flex-col gap-2">

          <label
            htmlFor="forgot-password-email"
            className="
              font-sans
              font-bold
              text-xs
              text-slate-500
              uppercase
              tracking-wider
            "
          >
            E-mail
          </label>

          <div className="relative">

            <input
              id="forgot-password-email"
              type="email"
              name="email"
              value={email}
              required
              autoComplete="email"
              disabled={loading}
              onChange={(e) => {
                setEmail(e.target.value)
                setErrorMsg('')
              }}
              placeholder="contoh@gmail.com"
              className="
                w-full
                pl-4
                pr-12
                py-3.5
                sm:py-4
                rounded-xl
                border
                border-slate-200
                bg-slate-50/50
                text-sm
                font-medium
                text-slate-900
                placeholder:text-slate-400
                outline-none
                transition-all
                duration-200
                focus:bg-white
                focus:border-blue-600
                focus:ring-4
                focus:ring-blue-600/10
                disabled:opacity-60
                disabled:cursor-not-allowed
              "
            />

            <Mail
              size={18}
              className="
                absolute
                right-4
                top-1/2
                -translate-y-1/2
                text-slate-400
                pointer-events-none
              "
            />

          </div>

        </div>

        {/* ======================================================
            BUTTON KIRIM OTP
        ====================================================== */}

        <button
          type="submit"
          disabled={loading}
          className="
            w-full
            py-3.5
            sm:py-4
            rounded-xl
            bg-[#2a4d87]
            text-white
            text-sm
            sm:text-base
            font-bold
            flex
            items-center
            justify-center
            gap-2
            hover:bg-[#1f3b68]
            hover:shadow-lg
            active:scale-[0.99]
            transition-all
            duration-300
            disabled:opacity-60
            disabled:cursor-not-allowed
            disabled:active:scale-100
          "
        >
          {loading ? (
            <>
              <div
                className="
                  w-5
                  h-5
                  rounded-full
                  border-2
                  border-white/30
                  border-t-white
                  animate-spin
                "
              />

              <span>
                Mengirim Kode...
              </span>
            </>
          ) : (
            <>
              <Mail size={18} />

              <span>
                Kirim Kode Reset
              </span>
            </>
          )}
        </button>

      </form>

      {/* ========================================================
          BOTTOM
      ======================================================== */}

      <div
        className="
          mt-7
          pt-6
          border-t
          border-slate-100
          text-center
        "
      >

        <p
          className="
            text-xs
            sm:text-sm
            text-slate-500
            leading-relaxed
          "
        >
          Sudah ingat kata sandi?{' '}

          <Link
            to="/masuk"
            className="
              font-bold
              text-[#009bde]
              hover:underline
            "
          >
            Masuk kembali
          </Link>

        </p>

      </div>

    </div>
  )
}