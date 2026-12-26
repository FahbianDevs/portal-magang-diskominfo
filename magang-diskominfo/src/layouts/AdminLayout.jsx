import { useState } from "react";
import {
  Link,
  Outlet,
  useNavigate,
  Navigate,
  useLocation,
} from "react-router-dom";
import { useAuth } from "../hooks";
import { useToast } from "../components/Toast";
import {
  LayoutDashboard,
  Users,
  FolderKanban,
  LogOut,
  Menu,
  X,
  FileText,
  Globe,
  Activity,
  Award,
} from "lucide-react";
import api from "../services/api";
import NotificationDropdown from "../components/NotificationDropdown";

export default function AdminLayout() {
  const { user, isAuthenticated, loading, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-900 text-white">
        <div className="w-10 h-10 border-4 border-blue-500/20 border-t-blue-500 rounded-full animate-spin mb-4"></div>
        <p className="text-xs font-semibold text-slate-400 tracking-wide uppercase">
          Memuat Portal Admin...
        </p>
      </div>
    );
  }

  if (!isAuthenticated || user?.role !== "admin") {
    return <Navigate to="/masuk" replace />;
  }

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // ignore
    } finally {
      logout();
      toast("Berhasil keluar dari akun Admin", "success");
      navigate("/");
    }
  };

  return (
    <div className="min-h-screen flex bg-[#f8fafc] font-sans text-slate-800 selection:bg-blue-600 selection:text-white">
      {/* ── SIDEBAR BACKDROP (MOBILE) ───────────────────────────── */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Tutup menu navigasi"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 md:hidden transition-opacity"
        />
      )}

      {/* ── SIDEBAR ────────────────────────────────────────────── */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white text-slate-800 flex flex-col justify-between border-r border-slate-200/80 transition-transform duration-300 md:translate-x-0 ${
          sidebarOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full justify-between">
          <div>
            {/* Brand Logo Header */}
            <div className="flex items-center justify-between px-6 pt-7 pb-6 border-b border-slate-200/80">
              <Link to="/" className="flex items-center gap-3 group">
                <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center shadow-xs text-white">
                  <img
                    src="/assets/logo-kominfo.png"
                    alt="Logo Diskominfo Kukar"
                    className="h-6 w-auto"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <h1 className="font-extrabold text-sm tracking-tight text-slate-900 leading-none">
                      DISKOMINFO
                    </h1>
                    <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200/60">
                      ADMIN
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-medium mt-0.5">
                    Portal Pengelolaan PKL
                  </p>
                </div>
              </Link>
              <button
                onClick={() => setSidebarOpen(false)}
                className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Navigation Menu */}
            <div className="px-4 py-6 space-y-1">
              <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                Menu Utama
              </div>
              <Link
                to="/admin"
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                  location.pathname === "/admin"
                    ? "bg-blue-50/90 text-blue-700 border border-blue-200/70 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                }`}
              >
                <LayoutDashboard
                  size={18}
                  className={
                    location.pathname === "/admin"
                      ? "text-blue-600"
                      : "text-slate-400"
                  }
                />
                <span>Dashboard & PKL</span>
              </Link>

              <Link
                to="/admin/bidang"
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                  location.pathname === "/admin/bidang"
                    ? "bg-blue-50/90 text-blue-700 border border-blue-200/70 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                }`}
              >
                <FolderKanban
                  size={18}
                  className={
                    location.pathname === "/admin/bidang"
                      ? "text-blue-600"
                      : "text-slate-400"
                  }
                />
                <span>Kelola Bidang Magang</span>
              </Link>

              <Link
                to="/admin/progress"
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                  location.pathname === "/admin/progress"
                    ? "bg-blue-50/90 text-blue-700 border border-blue-200/70 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                }`}
              >
                <FileText
                  size={18}
                  className={
                    location.pathname === "/admin/progress"
                      ? "text-blue-600"
                      : "text-slate-400"
                  }
                />
                <span>Progress Magang</span>
              </Link>

              <Link
                to="/admin/users"
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                  location.pathname === "/admin/users"
                    ? "bg-blue-50/90 text-blue-700 border border-blue-200/70 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                }`}
              >
                <Users
                  size={18}
                  className={
                    location.pathname === "/admin/users"
                      ? "text-blue-600"
                      : "text-slate-400"
                  }
                />
                <span>Kelola User</span>
              </Link>

              <Link
                to="/admin/activity-logs"
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                  location.pathname === "/admin/activity-logs"
                    ? "bg-blue-50/90 text-blue-700 border border-blue-200/70 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                }`}
              >
                <Activity
                  size={18}
                  className={
                    location.pathname === "/admin/activity-logs"
                      ? "text-blue-600"
                      : "text-slate-400"
                  }
                />
                <span>Activity Log</span>
              </Link>

              <Link
                to="/admin/completion-settings"
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                  location.pathname === "/admin/completion-settings"
                    ? "bg-blue-50/90 text-blue-700 border border-blue-200/70 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                }`}
              >
                <Award
                  size={18}
                  className={
                    location.pathname === "/admin/completion-settings"
                      ? "text-blue-600"
                      : "text-slate-400"
                  }
                />
                <span>Kebijakan Penyelesaian PKL</span>
              </Link>

              <Link
                to="/admin/landing-page"
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-semibold text-sm transition-all ${
                  location.pathname === "/admin/landing-page"
                    ? "bg-blue-50/90 text-blue-700 border border-blue-200/70 shadow-2xs"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/80"
                }`}
              >
                <Globe
                  size={18}
                  className={
                    location.pathname === "/admin/landing-page"
                      ? "text-blue-600"
                      : "text-slate-400"
                  }
                />
                <span>Kelola Konten Beranda</span>
              </Link>
            </div>
          </div>

          {/* User Profile & Logout Bottom Card */}
          <div className="p-4 m-3 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-3">
            <div className="flex items-center gap-3 px-1">
              <div className="w-9 h-9 rounded-xl bg-blue-600 flex items-center justify-center font-bold text-xs text-white shrink-0 shadow-2xs">
                A
              </div>
              <div className="overflow-hidden">
                <p className="text-xs font-bold text-slate-900 truncate">
                  {user?.email || "admin@diskominfo.go.id"}
                </p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  <span className="text-[10px] font-semibold text-emerald-600">
                    Administrator Aktif
                  </span>
                </div>
              </div>
            </div>

            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-white hover:bg-rose-50 hover:text-rose-600 text-slate-700 font-semibold text-xs border border-slate-200/80 transition-all duration-200 shadow-2xs"
            >
              <LogOut size={15} />
              <span>Keluar Akun</span>
            </button>
          </div>
        </div>
      </aside>

      {/* ── MAIN CONTENT AREA ──────────────────────────────────── */}
      <div className="flex-1 md:ml-64 flex flex-col min-h-screen">
        {/* Top Sticky Header */}
        <header className="bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-6 py-4 flex items-center justify-between sticky top-0 z-30 shadow-2xs">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
            >
              <Menu size={22} />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold text-blue-600 uppercase tracking-wider">
                  Admin Workspace
                </span>
                <span className="text-slate-300">•</span>
                <span className="text-xs font-semibold text-slate-500">
                  {location.pathname === "/admin/bidang"
                    ? "Kelola Bidang Magang"
                    : "Verifikasi & Kuota PKL"}
                </span>
              </div>
              <h2 className="font-extrabold text-lg text-slate-900 tracking-tight">
                {location.pathname === "/admin/bidang"
                  ? "Manajemen Bidang & Kuota Magang"
                  : "Portal Pengelolaan Magang & PKL"}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <NotificationDropdown />
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 hover:text-blue-600 font-bold text-xs shadow-2xs transition-all duration-200"
            >
              <span>Lihat Situs Web</span>
            </Link>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
