import {
  useEffect,
  useState,
} from 'react'

import {
  Link,
  useLocation,
  useNavigate,
} from 'react-router-dom'

import {
  ArrowLeft,
  LockKeyhole,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle2,
} from 'lucide-react'

import { useToast } from '../../components/Toast'
import api from '../../services/api'

export default function ResetPasswordPage() {
  const location = useLocation()
  const navigate = useNavigate()
  const { toast } = useToast()

  const email =
    location.state?.email || ''

  const otp =
    location.state?.otp || ''

  const [
    password,
    setPassword,
  ] = useState('')

  const [
    passwordConfirmation,
    setPasswordConfirmation,
  ] = useState('')

  const [
    showPassword,
    setShowPassword,
  ] = useState(false)

  const [
    showConfirmation,
    setShowConfirmation,
  ] = useState(false)

  const [
    loading,
    setLoading,
  ] = useState(false)

  const [
    errorMsg,
    setErrorMsg,
  ] = useState('')

  useEffect(() => {
    if (
      !email ||
      !otp
    ) {
      navigate(
        '/lupa-kata-sandi',
        {
          replace: true,
        }
      )
    }
  }, [
    email,
    otp,
    navigate,
  ])

  const handleSubmit = async (e) => {
    e.preventDefault()

    setErrorMsg('')

    if (
      password.length < 8
    ) {
      setErrorMsg(
        'Kata sandi minimal 8 karakter.'
      )

      return
    }

    if (
      password !==
      passwordConfirmation
    ) {
      setErrorMsg(
        'Konfirmasi kata sandi tidak cocok.'
      )

      return
    }

    setLoading(true)

    try {
      const res = await api.post(
        '/auth/reset-password',
        {
          email,
          otp,
          password,
          password_confirmation:
            passwordConfirmation,
        }
      )

      toast(
        res?.data?.message ||
          'Kata sandi berhasil diubah.',
        'success'
      )

      navigate(
        '/masuk',
        {
          replace: true,
        }
      )
    } catch (err) {
      console.error(
        'Reset password error:',
        err
      )

      const errors =
        err.response?.data?.errors

      const message =
        errors?.otp?.[0] ||
        errors?.password?.[0] ||
        errors?.email?.[0] ||
        err.response?.data?.message ||
        'Kata sandi gagal diubah.'

      setErrorMsg(message)
    } finally {
      setLoading(false)
    }
  }

  if (
    !email ||
    !otp
  ) {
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
          "
        >
          <ArrowLeft size={18} />

          Kembali
        </Link>
      </div>

      {/* HEADER */}
      <div className="mb-7">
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
          <LockKeyhole size={25} />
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
          Buat Kata Sandi Baru
        </h1>

        <p
          className="
            text-sm
            sm:text-[15px]
            text-slate-500
            leading-relaxed
          "
        >
          Buat kata sandi baru untuk akun:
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

      {/* OTP VERIFIED */}
      <div
        className="
          mb-6
          p-4
          rounded-xl
          bg-emerald-50
          border
          border-emerald-200
          flex
          gap-3
          text-emerald-700
        "
      >
        <CheckCircle2
          size={19}
          className="shrink-0 mt-0.5"
        />

        <div>
          <p className="text-sm font-bold">
            Kode OTP berhasil diverifikasi
          </p>

          <p className="text-xs mt-1">
            Silakan masukkan kata sandi baru.
          </p>
        </div>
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

          <p className="text-sm font-semibold">
            {errorMsg}
          </p>
        </div>
      )}

      {/* FORM */}
      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >

        {/* PASSWORD */}
        <div className="flex flex-col gap-2">

          <label
            htmlFor="new-password"
            className="
              text-xs
              font-bold
              text-slate-500
              uppercase
              tracking-wider
            "
          >
            Kata Sandi Baru
          </label>

          <div className="relative">

            <input
              id="new-password"
              type={
                showPassword
                  ? 'text'
                  : 'password'
              }
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => {
                setPassword(
                  e.target.value
                )

                setErrorMsg('')
              }}
              placeholder="Minimal 8 karakter"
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
                text-slate-900
                outline-none
                transition-all
                focus:bg-white
                focus:border-blue-600
                focus:ring-4
                focus:ring-blue-600/10
              "
            />

            <button
              type="button"
              onClick={() =>
                setShowPassword(
                  (prev) => !prev
                )
              }
              className="
                absolute
                right-4
                top-1/2
                -translate-y-1/2
                text-slate-400
                hover:text-slate-700
              "
              aria-label={
                showPassword
                  ? 'Sembunyikan kata sandi'
                  : 'Tampilkan kata sandi'
              }
            >
              {showPassword ? (
                <EyeOff size={19} />
              ) : (
                <Eye size={19} />
              )}
            </button>

          </div>

        </div>

        {/* CONFIRM */}
        <div className="flex flex-col gap-2">

          <label
            htmlFor="confirm-password"
            className="
              text-xs
              font-bold
              text-slate-500
              uppercase
              tracking-wider
            "
          >
            Konfirmasi Kata Sandi
          </label>

          <div className="relative">

            <input
              id="confirm-password"
              type={
                showConfirmation
                  ? 'text'
                  : 'password'
              }
              required
              minLength={8}
              autoComplete="new-password"
              value={
                passwordConfirmation
              }
              onChange={(e) => {
                setPasswordConfirmation(
                  e.target.value
                )

                setErrorMsg('')
              }}
              placeholder="Ulangi kata sandi baru"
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
                text-slate-900
                outline-none
                transition-all
                focus:bg-white
                focus:border-blue-600
                focus:ring-4
                focus:ring-blue-600/10
              "
            />

            <button
              type="button"
              onClick={() =>
                setShowConfirmation(
                  (prev) => !prev
                )
              }
              className="
                absolute
                right-4
                top-1/2
                -translate-y-1/2
                text-slate-400
                hover:text-slate-700
              "
              aria-label={
                showConfirmation
                  ? 'Sembunyikan konfirmasi kata sandi'
                  : 'Tampilkan konfirmasi kata sandi'
              }
            >
              {showConfirmation ? (
                <EyeOff size={19} />
              ) : (
                <Eye size={19} />
              )}
            </button>

          </div>

        </div>

        {/* SUBMIT */}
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
            disabled:opacity-60
            disabled:cursor-not-allowed
          "
        >
          {loading
            ? 'Menyimpan...'
            : 'Ubah Kata Sandi'}
        </button>

      </form>

    </div>
  )
}