import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { useAuth } from '../../hooks'
import { useToast } from '../../components/Toast'

import {
  Eye,
  EyeOff,
  AlertCircle,
} from 'lucide-react'

import api from '../../services/api'

export default function LoginPage() {
  const { login } = useAuth()
  const { toast } = useToast()
  const navigate = useNavigate()

  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [rememberMe, setRememberMe] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)

  
  const handleLogin = async (e) => {
    e.preventDefault()

    setErrorMsg('')

    if (
      !identifier.trim() ||
      !password
    ) {
      setErrorMsg(
        'Harap lengkapi Email/NIK dan Kata Sandi.'
      )

      return
    }

    setLoading(true)

    try {
      /*
       * Backend menggunakan field "email"
       * untuk Email / NIK / NISN / NIM.
       */
      const res = await api.post(
        '/auth/login',
        {
          email: identifier.trim(),
          password,
          remember_me: rememberMe,
        }
      )

      const {
        user,
        token,
      } = res.data.data

      /*
       * Simpan autentikasi.
       */
      login(
        user,
        token
      )

      toast(
        'Berhasil masuk! Selamat datang kembali.',
        'success'
      )

      /*
       * Redirect berdasarkan role.
       */
      if (
        user?.role === 'admin'
      ) {
        navigate(
          '/admin',
          {
            replace: true,
          }
        )
      } else {
        navigate(
          '/profile',
          {
            replace: true,
          }
        )
      }
    } catch (err) {
      const errors =
        err.response?.data?.errors

      const msg =
        errors?.email?.[0] ||
        err.response?.data?.message ||
        'Gagal masuk. Periksa kembali Email/NIK dan Kata Sandi Anda.'

      setErrorMsg(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="w-full">

      {/* ========================================================
          HEADER FORM
      ======================================================== */}

      <div className="mb-10">

        <h1
          className="
            font-sans
            text-3xl
            sm:text-4xl
            font-extrabold
            text-slate-900
            tracking-tight
            leading-tight
            mb-2
          "
        >
          Masuk Akun
        </h1>

        <p
          className="
            text-sm
            text-slate-500
            font-medium
            leading-relaxed
            max-w-md
          "
        >
          Masuk dengan Email atau NIK/NISN/NIM dan nikmati akses
          ke semua informasi.
        </p>

      </div>

      {/* ========================================================
          ALERT ERROR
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
            size={20}
            className="shrink-0 mt-0.5"
          />

          <p
            className="
              text-sm
              font-semibold
              leading-relaxed
            "
          >
            {errorMsg}
          </p>

        </div>
      )}

      {/* ========================================================
          FORM LOGIN
      ======================================================== */}

      <form
        onSubmit={handleLogin}
        className="space-y-5"
      >

        {/* ======================================================
            EMAIL / NIK / NISN / NIM
        ====================================================== */}

        <div className="flex flex-col gap-2">

          <label
            htmlFor="login-email"
            className="
              font-sans
              font-bold
              text-xs
              text-slate-500
              uppercase
              tracking-wider
            "
          >
            E-mail atau NIK / NISN / NIM
          </label>

          <input
            type="text"
            id="login-email"
            name="identifier"
            required
            autoComplete="username"
            value={identifier}
            disabled={loading}
            onChange={(e) => {
              setIdentifier(
                e.target.value
              )

              setErrorMsg('')
            }}
            className="
              font-sans
              text-sm
              px-4
              py-3.5
              sm:py-4
              rounded-xl
              border
              border-slate-200
              bg-slate-50/50
              focus:bg-white
              focus:border-blue-600
              focus:ring-4
              focus:ring-blue-600/10
              outline-none
              transition-all
              duration-200
              w-full
              text-slate-900
              font-medium
              placeholder:text-slate-400
              disabled:opacity-60
              disabled:cursor-not-allowed
            "
            placeholder="anda@gmail.com atau 3601234567..."
          />

        </div>

        {/* ======================================================
            PASSWORD
        ====================================================== */}

        <div className="flex flex-col gap-2">

          <label
            htmlFor="login-password"
            className="
              font-sans
              font-bold
              text-xs
              text-slate-500
              uppercase
              tracking-wider
            "
          >
            Kata Sandi
          </label>

          <div className="relative w-full">

            <input
              type={
                showPassword
                  ? 'text'
                  : 'password'
              }
              id="login-password"
              name="password"
              required
              autoComplete="current-password"
              value={password}
              disabled={loading}
              onChange={(e) => {
                setPassword(
                  e.target.value
                )

                setErrorMsg('')
              }}
              className="
                font-sans
                text-sm
                pl-4
                pr-12
                py-3.5
                sm:py-4
                rounded-xl
                border
                border-slate-200
                bg-slate-50/50
                focus:bg-white
                focus:border-blue-600
                focus:ring-4
                focus:ring-blue-600/10
                outline-none
                transition-all
                duration-200
                w-full
                text-slate-900
                font-medium
                disabled:opacity-60
                disabled:cursor-not-allowed
              "
              placeholder="••••••••"
            />

            <button
              type="button"
              disabled={loading}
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
                transition-colors
                focus:outline-none
                disabled:cursor-not-allowed
              "
              aria-label={
                showPassword
                  ? 'Sembunyikan Kata Sandi'
                  : 'Tampilkan Kata Sandi'
              }
            >
              {showPassword ? (
                <EyeOff size={20} />
              ) : (
                <Eye size={20} />
              )}
            </button>

          </div>

        </div>

        {/* ======================================================
            INGAT AKU + LUPA KATA SANDI
        ====================================================== */}

        <div
          className="
            flex
            items-center
            justify-between
            gap-4
            pt-1
          "
        >

          {/* INGAT AKU */}

          <label
            className="
              flex
              items-center
              gap-2
              cursor-pointer
              select-none
              shrink-0
            "
          >

            <input
              type="checkbox"
              checked={rememberMe}
              disabled={loading}
              onChange={(e) =>
                setRememberMe(
                  e.target.checked
                )
              }
              className="
                w-4
                h-4
                rounded
                border-slate-300
                text-[#2a4d87]
                focus:ring-[#2a4d87]/20
                transition-all
                disabled:cursor-not-allowed
              "
            />

            <span
              className="
                text-sm
                text-slate-500
                font-semibold
              "
            >
              Ingat Aku
            </span>

          </label>

          {/* LUPA KATA SANDI */}

          <Link
            to="/lupa-kata-sandi"
            className="
              text-sm
              font-semibold
              text-slate-700
              hover:text-[#2a4d87]
              hover:underline
              transition-colors
              text-right
            "
          >
            Lupa Kata Sandi?
          </Link>

        </div>

        {/* ======================================================
            BUTTON LOGIN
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
            font-sans
            font-bold
            hover:bg-[#1f3b68]
            hover:shadow-lg
            active:scale-[0.99]
            transition-all
            duration-300
            tracking-wide
            mt-4
            flex
            items-center
            justify-center
            gap-2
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
                  border-2
                  border-white/30
                  border-t-white
                  rounded-full
                  animate-spin
                "
              />

              <span>
                Memproses...
              </span>
            </>
          ) : (
            <span>
              Masuk
            </span>
          )}
        </button>

      </form>

      {/* ========================================================
          LINK REGISTER
      ======================================================== */}

      <div
        className="
          mt-8
          text-center
          text-sm
          font-semibold
          text-slate-500
        "
      >

        Belum punya akun?{' '}

        <Link
          to="/daftar"
          className="
            text-[#009bde]
            hover:underline
            font-bold
          "
        >
          Daftar
        </Link>

      </div>

    </div>
  )
}