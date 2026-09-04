import { useEffect, useRef, useState } from 'react'
import {
  Link,
  useLocation,
  useNavigate,
} from 'react-router-dom'

import {
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
} from 'lucide-react'

import { useToast } from '../../components/Toast'
import api from '../../services/api'

export default function ResetPasswordOtpPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { toast } = useToast()

  const email = location.state?.email || ''

  const [otp, setOtp] = useState([
    '',
    '',
    '',
    '',
    '',
    '',
  ])

  const [loading, setLoading] = useState(false)
  const [resending, setResending] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  const inputRefs = useRef([])

  useEffect(() => {
    if (!email) {
      navigate(
        '/lupa-kata-sandi',
        {
          replace: true,
        }
      )
    }
  }, [email, navigate])

  const handleOtpChange = (
    index,
    value
  ) => {
    const digit = value
      .replace(/\D/g, '')
      .slice(-1)

    const newOtp = [...otp]

    newOtp[index] = digit

    setOtp(newOtp)
    setErrorMsg('')

    if (
      digit &&
      index < 5
    ) {
      inputRefs.current[
        index + 1
      ]?.focus()
    }
  }

  const handleKeyDown = (
    index,
    e
  ) => {
    if (
      e.key === 'Backspace' &&
      !otp[index] &&
      index > 0
    ) {
      inputRefs.current[
        index - 1
      ]?.focus()
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()

    const pasted = e.clipboardData
      .getData('text')
      .replace(/\D/g, '')
      .slice(0, 6)

    if (!pasted) {
      return
    }

    const digits = [
      '',
      '',
      '',
      '',
      '',
      '',
    ]

    pasted
      .split('')
      .forEach(
        (digit, index) => {
          digits[index] = digit
        }
      )

    setOtp(digits)

    const focusIndex =
      Math.min(
        pasted.length,
        6
      ) - 1

    inputRefs.current[
      focusIndex
    ]?.focus()
  }

  const handleVerify = async (e) => {
    e.preventDefault()

    setErrorMsg('')

    const otpCode = otp.join('')

    if (otpCode.length !== 6) {
      setErrorMsg(
        'Masukkan kode OTP 6 digit.'
      )
      return
    }

    setLoading(true)

    try {
      const res = await api.post(
        '/auth/verify-reset-otp',
        {
          email,
          otp: otpCode,
        }
      )

      toast(
        res?.data?.message ||
          'Kode OTP berhasil diverifikasi.',
        'success'
      )

      navigate(
        '/reset-password',
        {
          state: {
            email,
            otp: otpCode,
          },
          replace: true,
        }
      )
    } catch (err) {
      console.error(
        'Verify reset OTP error:',
        err
      )

      const errors =
        err.response?.data?.errors

      const message =
        errors?.otp?.[0] ||
        errors?.email?.[0] ||
        err.response?.data?.message ||
        'Kode OTP tidak valid atau sudah kedaluwarsa.'

      setErrorMsg(message)
    } finally {
      setLoading(false)
    }
  }

  const handleResend = async () => {
    if (!email) {
      return
    }

    setResending(true)
    setErrorMsg('')

    try {
      const res = await api.post(
        '/auth/forgot-password',
        {
          email,
        }
      )

      setOtp([
        '',
        '',
        '',
        '',
        '',
        '',
      ])

      setTimeout(() => {
        inputRefs.current[0]?.focus()
      }, 100)

      toast(
        res?.data?.message ||
          'Kode OTP baru telah dikirim.',
        'success'
      )
    } catch (err) {
      const message =
        err.response?.data?.message ||
        'Kode OTP gagal dikirim ulang.'

      setErrorMsg(message)
    } finally {
      setResending(false)
    }
  }

  if (!email) {
    return null
  }

  return (
    <div className="w-full">

      {/* KEMBALI */}
      <div className="mb-7 sm:mb-8">
        <Link
          to="/lupa-kata-sandi"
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
          <ArrowLeft size={18} />

          <span>
            Kembali
          </span>
        </Link>
      </div>

      {/* HEADER */}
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
          <ShieldCheck size={26} />
        </div>

        <h1
          className="
            text-3xl
            sm:text-4xl
            font-extrabold
            text-slate-900
            tracking-tight
            leading-tight
            mb-3
          "
        >
          Verifikasi Kode OTP
        </h1>

        <p
          className="
            text-sm
            sm:text-[15px]
            text-slate-500
            font-medium
            leading-relaxed
          "
        >
          Masukkan kode OTP 6 digit yang telah
          dikirim ke:
        </p>

        <p
          className="
            text-sm
            font-bold
            text-slate-800
            mt-2
            break-all
          "
        >
          {email}
        </p>
      </div>

      {/* ERROR */}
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

      {/* FORM */}
      <form
        onSubmit={handleVerify}
        className="space-y-6"
      >

        <div>
          <label
            className="
              block
              text-xs
              font-bold
              text-slate-500
              uppercase
              tracking-wider
              mb-3
            "
          >
            Kode OTP
          </label>

          <div
            className="
              grid
              grid-cols-6
              gap-2
              sm:gap-3
            "
            onPaste={handlePaste}
          >
            {otp.map(
              (digit, index) => (
                <input
                  key={index}
                  ref={(element) => {
                    inputRefs.current[
                      index
                    ] = element
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete={
                    index === 0
                      ? 'one-time-code'
                      : 'off'
                  }
                  maxLength={1}
                  value={digit}
                  autoFocus={
                    index === 0
                  }
                  onChange={(e) =>
                    handleOtpChange(
                      index,
                      e.target.value
                    )
                  }
                  onKeyDown={(e) =>
                    handleKeyDown(
                      index,
                      e
                    )
                  }
                  className="
                    w-full
                    h-14
                    sm:h-16
                    rounded-xl
                    border
                    border-slate-200
                    bg-slate-50
                    text-center
                    text-xl
                    sm:text-2xl
                    font-extrabold
                    text-slate-900
                    outline-none
                    transition-all
                    focus:bg-white
                    focus:border-blue-600
                    focus:ring-4
                    focus:ring-blue-600/10
                  "
                />
              )
            )}
          </div>
        </div>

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
            hover:bg-[#1f3b68]
            transition-all
            flex
            items-center
            justify-center
            disabled:opacity-60
            disabled:cursor-not-allowed
          "
        >
          {loading
            ? 'Memverifikasi...'
            : 'Verifikasi Kode OTP'}
        </button>

      </form>

      {/* RESEND */}
      <div
        className="
          mt-7
          pt-6
          border-t
          border-slate-100
          text-center
        "
      >
        <p className="text-sm text-slate-500 mb-2">
          Belum menerima kode OTP?
        </p>

        <button
          type="button"
          disabled={resending}
          onClick={handleResend}
          className="
            inline-flex
            items-center
            justify-center
            gap-2
            text-sm
            font-bold
            text-[#009bde]
            hover:underline
            disabled:opacity-60
          "
        >
          <RefreshCw
            size={15}
            className={
              resending
                ? 'animate-spin'
                : ''
            }
          />

          {resending
            ? 'Mengirim...'
            : 'Kirim Ulang OTP'}
        </button>
      </div>

    </div>
  )
}