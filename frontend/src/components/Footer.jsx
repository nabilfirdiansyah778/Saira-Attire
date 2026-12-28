import { Link } from 'react-router-dom';
import { Instagram, Phone, MapPin, ExternalLink, Sparkles } from 'lucide-react';
import { BUSINESS_INFO } from '../data/products';

export default function Footer() {
  return (
    <footer className="bg-[#231B13] text-[#F5EDE1] pt-14 pb-8 px-4 border-t border-[#C59B4E]/30 relative overflow-hidden">
      <div className="absolute -top-24 right-10 w-72 h-72 bg-[#C59B4E]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-10 pb-10 border-b border-white/10 relative z-10">
        {/* Brand */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <img
              src="/logo.webp"
              alt="Saira Attire"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
              className="w-12 h-12 rounded-full object-cover border-2 border-[#DFC38A]"
            />
            <div>
              <h3 className="font-serif text-xl sm:text-2xl font-bold text-white tracking-wider">
                {BUSINESS_INFO.brandUpper}
              </h3>
              <p className="text-[10px] text-[#DFC38A] tracking-[0.2em] uppercase">
                {BUSINESS_INFO.shortTagline}
              </p>
            </div>
          </div>
          <p className="text-sm text-[#D6C9B8] leading-relaxed">
            {BUSINESS_INFO.tagline}
          </p>
        </div>

        {/* Kontak & Lokasi */}
        <div className="space-y-3 text-sm">
          <h4 className="font-serif text-lg font-bold text-[#E7D4B1] mb-2">
            Galeri & Kontak
          </h4>
          <a
            href={`https://wa.me/${BUSINESS_INFO.waNumber}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2.5 text-[#F5EDE1] hover:text-[#DFC38A] transition"
          >
            <Phone size={16} className="text-[#C59B4E] shrink-0" />
            <span>{BUSINESS_INFO.waDisplay}</span>
          </a>
          <div className="flex items-start gap-2.5 text-[#D6C9B8] pt-1">
            <MapPin size={16} className="text-[#C59B4E] shrink-0 mt-0.5" />
            <div className="space-y-1.5">
              <p>{BUSINESS_INFO.address}</p>
              <a
                href={BUSINESS_INFO.mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#DFC38A] hover:text-white underline underline-offset-4 transition"
              >
                Buka Google Maps <ExternalLink size={12} />
              </a>
            </div>
          </div>
        </div>

        {/* Sosial Media & Navigasi */}
        <div className="space-y-4 text-sm">
          <h4 className="font-serif text-lg font-bold text-[#E7D4B1]">
            Sosial Media Resmi
          </h4>
          <div className="flex flex-col gap-2.5">
            {BUSINESS_INFO.socials.map((soc) => (
              <a
                key={soc.label}
                href={soc.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2.5 text-[#F5EDE1] hover:text-[#DFC38A] transition w-max"
              >
                <Instagram size={15} className="text-[#C59B4E] shrink-0" />
                <span>{soc.label}</span>
              </a>
            ))}
          </div>

          <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#C7B8A3] pt-3 border-t border-white/10">
            <Link to="/" className="hover:text-white transition">Beranda</Link>
            <Link to="/koleksi" className="hover:text-white transition">Katalog</Link>
            <Link to="/snk" className="hover:text-white transition">Syarat & Ketentuan</Link>
            <Link to="/dashboard-admin" className="hover:text-white transition">Admin</Link>
          </div>
        </div>
      </div>

      <p className="text-center text-xs text-[#A89A87] mt-7 flex flex-wrap items-center justify-center gap-1.5">
        © {new Date().getFullYear()} {BUSINESS_INFO.brand} • Gresik.{' '}
        <Sparkles size={12} className="text-[#C59B4E]" /> Flawless & Glam Look for Your Special Moments.
      </p>
    </footer>
  );
}