import { useEffect, useState } from "react";
import { Plus, Search, Trash2, UserCheck, Shield } from "lucide-react";
import api from "../../services/api";
import { useToast } from "../../components/Toast";
import ConfirmDialog from "../../components/ConfirmDialog";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "../../components/DataState";

export default function AdminUsersPage() {
  const { toast } = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [meta, setMeta] = useState({ current_page: 1, last_page: 1, total: 0 });
  const [showCreate, setShowCreate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
    user: null,
    loading: false,
  });
  const [form, setForm] = useState({ email: "", password: "", role: "user" });

  const fetchUsers = async (page = 1) => {
    setLoading(true);
    setError("");
    try {
      const res = await api.get("/users", {
        params: { page, per_page: 15, search: search.trim(), role },
      });
      setUsers(res.data?.data || []);
      setMeta(res.data?.meta || { current_page: 1, last_page: 1, total: 0 });
    } catch (err) {
      setError(err.response?.data?.message || "Gagal memuat daftar user.");
      toast(
        err.response?.data?.message || "Gagal memuat daftar user.",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [role]);

  const handleCreate = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      await api.post("/users", form);
      toast("User berhasil dibuat.", "success");
      setShowCreate(false);
      setForm({ email: "", password: "", role: "user" });
      fetchUsers(meta.current_page);
    } catch (err) {
      toast(err.response?.data?.message || "Gagal membuat user.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const deleteUser = async (user) => {
    if (!user) return;
    setDeleteDialog((prev) => ({ ...prev, loading: true }));
    try {
      await api.delete(`/users/${user.id}`);
      toast("User berhasil dihapus.", "success");
      setDeleteDialog({ open: false, user: null, loading: false });
      fetchUsers(meta.current_page);
    } catch (err) {
      toast(err.response?.data?.message || "Gagal menghapus user.", "error");
      setDeleteDialog((prev) => ({ ...prev, loading: false }));
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900">
            Manajemen User
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Kelola akun pemohon dan administrator.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate(true)}
          className="px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold inline-flex items-center gap-2"
        >
          <Plus size={15} /> Tambah User
        </button>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search size={15} className="absolute left-3 top-3 text-slate-400" />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            onKeyDown={(event) => event.key === "Enter" && fetchUsers()}
            placeholder="Cari email atau nama..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs"
          />
        </div>
        <select
          value={role}
          onChange={(event) => setRole(event.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold"
        >
          <option value="">Semua Peran</option>
          <option value="user">Pemohon</option>
          <option value="admin">Admin</option>
        </select>
        <button
          type="button"
          onClick={() => fetchUsers()}
          className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold"
        >
          Cari
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden">
        {loading ? (
          <LoadingState label="Memuat data user..." />
        ) : error ? (
          <ErrorState
            title="Gagal memuat daftar user"
            description={error}
            onRetry={() => fetchUsers(meta.current_page)}
          />
        ) : users.length === 0 ? (
          <EmptyState
            title="Belum ada user ditemukan"
            description="Coba ubah kata kunci pencarian atau filter peran."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-6 py-4 text-left">User</th>
                  <th className="px-6 py-4 text-left">Peran</th>
                  <th className="px-6 py-4 text-left">Status</th>
                  <th className="px-6 py-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((item) => (
                  <tr key={item.id}>
                    <td className="px-6 py-4">
                      <p className="font-bold text-slate-900">
                        {item.profile?.nama_lengkap || item.email}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {item.email}
                      </p>
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${item.role === "admin" ? "bg-violet-50 text-violet-700" : "bg-blue-50 text-blue-700"}`}
                      >
                        {item.role === "admin" ? (
                          <Shield size={12} />
                        ) : (
                          <UserCheck size={12} />
                        )}
                        {item.role === "admin" ? "Administrator" : "Pemohon"}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs">
                      {item.email_verified_at
                        ? "Terverifikasi"
                        : "Belum terverifikasi"}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteDialog({
                            open: true,
                            user: item,
                            loading: false,
                          })
                        }
                        className="p-2 rounded-lg text-rose-600 hover:bg-rose-50"
                        title="Hapus user"
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={deleteDialog.open}
        title="Hapus akun user"
        message={`Apakah Anda yakin ingin menghapus akun ${deleteDialog.user?.email || "ini"}? Tindakan ini tidak dapat dibatalkan.`}
        confirmLabel="Hapus User"
        loading={deleteDialog.loading}
        onConfirm={() => deleteUser(deleteDialog.user)}
        onCancel={() => {
          if (!deleteDialog.loading)
            setDeleteDialog({ open: false, user: null, loading: false });
        }}
      />

      {showCreate && (
        <div className="fixed inset-0 z-[100] bg-slate-950/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-md bg-white rounded-2xl p-6 space-y-4"
          >
            <h3 className="font-extrabold text-slate-900">Tambah User</h3>
            <input
              required
              type="email"
              value={form.email}
              onChange={(event) =>
                setForm({ ...form, email: event.target.value })
              }
              placeholder="Email"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              required
              minLength={8}
              type="password"
              value={form.password}
              onChange={(event) =>
                setForm({ ...form, password: event.target.value })
              }
              placeholder="Password minimal 8 karakter"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <select
              value={form.role}
              onChange={(event) =>
                setForm({ ...form, role: event.target.value })
              }
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            >
              <option value="user">Pemohon</option>
              <option value="admin">Administrator</option>
            </select>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="px-4 py-2 rounded-xl bg-slate-100 text-xs font-bold"
              >
                Batal
              </button>
              <button
                disabled={submitting}
                type="submit"
                className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold"
              >
                {submitting ? "Menyimpan..." : "Simpan"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
