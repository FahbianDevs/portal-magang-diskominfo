import { useState, useEffect } from 'react'
import {
  Globe,
  Save,
  Image as ImageIcon,
  Plus,
  Trash2,
  RefreshCw,
  Check,
  AlertCircle,
  Eye,
} from 'lucide-react'
import api from '../../services/api'
import { useToast } from '../../components/Toast'

export default function AdminLandingPageEditor() {
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')

  const [formData, setFormData] = useState({
    hero_title: '',
    hero_subtitle: '',
    hero_image: '',
    about_title: '',
    about_content: '',
    announcement_title: '',
    announcement_content: '',
    features: [],
  })

  const fetchLandingContent = async () => {
    setLoading(true)
    try {
      const res = await api.get('/landing-page')
      const data = res.data?.data || {}
      setFormData({
        hero_title: data.hero_title || '',
        hero_subtitle: data.hero_subtitle || '',
        hero_image: data.hero_image || '',
        about_title: data.about_title || '',
        about_content: data.about_content || '',
        announcement_title: data.announcement_title || '',
        announcement_content: data.announcement_content || '',
        features: Array.isArray(data.features) ? data.features : [],
      })
      if (data.hero_image) {
        setImagePreview(
          data.hero_image.startsWith('http')
            ? data.hero_image
            : `/storage/${data.hero_image}`
        )
      }
    } catch {
      toast('Gagal memuat konfigurasi beranda.', 'error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLandingContent()
  }, [])

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      toast('Ukuran gambar maksimal 5 MB', 'error')
      return
    }
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const handleAddFeature = () => {
    setFormData((prev) => ({
      ...prev,
      features: [...prev.features, { title: '', description: '' }],
    }))
  }

  const handleRemoveFeature = (idx) => {
    setFormData((prev) => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== idx),
    }))
  }

  const handleFeatureChange = (idx, key, value) => {
    setFormData((prev) => {
      const updated = [...prev.features]
      updated[idx] = { ...updated[idx], [key]: value }
      return { ...prev, features: updated }
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)

    try {
      const payload = new FormData()
      payload.append('hero_title', formData.hero_title)
      payload.append('hero_subtitle', formData.hero_subtitle)
      payload.append('about_title', formData.about_title)
      payload.append('about_content', formData.about_content)
      payload.append('announcement_title', formData.announcement_title)
      payload.append('announcement_content', formData.announcement_content)
      payload.append('features', JSON.stringify(formData.features))

      if (imageFile) {
        payload.append('hero_image_file', imageFile)
      }

      await api.post('/admin/landing-page?_method=PUT', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })

      toast('Konten beranda berhasil diperbarui!', 'success')
      fetchLandingContent()
    } catch (err) {
      toast(err.response?.data?.message || 'Gagal menyimpan konfigurasi beranda.', 'error')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="bg-white p-12 rounded-2xl border border-slate-200/80 text-center text-slate-500 font-semibold">
        Memuat konfigurasi beranda...
      </div>
    )
  }

  return (
    <div className="space-y-8 pb-12 max-w-5xl">
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 flex items-center gap-2">
            <Globe size={22} className="text-blue-600" />
            <span>Kelola Konten & Foto Beranda (Landing Page)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Sesuaikan teks hero, foto utama, informasi tambahan, serta keunggulan magang yang ditampilkan pada halaman utama.
          </p>
        </div>
        <a
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200/80 bg-white hover:bg-slate-50 text-slate-700 font-bold text-xs transition-colors shadow-2xs"
        >
          <Eye size={14} />
          <span>Lihat Beranda Depan</span>
        </a>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* 1. SECTION HERO (JUDUL & FOTO) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
          <h3 className="font-extrabold text-base text-slate-900 border-b border-slate-100 pb-4">
            1. Bagian Utama (Hero Section)
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Judul Utama (Hero Title) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.hero_title}
                  onChange={(e) =>
                    setFormData({ ...formData, hero_title: e.target.value })
                  }
                  placeholder="Contoh: Portal Magang & PKL Diskominfo"
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                  Subjudul (Hero Subtitle) <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows="4"
                  required
                  value={formData.hero_subtitle}
                  onChange={(e) =>
                    setFormData({ ...formData, hero_subtitle: e.target.value })
                  }
                  placeholder="Deskripsi singkat portal magang..."
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
              </div>
            </div>

            {/* Foto Hero */}
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                Foto Utama Beranda (Hero Image)
              </label>
              <div className="border-2 border-dashed border-slate-200 rounded-2xl p-4 text-center bg-slate-50/50 hover:bg-slate-50 transition-colors">
                {imagePreview ? (
                  <div className="space-y-3">
                    <img
                      src={imagePreview}
                      alt="Pratinjau Hero"
                      className="max-h-48 w-auto mx-auto rounded-xl shadow-xs object-cover"
                    />
                    <p className="text-xs text-slate-500 font-medium">
                      Gambar yang akan ditampilkan di halaman utama
                    </p>
                  </div>
                ) : (
                  <div className="py-8 text-slate-400">
                    <ImageIcon size={36} className="mx-auto mb-2 opacity-50" />
                    <p className="text-xs font-semibold">
                      Belum ada gambar hero terupload
                    </p>
                  </div>
                )}

                <div className="mt-4">
                  <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs cursor-pointer shadow-xs transition-colors">
                    <ImageIcon size={14} />
                    <span>{imagePreview ? 'Ganti Foto' : 'Unggah Foto'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
              <p className="text-[11px] text-slate-500">
                Format: JPG, PNG, atau WEBP. Maksimal ukuran 5 MB.
              </p>
            </div>
          </div>
        </div>

        {/* 2. TENTANG DISKOMINFO */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
          <h3 className="font-extrabold text-base text-slate-900 border-b border-slate-100 pb-4">
            2. Bagian Tentang Diskominfo & Program Magang
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Judul Tentang Kami
              </label>
              <input
                type="text"
                value={formData.about_title}
                onChange={(e) =>
                  setFormData({ ...formData, about_title: e.target.value })
                }
                placeholder="Contoh: Mengapa Magang di Diskominfo Kukar?"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Konten Deskripsi
              </label>
              <textarea
                rows="4"
                value={formData.about_content}
                onChange={(e) =>
                  setFormData({ ...formData, about_content: e.target.value })
                }
                placeholder="Deskripsi mengenai Diskominfo dan peluang magang..."
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>
        </div>

        {/* 3. INFORMASI TAMBAHAN / PENGUMUMAN */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
          <h3 className="font-extrabold text-base text-slate-900 border-b border-slate-100 pb-4">
            3. Pengumuman / Informasi Tambahan
          </h3>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Judul Informasi
              </label>
              <input
                type="text"
                value={formData.announcement_title}
                onChange={(e) =>
                  setFormData({ ...formData, announcement_title: e.target.value })
                }
                placeholder="Contoh: Informasi Periode Pendaftaran PKL 2026"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-800 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Isi Pengumuman
              </label>
              <textarea
                rows="3"
                value={formData.announcement_content}
                onChange={(e) =>
                  setFormData({ ...formData, announcement_content: e.target.value })
                }
                placeholder="Detail informasi penting atau jadwal pelaksanaan PKL..."
                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-700 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* 4. KEUNGGULAN / FITUR PROGRAM */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <h3 className="font-extrabold text-base text-slate-900">
              4. Keunggulan & Manfaat Magang (Features List)
            </h3>
            <button
              type="button"
              onClick={handleAddFeature}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold text-xs transition-colors"
            >
              <Plus size={14} />
              <span>Tambah poin</span>
            </button>
          </div>

          <div className="space-y-4">
            {formData.features.length === 0 ? (
              <p className="text-xs text-slate-400 italic text-center py-4">
                Belum ada keunggulan magang yang ditambahkan.
              </p>
            ) : (
              formData.features.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200/70"
                >
                  <div className="flex-1 space-y-2">
                    <input
                      type="text"
                      value={item.title || ''}
                      onChange={(e) =>
                        handleFeatureChange(idx, 'title', e.target.value)
                      }
                      placeholder="Judul poin (contoh: Mentoring Profesional)"
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-900 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={item.description || ''}
                      onChange={(e) =>
                        handleFeatureChange(idx, 'description', e.target.value)
                      }
                      placeholder="Deskripsi singkat manfaat ini..."
                      className="w-full px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs text-slate-600 focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveFeature(idx)}
                    className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors mt-1"
                    title="Hapus poin"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white font-extrabold text-sm shadow-md transition-all"
          >
            {saving ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Menyimpan Perubahan...</span>
              </>
            ) : (
              <>
                <Save size={18} />
                <span>Simpan Perubahan Beranda</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
