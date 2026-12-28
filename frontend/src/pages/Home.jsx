import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ArrowRight,
  CalendarCheck,
  MapPin,
  Clock,
  Scissors,
  ShieldCheck,
  MessageCircle,
  ExternalLink,
  Gem,
  CheckCircle2,
  Star,
} from 'lucide-react';
import { kebayaList, BUSINESS_INFO } from '../data/products';

function GoldStarburst({ className = 'w-6 h-6' }) {
  return (
    <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <path
        d="M32 2C33.8 20.4 43.6 30.2 62 32C43.6 33.8 33.8 43.6 32 62C30.2 43.6 20.4 33.8 2 32C20.4 30.2 30.2 20.4 32 2Z"
        fill="currentColor"
      />
    </svg>
  );
}

function ArchOrnament({ className = '' }) {
  return (
    <svg
      viewBox="0 0 360 460"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M16 444V180C16 89.4253 89.4253 16 180 16C270.575 16 344 89.4253 344 180V444H16Z"
        stroke="url(#goldArch)"
        strokeWidth="1.5"
        strokeDasharray="6 6"
      />
      <path
        d="M32 430V184C32 102.262 98.2619 36 180 36C261.738 36 328 102.262 328 184V430H32Z"
        stroke="url(#goldArch)"
        strokeWidth="1"
        opacity="0.6"
      />
      <defs>
        <linearGradient id="goldArch" x1="16" y1="16" x2="344" y2="444" gradientUnits="userSpaceOnUse">
          <stop stopColor="#DFC38A" />
          <stop offset="0.5" stopColor="#C59B4E" />
          <stop offset="1" stopColor="#8E6825" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export default function Home() {
  const featuredKebaya = kebayaList.slice(0, 4);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  // Efek 3D Tilt halus khusus desktop (pointer mouse)
  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width - 0.5;
    const yPct = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      x: Number((-yPct * 12).toFixed(2)),
      y: Number((xPct * 12).toFixed(2)),
    });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  const highlights = [
    {
      icon: CalendarCheck,
      badge: 'Fleksibel',
      title: 'Periode Sewa 3 Hari',
      desc: 'Hari 1 Pengambilan, Hari 2 Pemakaian, Hari 3 Pengembalian. Butuh tambahan hari? Extra Day Rp 50.000/hari via WhatsApp.',
    },
    {
      icon: Scissors,
      badge: 'Fit Sempurna',
      title: 'Bisa Resize (Downsize)',
      desc: 'Tersedia layanan downsize sesuai ukuran tubuh saat fitting agar potongan kebaya jatuh rapi di hari spesialmu.',
    },
    {
      icon: ShieldCheck,
      badge: 'Siap Pakai',
      title: '1 Set Lengkap & Terawat',
      desc: 'Sudah termasuk Kebaya, Rok Songket, Hijab Paris Premium, serta Selendang pada koleksi tertentu. Tanpa perlu dicuci sendiri.',
    },
    {
      icon: Sparkles,
      badge: '@sairaa.mua',
      title: 'Layanan Makeup Profesional',
      desc: 'Lengkapi penampilanmu dengan layanan makeup bergaya flawless dan glam look untuk wisuda, lamaran, hingga wedding.',
    },
  ];

  const marqueeItems = [
    'Wisuda & Lamaran',
    'Bridesmaid & Wedding',
    'Extra Day Rp 50.000 / Hari',
    'Sewa Dalam & Luar Kota',
    '1 Set Lengkap Kebaya + Rok Songket + Hijab',
    'Makeup Flawless & Glam Look (@sairaa.mua)',
  ];

  return (
    <div className="w-full overflow-hidden bg-[#FAF6F0]">
      {/* 1. HERO SECTION DENGAN ANIMASI GRADIEN, ORNAMEN GRAFIS & 3D SHOWCASE */}
      <section className="relative pt-8 pb-16 lg:pt-14 lg:pb-24 px-4 overflow-hidden bg-gradient-to-br from-[#F7EFE1] via-[#FAF6F0] to-[#EFE1C6] animate-gradient-gold">
        {/* Pola titik emas tipis */}
        <div className="absolute inset-0 bg-gold-dots opacity-60 pointer-events-none" />

        {/* Ambient Glow Ringan */}
        <div className="absolute -top-28 -right-16 w-[26rem] h-[26rem] bg-gradient-to-br from-[#DFC38A]/45 to-[#C59B4E]/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 -left-24 w-80 h-80 bg-gradient-to-tr from-[#E6D2AC]/40 to-transparent rounded-full blur-3xl pointer-events-none" />

        {/* Ornamen Bintang Emas Mengambang */}
        <GoldStarburst className="hidden sm:block absolute top-14 left-8 w-7 h-7 text-[#C59B4E]/45 animate-float-slow pointer-events-none" />
        <GoldStarburst className="hidden lg:block absolute bottom-16 left-[44%] w-5 h-5 text-[#A47D36]/40 animate-float-reverse pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Kiri: Copywriting */}
          <div className="lg:col-span-6 text-center lg:text-left space-y-5 sm:space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-[#DFC38A]/80 text-[#8E6825] text-[11px] sm:text-xs font-bold tracking-[0.18em] uppercase shadow-sm">
              <Sparkles size={13} className="text-[#C59B4E]" /> Kebaya Rental & MUA • Gresik
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-[3.5rem] font-serif text-[#2F2419] leading-[1.14] tracking-tight">
              Keanggunan{' '}
              <span className="italic font-light bg-gradient-to-r from-[#8E6825] via-[#C59B4E] to-[#9A722B] bg-clip-text text-transparent animate-gradient-gold">
                Timeless
              </span>{' '}
              untuk Setiap Momen Istimewa.
            </h1>

            <p className="text-[#5F4F3E] text-sm sm:text-base lg:text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed">
              {BUSINESS_INFO.tagline}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-1">
              <Link
                to="/koleksi"
                className="btn-shimmer w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-[#C59B4E] via-[#B4883B] to-[#9A7029] hover:from-[#231B13] hover:to-[#231B13] text-white font-semibold px-7 py-3.5 sm:py-4 rounded-full shadow-lg shadow-[#C59B4E]/30 transition-all"
              >
                Lihat Katalog Kebaya <ArrowRight size={18} />
              </Link>
              <Link
                to="/snk"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/90 hover:bg-[#F5EFE6] text-[#2F2419] border border-[#DECBA8] font-semibold px-7 py-3.5 sm:py-4 rounded-full shadow-sm transition"
              >
                Syarat & Ketentuan
              </Link>
            </div>

            {/* Statistik Glassmorphism */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3 pt-2 max-w-lg mx-auto lg:mx-0">
              <div className="bg-white/80 backdrop-blur-md border border-[#E5D5B7] rounded-2xl p-3 text-center shadow-sm hover:-translate-y-0.5 transition">
                <p className="font-serif font-bold text-base sm:text-xl text-[#9E752E]">390K+</p>
                <p className="text-[10px] sm:text-[11px] text-[#6B5B4B] font-medium">1 Set Lengkap</p>
              </div>
              <div className="bg-white/80 backdrop-blur-md border border-[#E5D5B7] rounded-2xl p-3 text-center shadow-sm hover:-translate-y-0.5 transition">
                <p className="font-serif font-bold text-base sm:text-xl text-[#9E752E]">3 Hari</p>
                <p className="text-[10px] sm:text-[11px] text-[#6B5B4B] font-medium">Sewa + Extra Day</p>
              </div>
              <div className="bg-white/80 backdrop-blur-md border border-[#E5D5B7] rounded-2xl p-3 text-center shadow-sm hover:-translate-y-0.5 transition">
                <p className="font-serif font-bold text-base sm:text-xl text-[#9E752E]">Gresik</p>
                <p className="text-[10px] sm:text-[11px] text-[#6B5B4B] font-medium">Bisa Luar Kota</p>
              </div>
            </div>
          </div>

          {/* Kanan: Interactive 3D Layered Showcase */}
          <div className="lg:col-span-6 perspective-1000">
            <div
              onMouseMove={handleMouseMove}
              onMouseLeave={resetTilt}
              style={{
                transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
              }}
              className="preserve-3d relative max-w-md lg:max-w-lg mx-auto transition-transform duration-200 ease-out py-4"
            >
              {/* Lingkaran Emas Berputar Halus di Belakang */}
              <div className="absolute -top-6 right-4 w-44 h-44 sm:w-56 sm:h-56 rounded-full border border-dashed border-[#C59B4E]/45 animate-spin-slow pointer-events-none" />

              {/* Ornamen Arch SVG di Belakang */}
              <ArchOrnament className="absolute -inset-3 w-[calc(100%+24px)] h-[calc(100%+24px)] pointer-events-none opacity-80" />

              <div className="relative grid grid-cols-12 gap-3.5 items-end">
                {/* Foto Utama (Bingkai Arch + Layer 3D) */}
                <div
                  className="col-span-7 relative"
                  style={{ transform: 'translateZ(30px)' }}
                >
                  <div className="aspect-[3/4] rounded-t-full rounded-b-[1.8rem] overflow-hidden border-[5px] border-white shadow-2xl shadow-[#8E6825]/20 bg-[#EFE6D7]">
                    <img
                      src={kebayaList[0]?.image}
                      alt={kebayaList[0]?.name}
                      className="w-full h-full object-cover object-top hover:scale-105 transition duration-700"
                    />
                  </div>
                  {/* Badge 3D Mengambang di Bawah Foto Utama */}
                  <div className="animate-float-slow absolute -bottom-3 -left-2 sm:-left-4 bg-white/95 backdrop-blur-md border border-[#E5D5B7] px-3.5 py-2 rounded-2xl shadow-lg flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#DFC38A] to-[#A47D36] text-white flex items-center justify-center shrink-0">
                      <Star size={13} className="fill-white" />
                    </span>
                    <div className="text-left">
                      <p className="text-[10px] uppercase tracking-wider font-bold text-[#A47D36]">
                        Best Seller
                      </p>
                      <p className="text-xs font-serif font-bold text-[#2F2419]">
                        {kebayaList[0]?.code} • {kebayaList[0]?.priceStart}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Kolom Kanan Collage */}
                <div
                  className="col-span-5 space-y-3.5"
                  style={{ transform: 'translateZ(48px)' }}
                >
                  {/* Glass Dark-Gold Card */}
                  <div className="animate-float-reverse bg-gradient-to-br from-[#231B13] via-[#34281C] to-[#4A3825] text-[#FAF6F0] p-3.5 sm:p-4 rounded-2xl shadow-xl border border-[#C59B4E]/45">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-[#DFC38A] font-bold">
                        By Appointment
                      </p>
                      <GoldStarburst className="w-3.5 h-3.5 text-[#DFC38A]" />
                    </div>
                    <p className="font-serif text-sm sm:text-base font-bold leading-snug">
                      Visit & Fitting Galeri
                    </p>
                    <p className="text-[10px] sm:text-[11px] text-[#C7B8A3] mt-0.5">
                      Graha Bunder Asri, Gresik
                    </p>
                  </div>

                  {/* Foto Kedua */}
                  <div className="aspect-[3/4] rounded-[1.5rem] overflow-hidden border-4 border-white shadow-xl shadow-[#8E6825]/15 bg-[#EFE6D7]">
                    <img
                      src={kebayaList[1]?.image}
                      alt={kebayaList[1]?.name}
                      className="w-full h-full object-cover object-top hover:scale-105 transition duration-700"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. INFINITE MARQUEE RIBBON (HALUS & RINGAN) */}
      <div className="bg-[#231B13] text-[#F5EDE1] py-3.5 border-y border-[#C59B4E]/35 overflow-hidden">
        <div className="animate-marquee flex items-center gap-8 text-[10px] sm:text-xs font-bold uppercase tracking-[0.2em]">
          {[...marqueeItems, ...marqueeItems].map((text, idx) => (
            <span key={idx} className="inline-flex items-center gap-3 whitespace-nowrap">
              <GoldStarburst className="w-3.5 h-3.5 text-[#DFC38A] shrink-0" />
              <span>{text}</span>
            </span>
          ))}
        </div>
      </div>

      {/* 3. KOLEKSI PILIHAN */}
      <section className="py-12 sm:py-16 px-4 max-w-7xl mx-auto relative">
        <div className="flex flex-col md:flex-row justify-between items-center md:items-end mb-8 gap-3 text-center md:text-left">
          <div>
            <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.22em] text-[#A47D36] mb-1">
              <Sparkles size={13} /> Signature Collection
            </p>
            <h2 className="text-2xl sm:text-4xl font-serif text-[#2F2419]">
              Koleksi Kebaya Saira Attire
            </h2>
          </div>
          <Link
            to="/koleksi"
            className="inline-flex items-center gap-2 text-sm font-bold text-[#A47D36] hover:text-[#2F2419] border-b-2 border-[#C59B4E] pb-1 transition"
          >
            Lihat Semua (10 Koleksi) <ArrowRight size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-6">
          {featuredKebaya.map((prod) => (
            <Link
              key={prod.code}
              to={`/produk/${prod.code}`}
              className="group relative bg-white rounded-2xl sm:rounded-3xl p-2 sm:p-3 border border-[#E8DCC8] shadow-sm hover:shadow-2xl hover:shadow-[#C59B4E]/20 hover:-translate-y-1.5 transition-all duration-300 flex flex-col"
            >
              <div className="relative aspect-[3/4] rounded-xl sm:rounded-2xl overflow-hidden bg-[#F5EFE6] mb-3">
                <img
                  src={prod.image}
                  alt={prod.name}
                  loading="lazy"
                  className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-700"
                />
                {/* Gradient halus di bawah foto */}
                <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#231B13]/55 to-transparent opacity-80 group-hover:opacity-100 transition" />
                <span className="absolute top-2 left-2 bg-[#231B13]/85 backdrop-blur-sm text-[#DFC38A] px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider border border-[#C59B4E]/30">
                  {prod.code}
                </span>
                {prod.hasSelendang && (
                  <span className="absolute bottom-2 left-2 bg-white/90 backdrop-blur-sm text-[#8E6825] px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold">
                    + Selendang
                  </span>
                )}
              </div>

              <div className="px-1 flex-grow flex flex-col justify-between">
                <div>
                  <h3 className="font-serif font-bold text-[#2F2419] text-sm sm:text-base leading-snug mb-1 group-hover:text-[#A47D36] transition">
                    {prod.name}
                  </h3>
                  <p className="text-xs sm:text-sm font-bold text-[#A47D36]">
                    {prod.priceStart}{' '}
                    <span className="text-[10px] font-normal text-[#6B5B4B]">/ 3 Hari</span>
                  </p>
                </div>
                <span className="mt-3 block text-center text-[11px] sm:text-xs font-bold py-2 rounded-xl bg-[#F5EFE6] text-[#8E6825] group-hover:bg-gradient-to-r group-hover:from-[#C59B4E] group-hover:to-[#A47D36] group-hover:text-white transition">
                  Cek Jadwal & Order
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. KEUNGGULAN & LAYANAN DENGAN BINGKAI GRADIEN */}
      <section className="py-12 px-4">
        <div className="max-w-7xl mx-auto relative overflow-hidden bg-gradient-to-br from-[#F4EAD8] via-[#FAF6F0] to-[#ECDEC4] animate-gradient-gold rounded-[2rem] sm:rounded-[2.5rem] p-5 sm:p-10 border border-[#DFC9A1] shadow-lg shadow-[#C59B4E]/10">
          {/* Ornamen Grafis Latar */}
          <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full border border-[#C59B4E]/25 pointer-events-none" />
          <div className="absolute -right-8 -top-8 w-44 h-44 rounded-full border border-dashed border-[#C59B4E]/35 animate-spin-slow pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 text-[#A47D36] text-[11px] font-bold uppercase tracking-widest mb-2.5 shadow-sm border border-[#E8DCC8]">
                <Gem size={12} /> Kenapa Saira Attire
              </span>
              <h2 className="text-2xl sm:text-4xl font-serif text-[#2F2419]">
                Layanan Sewa Nyaman & Profesional
              </h2>
            </div>
            <Link
              to="/snk"
              className="inline-flex items-center justify-center gap-2 bg-[#231B13] hover:bg-[#A47D36] text-white text-xs sm:text-sm font-bold px-6 py-3 rounded-full transition shadow-md shrink-0"
            >
              Baca Syarat & Ketentuan <ArrowRight size={16} />
            </Link>
          </div>

          <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {highlights.map((item, idx) => (
              <div
                key={idx}
                className="group bg-white/90 backdrop-blur-sm p-5 rounded-2xl border border-[#E8DCC8] shadow-sm hover:shadow-xl hover:shadow-[#C59B4E]/15 hover:-translate-y-1 transition-all duration-300"
              >
                <div className="flex items-center justify-between mb-3.5">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F5EFE6] to-[#EADBC0] text-[#9A7029] flex items-center justify-center group-hover:scale-110 transition">
                    <item.icon size={19} />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#FAF6F0] text-[#A47D36] border border-[#E8DCC8]">
                    {item.badge}
                  </span>
                </div>
                <h3 className="font-serif font-bold text-base sm:text-lg text-[#2F2419] mb-1.5">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#6B5B4B] leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. CTA GALERI DENGAN ANIMASI GRADIEN DARK-GOLD */}
      <section className="py-12 px-4">
        <div className="max-w-5xl mx-auto relative overflow-hidden bg-gradient-to-br from-[#1F1710] via-[#3A2B1C] to-[#594127] animate-gradient-gold text-[#FAF6F0] rounded-[2rem] sm:rounded-[2.5rem] p-7 sm:p-12 text-center shadow-2xl border border-[#C59B4E]/40">
          {/* Glow Halus */}
          <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-80 h-40 bg-[#DFC38A]/20 rounded-full blur-3xl pointer-events-none" />
          <GoldStarburst className="absolute top-6 left-6 w-6 h-6 text-[#DFC38A]/40 animate-float-slow pointer-events-none" />
          <GoldStarburst className="absolute bottom-6 right-6 w-6 h-6 text-[#DFC38A]/40 animate-float-reverse pointer-events-none" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-[#DFC38A] text-[11px] font-bold uppercase tracking-widest mb-4 border border-[#DFC38A]/25">
              <MapPin size={13} /> Galeri Gresik • By Appointment
            </div>

            <h2 className="text-2xl sm:text-4xl font-serif mb-3">
              Jadwalkan Fitting atau Booking Sekarang
            </h2>

            <p className="text-[#DDD0BE] text-xs sm:text-base max-w-2xl mx-auto leading-relaxed mb-7">
              {BUSINESS_INFO.address}. Melayani visit fitting (by appointment) maupun pengiriman sewa luar kota.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <a
                href={`https://wa.me/${BUSINESS_INFO.waNumber}?text=Halo%20Admin%20Saira%20Attire,%20saya%20ingin%20tanya%20ketersediaan%20kebaya%20atau%20jadwal%20fitting`}
                target="_blank"
                rel="noreferrer"
                className="btn-shimmer w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#DFC38A] via-[#C59B4E] to-[#A47D36] hover:from-white hover:to-white hover:text-[#231B13] text-[#1F1710] font-bold text-sm px-7 py-3.5 rounded-full transition shadow-lg"
              >
                <MessageCircle size={18} /> Chat WhatsApp Admin
              </a>
              <a
                href={BUSINESS_INFO.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm text-[#F5EDE1] border border-[#DFC38A]/40 font-bold text-sm px-7 py-3.5 rounded-full transition"
              >
                <ExternalLink size={16} /> Lihat Lokasi di Maps
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}