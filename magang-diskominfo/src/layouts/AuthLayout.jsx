import { Outlet, Link } from 'react-router-dom'

export default function AuthLayout() {
  return (
    <div className="bg-slate-100 text-slate-800 font-sans min-h-screen antialiased flex items-stretch">
      <div className="w-full min-h-screen flex flex-col lg:flex-row">
        {/* KOLOM KIRI: FORMULIR */}
        <main className="w-full lg:w-[48%] bg-white flex flex-col justify-center px-8 md:px-16 py-12 lg:py-16 relative">
          {/* Logo link back to home at top left */}
          <div className="absolute top-6 left-8 md:left-16">
            <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <img src="/assets/logo-kominfo.png" alt="Logo Diskominfo Kukar" className="h-8 w-auto" />
            </Link>
          </div>

          <div className="max-w-md w-full mx-auto relative mt-8">
            <Outlet />
          </div>
        </main>

        {/* KOLOM KANAN: PANEL VISUAL BRANDING */}
        <section className="hidden lg:flex w-full lg:w-[52%] bg-[#1c3c6f] relative flex-col items-center justify-between p-12 text-white overflow-hidden select-none">
          {/* Elemen Dekoratif Spiral/Wavy di Kanan Atas */}
          <div className="absolute top-0 right-0 w-[550px] h-[550px] opacity-25 pointer-events-none transform translate-x-20 -translate-y-20">
            <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" className="w-full h-full text-blue-400">
              <path fill="none" stroke="currentColor" strokeWidth="1.5" d="M100,100 C120,60 160,80 180,100 C200,120 190,160 150,180 C110,200 60,180 40,140 C20,100 40,40 100,20 C160,0 220,40 240,110" />
              <path fill="none" stroke="currentColor" strokeWidth="1" d="M100,100 C115,70 145,85 160,100 C175,115 168,145 138,160 C108,175 70,160 55,130 C40,100 55,55 100,35" />
              <path fill="none" stroke="currentColor" strokeWidth="0.5" d="M100,100 C110,80 130,90 140,100 C150,110 145,130 125,140 C105,150 80,140 70,120 C60,100 70,70 100,50" />
            </svg>
          </div>

          <div className="absolute bottom-20 -left-20 w-[300px] h-[300px] rounded-full bg-blue-500/10 blur-3xl"></div>

          {/* Teks Branding Utama */}
          <div className="w-full max-w-lg mx-auto text-left z-10 pt-10">
            <h2 className="font-sans font-extrabold text-[2.5rem] leading-[1.1] mb-4 uppercase tracking-wide text-white drop-shadow-md">
              MAGANG/PKL<br />DISKOMINFO KUKAR
            </h2>
            <p className="text-sm font-medium text-slate-200/90 leading-relaxed max-w-md">
              Raih pengalaman profesional di Dinas Komunikasi dan Informatika Kab. Kutai Kartanegara
            </p>
          </div>

          {/* Mockup Browser Preview Landing Page */}
          <div className="w-full max-w-lg mx-auto z-10 translate-y-16 shadow-2xl rounded-2xl overflow-hidden border border-white/10 bg-slate-900/60 backdrop-blur-sm transition-transform duration-500 hover:translate-y-8">
            <div className="bg-white px-4 py-3 flex items-center justify-between border-b border-slate-100">
              <div className="flex items-center gap-1.5">
                <img src="/assets/logo-kominfo.png" alt="Logo" className="h-5 w-auto" />
                <span className="text-[9px] font-extrabold text-slate-800 leading-none font-sans">Diskominfo</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[7px] text-slate-800 font-bold px-2 py-0.5 rounded-full bg-slate-100">Daftar</span>
                <span className="text-[7px] text-white font-extrabold px-2 py-0.5 rounded-full bg-slate-900">Masuk</span>
              </div>
            </div>
            <div className="relative overflow-hidden aspect-[4/3] bg-slate-950">
              <img
                src="/assets/landing-preview.png"
                alt="Beranda Preview"
                className="w-full h-full object-cover object-top opacity-95"
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
