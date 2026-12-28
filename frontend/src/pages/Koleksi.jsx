import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { format, addDays } from 'date-fns';
import {
  Search,
  Calendar as CalIcon,
  X,
  ArrowRight,
  Info,
  Sparkles,
} from 'lucide-react';
import { kebayaList, WEB_APP_URL, isApiConfigured } from '../data/products';

export default function Koleksi() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDate, setSelectedDate] = useState(null);
  const [bookedData, setBookedData] = useState({ kebaya: {} });
  const [isLoadingDB, setIsLoadingDB] = useState(isApiConfigured());

  useEffect(() => {
    if (!isApiConfigured()) {
      setIsLoadingDB(false);
      return;
    }

    fetch(WEB_APP_URL)
      .then((res) => {
        if (!res.ok) throw new Error('API error');
        return res.json();
      })
      .then((data) => {
        setBookedData(data || { kebaya: {} });
        setIsLoadingDB(false);
      })
      .catch(() => setIsLoadingDB(false));
  }, []);

  const filteredKebaya = kebayaList.filter((prod) => {
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      const match =
        prod.name.toLowerCase().includes(q) ||
        prod.code.toLowerCase().includes(q) ||
        prod.color.toLowerCase().includes(q) ||
        prod.includeText.toLowerCase().includes(q);
      if (!match) return false;
    }

    if (selectedDate) {
      // Katalog mengecek ketersediaan standar 3 hari (Pengambilan, Pemakaian, Pengembalian)
      const days3 = [0, 1, 2].map((i) =>
        format(addDays(selectedDate, i), 'yyyy-MM-dd')
      );
      const blocked = bookedData?.kebaya?.[prod.code]?.blockedDates || [];
      if (days3.some((d) => blocked.includes(d))) return false;
    }

    return true;
  });

  const resetFilters = () => {
    setSearchTerm('');
    setSelectedDate(null);
  };

  return (
    <div className="w-full bg-[#FAF6F0] min-h-screen pb-20">
      {/* HEADER */}
      <div className="bg-gradient-to-br from-[#231B13] via-[#34281C] to-[#4B3824] py-12 sm:py-16 px-4 text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-[#C59B4E]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl mx-auto">
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#DFC38A] font-bold mb-2">
            SAIRA ATTIRE CATALOG
          </p>
          <h1 className="text-2xl sm:text-5xl font-serif text-white mb-2.5">
            Koleksi Kebaya
          </h1>
          <p className="text-[#DED2C1] text-xs sm:text-base font-light">
            Periode sewa standar 3 hari (Pengambilan, Pemakaian, Pengembalian). Untuk kebutuhan{' '}
            <strong className="text-[#DFC38A]">Extra Day (Rp 50.000/hari)</strong>, harap infokan langsung via WhatsApp.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-3 sm:px-4 -mt-7 relative z-20">
        {/* SEARCH & DATE FILTER BAR */}
        <div className="bg-white p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl shadow-lg shadow-[#C59B4E]/10 border border-[#E8DCC8] mb-5">
          <div className="flex flex-col md:flex-row gap-2.5 items-center">
            <div className="relative w-full flex-1">
              <Search
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#B5893D]"
                size={17}
              />
              <input
                type="text"
                placeholder="Cari kode (SA-1), warna (Pink, Maroon, Navy)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 sm:py-3 bg-[#FAF6F0] border border-[#E8DCC8] rounded-xl sm:rounded-2xl text-xs sm:text-sm outline-none focus:ring-2 focus:ring-[#C59B4E]"
              />
            </div>

            <div className="flex items-center w-full md:w-72 bg-[#FAF6F0] border border-[#E8DCC8] rounded-xl sm:rounded-2xl px-3.5 py-2.5">
              <CalIcon size={17} className="text-[#B5893D] mr-2 shrink-0" />
              <DatePicker
                selected={selectedDate}
                onChange={(date) => setSelectedDate(date)}
                placeholderText={
                  isLoadingDB ? 'Memuat jadwal...' : 'Cek Tanggal Ambil (3 Hari)...'
                }
                disabled={isLoadingDB}
                minDate={new Date()}
                dateFormat="dd MMM yyyy"
                className="w-full bg-transparent text-xs sm:text-sm font-semibold text-[#2F2419] outline-none cursor-pointer"
              />
              {selectedDate && (
                <button
                  onClick={() => setSelectedDate(null)}
                  className="text-[#8C7B68] hover:text-rose-600"
                  aria-label="Hapus filter tanggal"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {(searchTerm || selectedDate) && (
              <button
                onClick={resetFilters}
                className="w-full md:w-auto text-xs font-bold text-[#8E6825] bg-[#F5EFE6] px-4 py-2.5 sm:py-3 rounded-xl hover:bg-[#E8DCC8] shrink-0 transition"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* INFO EXTRA DAY */}
        <div className="mb-5 px-4 py-3 rounded-2xl bg-[#F5EFE6] border border-[#E5D5B7] flex items-start gap-2.5 text-xs text-[#594735]">
          <Info size={16} className="text-[#A47D36] shrink-0 mt-0.5" />
          <span>
            Kalender katalog menampilkan ketersediaan untuk <strong>sewa 3 hari</strong>. Jika membutuhkan{' '}
            <strong>Extra Day (+Rp 50.000/hari)</strong>, silakan pilih tanggal awal lalu infokan tambahan harinya kepada Admin melalui WhatsApp.
          </span>
        </div>

        {/* JUMLAH KOLEKSI */}
        <div className="flex items-center justify-between mb-4 px-1 text-xs text-[#6B5B4B]">
          <span>
            Menampilkan <strong className="text-[#2F2419]">{filteredKebaya.length}</strong> koleksi kebaya
          </span>
        </div>

        {/* GRID PRODUK */}
        {filteredKebaya.length === 0 ? (
          <div className="text-center py-14 bg-white rounded-3xl border border-dashed border-[#D8C4A0] px-4">
            <h3 className="text-lg sm:text-xl font-serif text-[#2F2419] mb-2">
              Kebaya tidak ditemukan
            </h3>
            <p className="text-xs sm:text-sm text-[#6B5B4B]">
              Coba ganti kata kunci warna atau pilih tanggal pengambilan lain.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6">
            {filteredKebaya.map((prod) => (
              <div
                key={prod.code}
                className="bg-white rounded-2xl sm:rounded-3xl p-2 sm:p-3 border border-[#E8DCC8] shadow-sm hover:shadow-xl hover:shadow-[#C59B4E]/15 hover:-translate-y-0.5 transition-all flex flex-col group"
              >
                <div className="relative aspect-[3/4] rounded-xl sm:rounded-2xl overflow-hidden bg-[#F5EFE6]">
                  <img
                    src={prod.image}
                    alt={`${prod.code} - ${prod.name}`}
                    loading="lazy"
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-2 left-2 bg-[#231B13]/85 backdrop-blur text-[#DFC38A] px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wider">
                    {prod.code}
                  </span>
                  {prod.hasSelendang && (
                    <span className="absolute bottom-2 left-2 bg-white/90 backdrop-blur text-[#8E6825] px-2 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold flex items-center gap-1 shadow-sm">
                      <Sparkles size={9} /> + Selendang
                    </span>
                  )}
                </div>

                <div className="p-1.5 sm:p-2.5 flex-grow flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif font-bold text-[#2F2419] text-sm sm:text-base leading-snug mb-1">
                      {prod.name}
                    </h3>
                    <p className="text-[10px] sm:text-[11px] text-[#7A6A58] line-clamp-2 mb-2">
                      {prod.includeText}
                    </p>
                    <span className="inline-block bg-[#F5EFE6] border border-[#E8DCC8] text-[#8E6825] text-xs sm:text-sm font-bold px-2.5 py-0.5 rounded-lg">
                      {prod.priceStart}
                    </span>
                  </div>

                  <Link
                    to={`/produk/${prod.code}`}
                    className="mt-3 flex items-center justify-center gap-1 w-full bg-gradient-to-r from-[#C59B4E] to-[#A47D36] hover:from-[#231B13] hover:to-[#231B13] text-white py-2 sm:py-2.5 rounded-xl text-[11px] sm:text-xs font-bold transition"
                  >
                    Detail & Cek Tanggal <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}