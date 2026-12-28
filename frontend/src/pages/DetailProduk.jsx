import { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { format, addDays } from 'date-fns';
import {
  CalendarCheck,
  ArrowLeft,
  Tag,
  AlertCircle,
  CheckCircle2,
  Package,
  Clock,
  MessageCircle,
  Info,
} from 'lucide-react';
import {
  kebayaData,
  BUSINESS_INFO,
  WEB_APP_URL,
  isApiConfigured,
} from '../data/products';

const parseLocalDate = (dateStr) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(y, m - 1, d);
};

export default function DetailProduk() {
  const { code } = useParams();
  const product = kebayaData[code];

  const [apiData, setApiData] = useState({ kebaya: {} });
  const [selectedDate, setSelectedDate] = useState(null);
  const [notif, setNotif] = useState({ type: '', message: '' });

  useEffect(() => {
    if (!isApiConfigured()) return;

    fetch(WEB_APP_URL)
      .then((res) => {
        if (!res.ok) throw new Error('API error');
        return res.json();
      })
      .then((data) => setApiData(data || { kebaya: {} }))
      .catch(() => {});
  }, [code]);

  const bookedKebayaDates = useMemo(
    () => apiData?.kebaya?.[code]?.blockedDates || [],
    [apiData, code]
  );

  const excludeDateObjects = useMemo(
    () => bookedKebayaDates.map(parseLocalDate),
    [bookedKebayaDates]
  );

  if (!product) {
    return (
      <div className="p-16 text-center">
        <p className="text-xl font-serif text-[#2F2419] mb-4">
          Produk tidak ditemukan.
        </p>
        <Link to="/koleksi" className="text-sm font-bold text-[#A47D36] underline">
          Kembali ke Katalog
        </Link>
      </div>
    );
  }

  const handleDateSelect = (date) => {
    const selected3Days = [0, 1, 2].map((i) =>
      format(addDays(date, i), 'yyyy-MM-dd')
    );

    if (selected3Days.some((d) => bookedKebayaDates.includes(d))) {
      setNotif({
        type: 'error',
        message: `Rentang sewa 3 hari dari tanggal tersebut bentrok dengan jadwal booking lain pada ${code}. Silakan pilih tanggal lain.`,
      });
      setSelectedDate(null);
    } else {
      setNotif({ type: 'success', message: '' });
      setSelectedDate(date);
    }
  };

  const handlePesanWA = () => {
    if (!selectedDate) {
      return setNotif({
        type: 'error',
        message: 'Pilih tanggal pengambilan (Hari 1) terlebih dahulu ya!',
      });
    }

    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
    ];
    const fmtId = (d) => `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;

    const ambil = fmtId(selectedDate);
    const pakai = fmtId(addDays(selectedDate, 1));
    const kembali = fmtId(addDays(selectedDate, 2));

    const textWa =
      `Halo Admin Saira Attire! Saya ingin booking kebaya:%0A` +
      `• Kode: ${product.code}%0A` +
      `• Produk: ${product.name}%0A` +
      `• Harga Sewa (3 Hari): ${product.priceStart}%0A` +
      `• Kelengkapan: ${product.includeText}%0A` +
      `• Jadwal Standar 3 Hari:%0A` +
      `  - Pengambilan: ${ambil}%0A` +
      `  - Pemakaian: ${pakai}%0A` +
      `  - Pengembalian: ${kembali}%0A%0A` +
      `Apakah kebaya tersebut masih available? (Jika butuh Extra Day Rp 50.000/hari, akan saya infokan di sini ya Admin)`;

    window.open(`https://wa.me/${BUSINESS_INFO.waNumber}?text=${textWa}`, '_blank');
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0] py-6 sm:py-8 px-3 sm:px-4">
      <div className="max-w-6xl mx-auto">
        <Link
          to="/koleksi"
          className="inline-flex items-center gap-2 text-[#6B5B4B] hover:text-[#A47D36] font-bold mb-5 uppercase text-xs tracking-widest transition"
        >
          <ArrowLeft size={16} /> Kembali ke Katalog
        </Link>

        <div className="bg-white rounded-3xl sm:rounded-[2rem] shadow-xl shadow-[#C59B4E]/10 border border-[#E8DCC8] overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* FOTO PRODUK */}
          <div className="lg:col-span-5 bg-[#F5EFE6]">
            <div className="relative aspect-[3/4] lg:h-full w-full overflow-hidden">
              <img
                src={product.image}
                alt={`${product.code} - ${product.name}`}
                className="w-full h-full object-cover object-top"
              />
              <span className="absolute top-3.5 left-3.5 bg-[#231B13]/85 text-[#DFC38A] px-3 py-1 rounded-full text-xs font-bold tracking-wider">
                {product.code}
              </span>
            </div>
          </div>

          {/* DETAIL & KALENDER */}
          <div className="lg:col-span-7 p-5 sm:p-8 lg:p-10 space-y-6">
            <div>
              <div className="flex flex-wrap gap-2 mb-2.5">
                <span className="inline-flex items-center gap-1 px-3 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full bg-[#F5EFE6] text-[#8E6825] border border-[#E5D5B7]">
                  <Tag size={11} /> {product.code}
                </span>
                <span className="px-3 py-1 text-[11px] font-bold uppercase tracking-wider rounded-full bg-[#FAF6F0] text-[#2F2419] border border-[#E8DCC8]">
                  1 Set Lengkap
                </span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-serif text-[#2F2419] mb-1.5">
                {product.name}
              </h1>
              <p className="text-xl sm:text-2xl font-bold text-[#A47D36]">
                {product.priceStart}{' '}
                <span className="text-xs sm:text-sm font-normal text-[#6B5B4B]">
                  / 3 Hari Sewa
                </span>
              </p>
            </div>

            {/* KELENGKAPAN 1 SET */}
            <div className="bg-[#FAF6F0] p-4 rounded-2xl border border-[#E8DCC8] space-y-3">
              <div className="flex items-center gap-2 text-[11px] uppercase font-bold text-[#A47D36] tracking-wider">
                <Package size={15} /> Include (1 Set)
              </div>
              <div className="grid grid-cols-2 gap-2">
                {product.includeItems.map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-[#EFE6D7] text-xs sm:text-sm font-semibold text-[#2F2419]"
                  >
                    <CheckCircle2 size={14} className="text-[#C59B4E] shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
              <div className="pt-2 border-t border-[#E8DCC8] flex items-start gap-2 text-xs text-[#6B5B4B]">
                <Clock size={14} className="text-[#B5893D] shrink-0 mt-0.5" />
                <span>
                  <strong>Extra Day:</strong> {BUSINESS_INFO.extraDayDisplay}. Harap infokan ke Admin via WhatsApp jika membutuhkan tambahan hari sewa.
                </span>
              </div>
            </div>

            {/* KALENDER KETERSEDIAAN (3 HARI STANDAR) */}
            <div>
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#2F2419] mb-1">
                Pilih Tanggal Pengambilan / H-1 (Durasi Standar 3 Hari)
              </h3>
              <p className="text-xs text-[#6B5B4B] mb-3">
                Tanggal <span className="text-rose-600 line-through font-bold">merah tercoret</span> sudah terbooking.
              </p>

              <div className="bg-[#FAF6F0] border border-[#E8DCC8] rounded-2xl p-3 sm:p-4 flex justify-center overflow-x-auto">
                <DatePicker
                  selected={selectedDate}
                  onChange={handleDateSelect}
                  inline
                  minDate={new Date()}
                  excludeDates={excludeDateObjects}
                  dayClassName={(date) =>
                    bookedKebayaDates.includes(format(date, 'yyyy-MM-dd'))
                      ? 'text-rose-600 line-through bg-rose-50 font-bold rounded-full'
                      : 'rounded-full'
                  }
                />
              </div>

              {notif.type === 'error' && (
                <div className="mt-3 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-xs font-semibold text-rose-700">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" /> {notif.message}
                </div>
              )}

              {selectedDate && (
                <div className="mt-3 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-2">
                  <div className="flex items-center gap-2 text-emerald-900 font-bold text-xs sm:text-sm">
                    <CalendarCheck size={18} className="text-emerald-700 shrink-0" />
                    Jadwal 3 Hari Tersedia!
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-center pt-1">
                    <div className="bg-white/90 rounded-xl p-2 border border-emerald-100">
                      <p className="text-[10px] uppercase font-bold text-emerald-700">Pengambilan</p>
                      <p className="text-xs font-bold text-[#2F2419] mt-0.5">
                        {format(selectedDate, 'dd MMM yyyy')}
                      </p>
                    </div>
                    <div className="bg-white/90 rounded-xl p-2 border border-emerald-100">
                      <p className="text-[10px] uppercase font-bold text-emerald-700">Pemakaian</p>
                      <p className="text-xs font-bold text-[#2F2419] mt-0.5">
                        {format(addDays(selectedDate, 1), 'dd MMM yyyy')}
                      </p>
                    </div>
                    <div className="bg-white/90 rounded-xl p-2 border border-emerald-100">
                      <p className="text-[10px] uppercase font-bold text-emerald-700">Pengembalian</p>
                      <p className="text-xs font-bold text-[#2F2419] mt-0.5">
                        {format(addDays(selectedDate, 2), 'dd MMM yyyy')}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* CATATAN EXTRA DAY */}
              <div className="mt-3 p-3.5 bg-[#F5EFE6] border border-[#E5D5B7] rounded-xl flex items-start gap-2.5 text-xs text-[#594735]">
                <Info size={16} className="text-[#A47D36] shrink-0 mt-0.5" />
                <span>
                  Butuh <strong>Extra Day (+Rp 50.000/hari)</strong>? Pengaturan tambahan hari dilakukan langsung bersama Admin melalui WhatsApp setelah klik tombol di bawah.
                </span>
              </div>
            </div>

            {/* TOMBOL BOOKING */}
            <button
              onClick={handlePesanWA}
              className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#C59B4E] to-[#A47D36] hover:from-[#231B13] hover:to-[#231B13] text-white py-3.5 sm:py-4 rounded-2xl font-bold text-sm sm:text-base tracking-wide shadow-xl shadow-[#C59B4E]/25 transition-all"
            >
              <MessageCircle size={18} /> Booking Sekarang via WhatsApp
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}