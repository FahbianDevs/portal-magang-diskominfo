import { useEffect, useState } from 'react'
import api from '../../services/api'
import { useToast } from '../../components/Toast'
import { useSocket } from '../../hooks'
import {
  FolderKanban,
  X,
  AlertCircle,
} from 'lucide-react'

export default function AdminDivisionPage() {
  const { toast } = useToast()
  const { subscribe } = useSocket()

  const [divisions, setDivisions] = useState([])
  const [loading, setLoading] = useState(true)

  const [showFormModal, setShowFormModal] = useState(false)
  const [editingDivision, setEditingDivision] = useState(null)

  const [formData, setFormData] = useState({
    nama_bidang: '',
    deskripsi: '',
    kuota_maksimal: '10',
    is_active: true,
  })

  const [submitting, setSubmitting] = useState(false)

  const [deleteModal, setDeleteModal] = useState({
    open: false,
    bidang: null,
    loading: false,
  })

  const normalizeDivision = (bidang) => {
    const maxQuota = Number(
      bidang?.kuota_maksimal ?? 0
    )

    const remainingQuota = Number(
      bidang?.sisa_kuota ?? maxQuota
    )

    const usedQuota = Number(
      bidang?.terpakai ??
        bidang?.peserta_terpakai ??
        Math.max(
          0,
          maxQuota - remainingQuota
        )
    )

    return {
      ...bidang,
      kuota_maksimal: maxQuota,
      sisa_kuota: remainingQuota,
      terpakai: usedQuota,
      is_active: bidang?.is_active ?? true,
      is_available:
        bidang?.is_available ??
        (
          bidang?.is_active !== false &&
          remainingQuota > 0
        ),
    }
  }

  const fetchDivisions = async () => {
    setLoading(true)

    try {
      const res = await api.get(
        '/divisions',
        {
          params: {
            per_page: 100,
          },
        }
      )

      const list = res.data?.data ?? []

      setDivisions(
        Array.isArray(list)
          ? list.map(normalizeDivision)
          : []
      )
    } catch (err) {
      setDivisions([])

      toast(
        err.response?.data?.message ||
          'Gagal memuat daftar bidang magang.',
        'error'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchDivisions()
  }, [])

  useEffect(() => {
    const unsubQuota = subscribe(
      'quota:updated',
      (updatedBidang) => {
        if (!updatedBidang?.id) {
          return
        }

        setDivisions((prev) =>
          prev.map((bidang) => {
            if (bidang.id !== updatedBidang.id) {
              return bidang
            }

            return normalizeDivision({
              ...bidang,
              ...updatedBidang,
            })
          })
        )
      }
    )

    const unsubBulk = subscribe(
      'quota:bulk_updated',
      (allBidang) => {
        if (!Array.isArray(allBidang)) {
          return
        }

        setDivisions((prev) =>
          prev.map((bidang) => {
            const updated = allBidang.find(
              (item) =>
                item.id === bidang.id
            )

            if (!updated) {
              return bidang
            }

            return normalizeDivision({
              ...bidang,
              ...updated,
            })
          })
        )
      }
    )

    return () => {
      if (typeof unsubQuota === 'function') {
        unsubQuota()
      }

      if (typeof unsubBulk === 'function') {
        unsubBulk()
      }
    }
  }, [subscribe])

  const openCreateModal = () => {
    setEditingDivision(null)

    setFormData({
      nama_bidang: '',
      deskripsi: '',
      kuota_maksimal: '10',
      is_active: true,
    })

    setShowFormModal(true)
  }

  const openEditModal = (bidang) => {
    setEditingDivision(bidang)

    setFormData({
      nama_bidang: bidang.nama_bidang ?? '',
      deskripsi: bidang.deskripsi ?? '',
      kuota_maksimal: String(
        bidang.kuota_maksimal ?? 10
      ),
      is_active: bidang.is_active ?? true,
    })

    setShowFormModal(true)
  }

  const closeFormModal = () => {
    if (submitting) {
      return
    }

    setShowFormModal(false)
    setEditingDivision(null)
  }

  const handleChange = (e) => {
    const {
      name,
      value,
      type,
      checked,
    } = e.target

    setFormData((prev) => ({
      ...prev,
      [name]:
        type === 'checkbox'
          ? checked
          : value,
    }))
  }

  const handleSubmitForm = async (e) => {
    e.preventDefault()

    const namaBidang =
      formData.nama_bidang.trim()

    const deskripsi =
      formData.deskripsi.trim()

    const maxQuota =
      Number(formData.kuota_maksimal)

    if (!namaBidang) {
      toast(
        'Nama bidang magang wajib diisi.',
        'error'
      )

      return
    }

    if (
      formData.kuota_maksimal === '' ||
      !Number.isInteger(maxQuota) ||
      maxQuota < 1
    ) {
      toast(
        'Kuota maksimal minimal 1 orang.',
        'error'
      )

      return
    }

    const payload = {
      nama_bidang: namaBidang,
      deskripsi,
      kuota_maksimal: maxQuota,
      is_active: Boolean(
        formData.is_active
      ),
    }

    setSubmitting(true)

    try {
      if (editingDivision) {
        const res = await api.put(
          `/divisions/${editingDivision.id}`,
          payload
        )

        const updated =
          normalizeDivision(
            res.data?.data ?? {
              ...editingDivision,
              ...payload,
            }
          )

        setDivisions((prev) =>
          prev.map((bidang) =>
            bidang.id === editingDivision.id
              ? updated
              : bidang
          )
        )

        toast(
          'Bidang magang berhasil diperbarui.',
          'success'
        )
      } else {
        const res = await api.post(
          '/divisions',
          payload
        )

        const created =
          res.data?.data

        if (created) {
          setDivisions((prev) => [
            ...prev,
            normalizeDivision(created),
          ])
        } else {
          await fetchDivisions()
        }

        toast(
          'Bidang magang baru berhasil ditambahkan.',
          'success'
        )
      }

      setShowFormModal(false)
      setEditingDivision(null)
    } catch (err) {
      const errors =
        err.response?.data?.errors

      const message =
        errors?.nama_bidang?.[0] ||
        errors?.kuota_maksimal?.[0] ||
        err.response?.data?.message ||
        (
          editingDivision
            ? 'Gagal memperbarui bidang magang.'
            : 'Gagal menambahkan bidang magang.'
        )

      toast(
        message,
        'error'
      )
    } finally {
      setSubmitting(false)
    }
  }

  const openDeleteModal = (bidang) => {
    setDeleteModal({
      open: true,
      bidang,
      loading: false,
    })
  }

  const closeDeleteModal = () => {
    if (deleteModal.loading) {
      return
    }

    setDeleteModal({
      open: false,
      bidang: null,
      loading: false,
    })
  }

  const confirmDelete = async () => {
    const bidang = deleteModal.bidang

    if (!bidang) {
      return
    }

    setDeleteModal((prev) => ({
      ...prev,
      loading: true,
    }))

    try {
      await api.delete(
        `/divisions/${bidang.id}`
      )

      setDivisions((prev) =>
        prev.filter(
          (item) =>
            item.id !== bidang.id
        )
      )

      toast(
        'Bidang magang berhasil dihapus.',
        'success'
      )

      setDeleteModal({
        open: false,
        bidang: null,
        loading: false,
      })
    } catch (err) {
      toast(
        err.response?.data?.message ||
          'Bidang magang gagal dihapus.',
        'error'
      )

      setDeleteModal((prev) => ({
        ...prev,
        loading: false,
      }))
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-extrabold text-2xl text-slate-900 tracking-tight">
            Kelola Bidang Magang
          </h1>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs inline-flex items-center gap-2 shadow-sm transition-all hover:shadow-md shrink-0"
        >
          <span>Tambah Bidang</span>
          <span className="text-base leading-none font-normal">
            +
          </span>
        </button>
      </div>

      <div className="space-y-4">
        {loading ? (
          <div className="py-16 text-center">
            <div className="inline-flex items-center gap-3 px-6 py-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm text-slate-500 font-semibold text-sm">
              <div className="w-5 h-5 border-2 border-blue-600/30 border-t-blue-600 rounded-full animate-spin" />

              <span>
                Memuat daftar bidang magang...
              </span>
            </div>
          </div>
        ) : divisions.length === 0 ? (
          <div className="py-16 text-center bg-white rounded-2xl border border-slate-200/80 p-8">
            <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3 border border-blue-100">
              <FolderKanban size={24} />
            </div>

            <p className="text-sm font-bold text-slate-800">
              Belum Ada Bidang Magang
            </p>

            <p className="text-xs text-slate-500 mt-1 mb-5">
              Klik tombol Tambah Bidang di atas untuk menambahkan bidang magang baru.
            </p>

            <button
              type="button"
              onClick={openCreateModal}
              className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs inline-flex items-center gap-2"
            >
              <span>
                Tambah Bidang
              </span>

              <span className="text-base leading-none">
                +
              </span>
            </button>
          </div>
        ) : (
          divisions.map((bidang) => {
            const maxQuota =
              Number(
                bidang.kuota_maksimal ?? 0
              )

            const remainingQuota =
              Number(
                bidang.sisa_kuota ?? 0
              )

            const usedQuota =
              Number(
                bidang.terpakai ??
                  Math.max(
                    0,
                    maxQuota -
                      remainingQuota
                  )
              )

            return (
              <div
                key={bidang.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm hover:shadow-md hover:border-slate-300 transition-all"
              >
                <div className="flex-1 pr-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold text-base text-slate-900">
                      {bidang.nama_bidang}
                    </h3>

                    <span
                      className={`px-2 py-1 rounded-full text-[10px] font-bold ${
                        bidang.is_active
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {bidang.is_active
                        ? 'Aktif'
                        : 'Nonaktif'}
                    </span>
                  </div>

                  {bidang.deskripsi && (
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed max-w-3xl">
                      {bidang.deskripsi}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                    <span className="font-bold text-xs text-slate-800">
                      Kuota: {maxQuota} Orang
                    </span>

                    <span className="text-xs text-slate-500 font-medium">
                      Pendaftar Lolos: {usedQuota} orang
                    </span>

                    <span className="text-xs text-slate-500 font-medium">
                      Sisa Kuota: {remainingQuota} orang
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      openEditModal(bidang)
                    }
                    className="px-5 py-2 rounded-xl bg-blue-50/80 hover:bg-blue-100 text-blue-600 font-bold text-xs transition-colors"
                  >
                    Edit
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      openDeleteModal(bidang)
                    }
                    className="px-5 py-2 rounded-xl bg-rose-50/80 hover:bg-rose-100 text-rose-600 font-bold text-xs transition-colors"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>

      {showFormModal && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-xl border border-slate-200/80 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/60">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-sm">
                  <FolderKanban size={20} />
                </div>

                <div>
                  <h3 className="font-extrabold text-base text-slate-900">
                    {editingDivision
                      ? 'Edit Bidang Magang'
                      : 'Tambah Bidang Magang Baru'}
                  </h3>

                  <p className="text-xs text-slate-500 font-medium">
                    {editingDivision
                      ? 'Perbarui informasi dan kuota bidang magang'
                      : 'Tambahkan divisi baru ke dalam penempatan PKL'}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeFormModal}
                disabled={submitting}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            <form
              onSubmit={handleSubmitForm}
              className="p-6 space-y-5"
            >
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Nama Bidang Magang{' '}
                  <span className="text-rose-500">
                    *
                  </span>
                </label>

                <input
                  type="text"
                  name="nama_bidang"
                  value={formData.nama_bidang}
                  onChange={handleChange}
                  placeholder="Contoh: Bidang Informasi Dan Komunikasi Publik"
                  required
                  disabled={submitting}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 text-sm font-medium text-slate-900 transition-all disabled:opacity-60"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Deskripsi Bidang
                </label>

                <textarea
                  name="deskripsi"
                  value={formData.deskripsi}
                  onChange={handleChange}
                  rows={3}
                  disabled={submitting}
                  placeholder="Jelaskan fokus kerja dan tugas pada bidang ini..."
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 text-sm font-medium text-slate-900 transition-all leading-relaxed disabled:opacity-60"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Kuota Maksimal (Orang){' '}
                    <span className="text-rose-500">
                      *
                    </span>
                  </label>

                  <input
                    type="number"
                    name="kuota_maksimal"
                    value={formData.kuota_maksimal}
                    onChange={handleChange}
                    min="1"
                    step="1"
                    required
                    disabled={submitting}
                    placeholder="Masukkan jumlah kuota"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 text-sm font-medium text-slate-900 transition-all disabled:opacity-60"
                  />
                </div>

                <div className="flex items-center pt-6">
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      name="is_active"
                      checked={
                        formData.is_active
                      }
                      onChange={handleChange}
                      disabled={submitting}
                      className="sr-only peer"
                    />

                    <div className="w-11 h-6 bg-slate-200 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600" />

                    <span className="ml-3 text-xs font-bold text-slate-700">
                      Bidang Aktif
                    </span>
                  </label>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={closeFormModal}
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs transition-colors disabled:opacity-50"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs inline-flex items-center gap-2 shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {submitting && (
                    <div className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  )}

                  <span>
                    {editingDivision
                      ? 'Perbarui Bidang'
                      : 'Simpan Bidang'}
                  </span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {deleteModal.open && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 sm:p-8 max-w-sm w-full mx-auto text-center relative shadow-xl border border-slate-100">
            <button
              type="button"
              onClick={closeDeleteModal}
              disabled={deleteModal.loading}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 transition-colors p-1 disabled:opacity-50"
            >
              <X size={18} />
            </button>

            <div className="w-14 h-14 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto mb-4 border border-rose-100">
              <AlertCircle size={26} />
            </div>

            <h3 className="font-bold text-lg text-slate-900 mb-1.5">
              Hapus Bidang Magang?
            </h3>

            <p className="text-xs text-slate-500 font-medium mb-6 leading-relaxed">
              Apakah Anda yakin ingin menghapus bidang{' '}
              <span className="font-bold text-slate-800">
                &ldquo;
                {deleteModal.bidang?.nama_bidang}
                &rdquo;
              </span>
              ? Tindakan ini tidak dapat dibatalkan.
            </p>

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={deleteModal.loading}
                className="px-5 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs transition-colors flex-1 disabled:opacity-50"
              >
                Batal
              </button>

              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleteModal.loading}
                className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition-colors flex-1 inline-flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {deleteModal.loading && (
                  <div className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                )}

                <span>
                  Hapus Sekarang
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}