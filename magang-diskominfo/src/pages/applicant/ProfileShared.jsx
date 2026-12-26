import React from 'react'

export const DEFAULT_BIDANG_LIST = [
  {
    id: 1,
    nama_bidang: 'Bidang Aptika',
    deskripsi:
      'Berfokus pada pengembangan, pengelolaan, dan pemeliharaan aplikasi serta sistem informasi informatika.',
    kuota_maksimal: 10,
    sisa_kuota: 8,
  },
  {
    id: 2,
    nama_bidang: 'Bidang Persandian',
    deskripsi:
      'Berfokus pada perlindungan data dan keamanan siber serta pengelolaan persandian pemerintah.',
    kuota_maksimal: 10,
    sisa_kuota: 5,
  },
  {
    id: 3,
    nama_bidang: 'Bidang Keuangan (Sekertariat)',
    deskripsi:
      'Mengelola administrasi keuangan, anggaran, serta dukungan kesekretariatan dinas.',
    kuota_maksimal: 10,
    sisa_kuota: 7,
  },
  {
    id: 4,
    nama_bidang: 'Bidang Informasi Komunikasi Publik',
    deskripsi:
      'Mengelola penyebarluasan informasi kepada masyarakat melalui berbagai media komunikasi publik.',
    kuota_maksimal: 10,
    sisa_kuota: 6,
  },
  {
    id: 5,
    nama_bidang: 'Umum Ketataklaksanaan dan Kepegawaian',
    deskripsi:
      'Menangani tata kelola umum, administrasi perkantoran, dan manajemen kepegawaian Diskominfo.',
    kuota_maksimal: 10,
    sisa_kuota: 9,
  },
]

export function SectionHeader({ icon: Icon, title, subtitle }) {
  return (
    <div className="flex items-start gap-3.5 mb-6">
      {Icon && (
        <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-600 shrink-0 mt-0.5">
          <Icon size={18} />
        </div>
      )}
      <div>
        <h2 className="text-sm font-bold text-slate-900 tracking-tight">
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
            {subtitle}
          </p>
        )}
      </div>
    </div>
  )
}

export function StatCard({ title, value, icon: Icon, colorClass, borderClass, bgClass }) {
  return (
    <div
      className={`p-5 rounded-2xl border ${borderClass || 'border-slate-200/80'} ${
        bgClass || 'bg-white'
      } shadow-xs flex items-center justify-between transition-all duration-300 hover:shadow-sm`}
    >
      <div>
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          {title}
        </p>
        <p className="text-2xl font-extrabold text-slate-900 mt-1">
          {value}
        </p>
      </div>
      <div
        className={`w-12 h-12 rounded-xl flex items-center justify-center ${
          colorClass || 'bg-blue-50 text-blue-600 border border-blue-100/80'
        }`}
      >
        <Icon size={22} />
      </div>
    </div>
  )
}

export function BidangInfoCard({ selectedBidang }) {
  if (!selectedBidang) return null
  const isFull = selectedBidang.sisa_kuota <= 0
  const isLow = selectedBidang.sisa_kuota > 0 && selectedBidang.sisa_kuota <= 3

  return (
    <div className="mt-2.5 p-4 rounded-xl border border-blue-200/70 bg-blue-50/40 flex flex-col gap-2 transition-all duration-200">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-slate-800">
          {selectedBidang.nama_bidang}
        </span>
        <span
          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
            isFull
              ? 'bg-rose-100 text-rose-700 border border-rose-200'
              : isLow
              ? 'bg-amber-100 text-amber-800 border border-amber-200'
              : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
          }`}
        >
          {isFull
            ? 'Kuota Penuh'
            : `Sisa Kuota: ${selectedBidang.sisa_kuota} / ${selectedBidang.kuota_maksimal}`}
        </span>
      </div>
      {selectedBidang.deskripsi && (
        <p className="text-xs text-slate-600 leading-relaxed">
          {selectedBidang.deskripsi}
        </p>
      )}
    </div>
  )
}

export function StatusBadge({ status }) {
  if (status === 'menunggu_verifikasi' || status === 'menunggu') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-blue-200/80 text-blue-700 font-semibold text-xs bg-blue-50/80">
        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
        Screening Dokumen
      </span>
    )
  }
  if (status === 'diterima') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-emerald-200/80 text-emerald-700 font-semibold text-xs bg-emerald-50/80">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        Diterima Magang
      </span>
    )
  }
  if (status === 'selesai') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-blue-200/80 text-blue-700 font-semibold text-xs bg-blue-50/80">
        <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
        Selesai PKL
      </span>
    )
  }
  if (status === 'ditolak') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-rose-200/80 text-rose-700 font-semibold text-xs bg-rose-50/80">
        <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
        Ditolak
      </span>
    )
  }
  if (status === 'revisi') {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-amber-200/80 text-amber-800 font-semibold text-xs bg-amber-50/80">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
        Perlu Revisi Dokumen
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-slate-200 text-slate-600 font-semibold text-xs bg-slate-50">
      <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
      {status || 'Draft'}
    </span>
  )
}

// Format tanggal ke Bahasa Indonesia
export function formatTanggalIndo(dateStr) {
  if (!dateStr) return '-'
  try {
    const options = { day: 'numeric', month: 'long', year: 'numeric' }
    return new Date(dateStr).toLocaleDateString('id-ID', options)
  } catch {
    return dateStr
  }
}

// Hitung durasi dalam bulan
export function hitungDurasiBulan(mulai, selesai) {
  if (!mulai || !selesai) return '-'
  try {
    const d1 = new Date(mulai)
    const d2 = new Date(selesai)
    const diffMonths =
      (d2.getFullYear() - d1.getFullYear()) * 12 +
      (d2.getMonth() - d1.getMonth())
    return `${Math.max(1, diffMonths)} Bulan`
  } catch {
    return '-'
  }
}
