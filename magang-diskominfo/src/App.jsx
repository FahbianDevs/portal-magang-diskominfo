import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom'

import {
  AuthProvider,
  SocketProvider,
} from './hooks'

import {
  ToastProvider,
} from './components/Toast'

// ============================================================
// LAYOUTS
// ============================================================

import MainLayout from './layouts/MainLayout'
import AuthLayout from './layouts/AuthLayout'
import AdminLayout from './layouts/AdminLayout'

// ============================================================
// MAIN PAGES
// ============================================================

import LandingPage from './pages/LandingPage'

// ============================================================
// AUTH PAGES
// ============================================================

import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import VerifyOtpPage from './pages/auth/VerifyOtpPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import ResetPasswordOtpPage from './pages/auth/ResetPasswordOtpPage'
import ResetPasswordPage from './pages/auth/ResetPasswordPage'

// ============================================================
// APPLICANT PAGES
// ============================================================

import ProfilePage from './pages/applicant/ProfilePage'

// ============================================================
// ADMIN PAGES
// ============================================================

import AdminDashboard from './pages/admin/AdminDashboard'
import AdminDivisionPage from './pages/admin/AdminDivisionPage'
import AdminProgressPage from './pages/admin/AdminProgressPage'
import AdminLandingPageEditor from './pages/admin/AdminLandingPageEditor'
import AdminUsersPage from './pages/admin/AdminUsersPage'
import AdminActivityLogPage from './pages/admin/AdminActivityLogPage'
import AdminCompletionSettingsPage from './pages/admin/AdminCompletionSettingsPage'

export default function App() {
  return (
    <AuthProvider>
      <SocketProvider>
        <ToastProvider>
          <BrowserRouter>

            <Routes>

              {/* =================================================
                  MAIN PAGES
                  TOP NAVBAR + FOOTER
              ================================================= */}

              <Route element={<MainLayout />}>

                <Route
                  path="/"
                  element={<LandingPage />}
                />

              </Route>

              {/* =================================================
                  APPLICANT DASHBOARD
              ================================================= */}

              <Route
                path="/profile"
                element={
                  <ProfilePage
                    defaultTab="profile"
                  />
                }
              />

              <Route
                path="/status"
                element={
                  <ProfilePage
                    defaultTab="status"
                  />
                }
              />

              <Route
                path="/status-pengajuan"
                element={
                  <ProfilePage
                    defaultTab="status"
                  />
                }
              />

              <Route
                path="/applicant/status"
                element={
                  <ProfilePage
                    defaultTab="status"
                  />
                }
              />

              {/* =================================================
                  AUTH PAGES
                  AUTH LAYOUT
              ================================================= */}

              <Route element={<AuthLayout />}>

                {/* LOGIN */}
                <Route
                  path="/masuk"
                  element={<LoginPage />}
                />

                {/* REGISTER */}
                <Route
                  path="/daftar"
                  element={<RegisterPage />}
                />

                {/* OTP REGISTRASI */}
                <Route
                  path="/verify-otp"
                  element={<VerifyOtpPage />}
                />

                {/* =================================================
                    LUPA KATA SANDI
                ================================================= */}

                <Route
                  path="/lupa-kata-sandi"
                  element={
                    <ForgotPasswordPage />
                  }
                />

                {/* =================================================
                    VERIFIKASI OTP RESET PASSWORD
                ================================================= */}

                <Route
                  path="/verifikasi-reset-otp"
                  element={
                    <ResetPasswordOtpPage />
                  }
                />

                {/* =================================================
                    BUAT KATA SANDI BARU
                ================================================= */}

                <Route
                  path="/reset-password"
                  element={
                    <ResetPasswordPage />
                  }
                />

              </Route>

              {/* =================================================
                  ADMIN DASHBOARD
              ================================================= */}

              <Route
                path="/admin"
                element={<AdminLayout />}
              >

                {/* Dashboard */}
                <Route
                  index
                  element={
                    <AdminDashboard />
                  }
                />

                {/* Bidang */}
                <Route
                  path="bidang"
                  element={
                    <AdminDivisionPage />
                  }
                />

                {/* Progress */}
                <Route
                  path="progress"
                  element={
                    <AdminProgressPage />
                  }
                />

                {/* User */}
                <Route
                  path="users"
                  element={
                    <AdminUsersPage />
                  }
                />

                {/* Activity Log */}
                <Route
                  path="activity-logs"
                  element={
                    <AdminActivityLogPage />
                  }
                />

                <Route
                  path="completion-settings"
                  element={<AdminCompletionSettingsPage />}
                />

                {/* Landing Page Editor */}
                <Route
                  path="landing-page"
                  element={
                    <AdminLandingPageEditor />
                  }
                />

              </Route>

              {/* =================================================
                  CATCH ALL
              ================================================= */}

              <Route
                path="*"
                element={
                  <Navigate
                    to="/"
                    replace
                  />
                }
              />

            </Routes>

          </BrowserRouter>
        </ToastProvider>
      </SocketProvider>
    </AuthProvider>
  )
}