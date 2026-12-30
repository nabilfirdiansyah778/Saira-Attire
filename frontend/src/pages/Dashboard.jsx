import { useState, useEffect, useMemo } from 'react';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import {
  format,
  addDays,
  differenceInCalendarDays,
  eachDayOfInterval,
} from 'date-fns';
import {
  ShieldCheck,
  Search,
  Calendar as CalIcon,
  User,
  Info,
  History,
  Filter,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  Clock,
  X,
  FileText,
} from 'lucide-react';
import {
  kebayaData,
  kebayaList,
  BUSINESS_INFO,
  WEB_APP_URL,
  isApiConfigured,
} from '../data/products';
import InvoiceModal from '../components/InvoiceModal';

const parseLocalDate = (dateStr) => {
  if (!dateStr) return null;
  const [y, m, d] = String(dateStr).split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
};

const formatTanggalTampil = (val) => {
  if (!val) return '-';
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(val).trim())) {
    const parsed = parseLocalDate(String(val).trim());
    return parsed ? format(parsed, 'dd MMM yyyy') : String(val);
  }
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return format(d, 'dd MMM yyyy');
};

const ADMIN_PIN = 'adminSA';

export default function Dashboard() {
  const [isLogin, setIsLogin] = useState(false);
  const [pin, setPin] = useState('');
  const [pinError, setPinError] = useState('');

  const [apiData, setApiData] = useState({ kebaya: {} });
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('input');

  const [searchKebaya, setSearchKebaya] = useState('');
  const [dateError, setDateError] = useState('');
  const [statusModal, setStatusModal] = useState(null); // { type: 'success' | 'error', title, message }

  const firstCode = kebayaList[0]?.code || 'SA-1';
  const [form, setForm] = useState({
    kebayaCode: firstCode,
    name: '',
    phone: '',
    note: '',
    startDate: null,
    endDate: null,
  });

  const [searchClient, setSearchClient] = useState('');
  const [viewHistory, setViewHistory] = useState(false);
  const [invoiceBooking, setInvoiceBooking] = useState(null);

  useEffect(() => {
    if (isLogin) fetchData();
  }, [isLogin]);

  const filteredKebayaEntries = useMemo(() => {
    const q = searchKebaya.toLowerCase();
    return kebayaList.filter(
      (item) =>
        item.code.toLowerCase().includes(q) ||
        item.name.toLowerCase().includes(q) ||
        item.color.toLowerCase().includes(q)
    );
  }, [searchKebaya]);

  const selectedProduct = kebayaData[form.kebayaCode];

  useEffect(() => {
    if (filteredKebayaEntries.length > 0) {
      const stillValid = filteredKebayaEntries.some((p) => p.code === form.kebayaCode);
      if (!stillValid) {
        setForm((prev) => ({ ...prev, kebayaCode: filteredKebayaEntries[0].code }));
      }
    }
  }, [filteredKebayaEntries]);

  const fetchData = () => {
    if (!isApiConfigured()) {
      setApiData({ kebaya: {} });
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    fetch(WEB_APP_URL)
      .then((res) => {
        if (!res.ok) throw new Error('API error');
        return res.json();
      })
      .then((data) => {
        setApiData(data || { kebaya: {} });
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  };

  const kebayaBlockedDates = useMemo(
    () => apiData?.kebaya?.[form.kebayaCode]?.blockedDates || [],
    [apiData, form.kebayaCode]
  );

  const excludeDateObjects = useMemo(
    () => kebayaBlockedDates.map(parseLocalDate).filter(Boolean),
    [kebayaBlockedDates]
  );

  // Hitung daftar tanggal yang akan diblokir berdasarkan Tanggal Mulai s/d Tanggal Selesai
  const selectedDateList = useMemo(() => {
    if (!form.startDate || !form.endDate) return [];
    if (form.endDate < form.startDate) return [];
    return eachDayOfInterval({ start: form.startDate, end: form.endDate }).map((d) =>
      format(d, 'yyyy-MM-dd')
    );
  }, [form.startDate, form.endDate]);

  const durationDays = useMemo(() => {
    if (!form.startDate || !form.endDate || form.endDate < form.startDate) return 0;
    return differenceInCalendarDays(form.endDate, form.startDate) + 1;
  }, [form.startDate, form.endDate]);

  const extraDays = Math.max(0, durationDays - 3);
  const extraDayCost = extraDays * BUSINESS_INFO.extraDayPrice;

  // Cek bentrok jadwal setiap kali startDate, endDate, atau produk berubah
  useEffect(() => {
    if (!form.startDate || !form.endDate) {
      setDateError('');
      return;
    }
    if (form.endDate < form.startDate) {
      setDateError('Tanggal selesai tidak boleh lebih awal dari tanggal mulai.');
      return;
    }
    const conflict = selectedDateList.some((d) => kebayaBlockedDates.includes(d));
    if (conflict) {
      setDateError(
        `Rentang tanggal (${durationDays} hari) bentrok dengan jadwal booking lain pada ${form.kebayaCode}.`
      );
    } else {
      setDateError('');
    }
  }, [form.startDate, form.endDate, selectedDateList, kebayaBlockedDates, form.kebayaCode, durationDays]);

  const handleStartDateChange = (date) => {
    if (!date) {
      setForm((prev) => ({ ...prev, startDate: null, endDate: null }));
      return;
    }
    // Default otomatis 3 hari (H-1, Hari H, H+1), admin bebas mengubah endDate setelahnya
    setForm((prev) => ({
      ...prev,
      startDate: date,
      endDate: addDays(date, 2),
    }));
  };

  const handleEndDateChange = (date) => {
    setForm((prev) => ({ ...prev, endDate: date }));
  };

  const applyQuickDuration = (totalDays) => {
    if (!form.startDate) return;
    setForm((prev) => ({
      ...prev,
      endDate: addDays(prev.startDate, totalDays - 1),
    }));
  };

  const handleLogin = () => {
    if (pin === ADMIN_PIN) {
      setIsLogin(true);
      setPinError('');
    } else {
      setPinError('PIN admin salah. Silakan coba lagi.');
    }
  };

  if (!isLogin) {
    return (
      <div className="flex justify-center items-center min-h-[75vh] bg-[#FAF6F0] px-4">
        <div className="bg-white p-7 sm:p-8 rounded-3xl shadow-xl shadow-[#C59B4E]/10 max-w-sm w-full border border-[#E8DCC8] text-center">
          <ShieldCheck size={46} className="text-[#C59B4E] mx-auto mb-3" />
          <h2 className="text-2xl font-serif text-[#2F2419] mb-1">Admin Saira Attire</h2>
          <p className="text-xs text-[#6B5B4B] mb-5">Masukkan PIN untuk mengelola jadwal sewa</p>

          <input
            type="password"
            placeholder="Masukkan PIN Admin"
            value={pin}
            onChange={(e) => {
              setPin(e.target.value);
              setPinError('');
            }}
            onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
            className="w-full p-3.5 border border-[#E8DCC8] rounded-xl mb-3 text-center tracking-widest outline-none focus:ring-2 focus:ring-[#C59B4E] bg-[#FAF6F0]"
          />

          {pinError && (
            <p className="text-xs text-rose-600 font-semibold mb-3">{pinError}</p>
          )}

          <button
            onClick={handleLogin}
            className="w-full bg-gradient-to-r from-[#C59B4E] to-[#A47D36] text-white p-3.5 rounded-xl font-bold hover:from-[#231B13] hover:to-[#231B13] transition"
          >
            Masuk Dashboard
          </button>
        </div>
      </div>
    );
  }

  const handleSimpan = () => {
    if (!isApiConfigured()) {
      return setStatusModal({
        type: 'error',
        title: 'API Belum Terhubung',
        message:
          'WEB_APP_URL di src/data/products.js belum diisi. Deploy Google Apps Script terlebih dahulu.',
      });
    }
    if (!form.startDate || !form.endDate || !form.name.trim()) {
      return setStatusModal({
        type: 'error',
        title: 'Data Belum Lengkap',
        message: 'Lengkapi Nama Klien, Tanggal Mulai, dan Tanggal Selesai terlebih dahulu.',
      });
    }
    if (dateError) {
      return setStatusModal({
        type: 'error',
        title: 'Jadwal Bentrok',
        message: dateError,
      });
    }

    const extraLabel = extraDays > 0 ? `, +${extraDays} Extra Day` : '';
    const blockSummary = `${format(form.startDate, 'dd/MM')} - ${format(
      form.endDate,
      'dd/MM'
    )} (${durationDays} Hari${extraLabel})`;

    const payload = {
      kebaya: {
        code: form.kebayaCode,
        dates: selectedDateList,
        detail: {
          id: `SRA-${Date.now()}`,
          productName: selectedProduct.name,
          name: form.name.trim(),
          phone: form.phone.trim(),
          note: form.note.trim() || '-',
          startDateYMD: format(form.startDate, 'yyyy-MM-dd'),
          endDateYMD: format(form.endDate, 'yyyy-MM-dd'),
          durationDays,
          blocks: blockSummary,
        },
      },
    };

    setIsLoading(true);
    fetch(WEB_APP_URL, { method: 'POST', body: JSON.stringify(payload) })
      .then(() => {
        setStatusModal({
          type: 'success',
          title: 'Jadwal Berhasil Disimpan',
          message: `${form.kebayaCode} (${selectedProduct.name}) untuk ${form.name} berhasil diblokir selama ${durationDays} hari (${blockSummary}).`,
        });
        setForm({
          ...form,
          name: '',
          phone: '',
          note: '',
          startDate: null,
          endDate: null,
        });
        setDateError('');
        fetchData();
      })
      .catch(() => {
        setStatusModal({
          type: 'error',
          title: 'Gagal Menyimpan',
          message: 'Terjadi gangguan koneksi atau URL Google Apps Script tidak valid.',
        });
        setIsLoading(false);
      });
  };

  let allBookings = [];
  Object.values(apiData.kebaya || {}).forEach((obj) => {
    (obj.details || []).forEach((d) => allBookings.push(d));
  });

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const filteredBookings = allBookings
    .filter((b) => {
      const q = searchClient.toLowerCase();
      return (
        (b.name || '').toLowerCase().includes(q) ||
        (b.code || '').toLowerCase().includes(q) ||
        (b.productName || '').toLowerCase().includes(q) ||
        (b.phone || '').toLowerCase().includes(q)
      );
    })
    .filter((b) => {
      const refDate = parseLocalDate(b.bookingEnd || b.bookingStart) || new Date(b.dateISO);
      if (!refDate || Number.isNaN(refDate.getTime())) return !viewHistory;
      return viewHistory ? refDate < today : refDate >= today;
    })
    .sort((a, b) => {
      const da = parseLocalDate(a.bookingStart) || new Date(a.dateISO);
      const db = parseLocalDate(b.bookingStart) || new Date(b.dateISO);
      return viewHistory ? db - da : da - db;
    });

  return (
    <div className="max-w-6xl mx-auto py-7 sm:py-10 px-3 sm:px-4 min-h-screen">
      {/* CUSTOM STATUS MODAL */}
      {statusModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 border border-[#E8DCC8] shadow-2xl relative">
            <button
              onClick={() => setStatusModal(null)}
              className="absolute top-4 right-4 text-[#8C7B68] hover:text-[#2F2419]"
              aria-label="Tutup"
            >
              <X size={18} />
            </button>
            <div className="flex items-center gap-3 mb-3">
              {statusModal.type === 'success' ? (
                <CheckCircle2 size={28} className="text-emerald-600 shrink-0" />
              ) : (
                <AlertCircle size={28} className="text-rose-600 shrink-0" />
              )}
              <h3 className="font-serif text-lg font-bold text-[#2F2419]">
                {statusModal.title}
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[#594735] leading-relaxed mb-5">
              {statusModal.message}
            </p>
            <button
              onClick={() => setStatusModal(null)}
              className="w-full py-2.5 rounded-xl bg-[#231B13] hover:bg-[#A47D36] text-white text-xs sm:text-sm font-bold transition"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* MODAL INVOICE PDF A4 */}
      {invoiceBooking && (
        <InvoiceModal
          booking={invoiceBooking}
          onClose={() => setInvoiceBooking(null)}
        />
      )}

      {/* TABS UTAMA */}
      <div className="grid grid-cols-2 sm:flex gap-2 mb-6 sm:mb-8 bg-white p-1.5 sm:p-2 rounded-2xl border border-[#E8DCC8] w-full sm:w-max mx-auto shadow-sm">
        <button
          onClick={() => setActiveTab('input')}
          className={`px-3 sm:px-6 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition ${
            activeTab === 'input'
              ? 'bg-[#C59B4E] text-white'
              : 'text-[#6B5B4B] hover:bg-[#FAF6F0]'
          }`}
        >
          1. Input Jadwal
        </button>
        <button
          onClick={() => setActiveTab('list')}
          className={`px-3 sm:px-6 py-2.5 rounded-xl font-bold text-xs sm:text-sm transition ${
            activeTab === 'list'
              ? 'bg-[#C59B4E] text-white'
              : 'text-[#6B5B4B] hover:bg-[#FAF6F0]'
          }`}
        >
          2. Daftar Jadwal
        </button>
      </div>

      {!isApiConfigured() && (
        <div className="mb-5 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm flex items-start gap-2.5">
          <AlertCircle size={18} className="shrink-0 text-amber-600 mt-0.5" />
          <span>
            <strong>Mode Preview:</strong> Isi <code className="font-mono font-bold">WEB_APP_URL</code> di{' '}
            <code className="font-mono">src/data/products.js</code> dengan URL Google Apps Script agar data tersimpan ke Google Sheet.
          </span>
        </div>
      )}

      <div className="bg-white rounded-3xl sm:rounded-[2rem] shadow-xl shadow-[#C59B4E]/10 border border-[#E8DCC8] p-4 sm:p-8">
        {activeTab === 'input' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
            {/* KOLOM KIRI: FORM DATA KLIEN & PRODUK */}
            <div className="space-y-4 sm:space-y-5">
              <div className="border-b border-[#F3EBDC] pb-3">
                <h3 className="text-lg sm:text-xl font-serif text-[#2F2419]">
                  Form Input Booking (Support Extra Day)
                </h3>
                <p className="text-xs text-[#6B5B4B] mt-0.5">
                  Admin bebas mengatur <strong>Tanggal Selesai</strong> untuk blokir 3 hari standar maupun Extra Day (4 hari, 5 hari, dst).
                </p>
              </div>

              {/* PILIH KEBAYA */}
              <div className="p-3.5 sm:p-4 bg-[#FAF6F0] rounded-2xl border border-[#E8DCC8] space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#A47D36] flex items-center gap-1">
                    <Sparkles size={13} /> Pilih Kebaya
                  </span>
                  <input
                    type="text"
                    placeholder="Cari SA-1 / warna..."
                    value={searchKebaya}
                    onChange={(e) => setSearchKebaya(e.target.value)}
                    className="w-full sm:w-44 px-2.5 py-1.5 text-xs bg-white border border-[#E8DCC8] rounded-lg outline-none focus:border-[#C59B4E]"
                  />
                </div>

                <div className="flex gap-3 items-start">
                  <img
                    src={selectedProduct?.image}
                    alt={selectedProduct?.name}
                    className="w-16 h-20 rounded-xl object-cover object-top border border-[#E8DCC8] shrink-0 bg-white"
                  />
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <select
                      value={form.kebayaCode}
                      onChange={(e) =>
                        setForm((prev) => ({ ...prev, kebayaCode: e.target.value }))
                      }
                      className="w-full p-2.5 bg-white border border-[#E8DCC8] rounded-xl text-xs sm:text-sm font-semibold outline-none"
                    >
                      {filteredKebayaEntries.length > 0 ? (
                        filteredKebayaEntries.map((item) => (
                          <option key={item.code} value={item.code}>
                            {item.code} — {item.name} ({item.priceStart})
                          </option>
                        ))
                      ) : (
                        <option value="">Tidak ditemukan...</option>
                      )}
                    </select>
                    <p className="text-[11px] text-[#6B5B4B]">
                      {selectedProduct?.includeText}
                    </p>
                  </div>
                </div>
              </div>

              {/* DATA KLIEN */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#594735] mb-1">
                    Nama Klien *
                  </label>
                  <input
                    type="text"
                    placeholder="Nama penyewa"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full p-3 border border-[#E8DCC8] rounded-xl bg-[#FAF6F0] focus:bg-white outline-none text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#594735] mb-1">
                    No. WhatsApp
                  </label>
                  <input
                    type="text"
                    placeholder="08..."
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full p-3 border border-[#E8DCC8] rounded-xl bg-[#FAF6F0] focus:bg-white outline-none text-sm"
                  />
                </div>
              </div>

              {/* TANGGAL MULAI & TANGGAL SELESAI (BARIS TERPISAH, LEBAR RAPI DI MOBILE) */}
              <div className="space-y-3 pt-1">
                <div>
                  <label className="block text-xs font-bold text-[#594735] mb-1">
                    Tanggal Mulai / Pengambilan *
                  </label>
                  <div className="w-1/2 sm:w-full">
                    <DatePicker
                      selected={form.startDate}
                      onChange={handleStartDateChange}
                      excludeDates={excludeDateObjects}
                      dateFormat="dd MMM yyyy"
                      placeholderText="Pilih tgl mulai"
                      className="w-full p-2.5 border border-[#E8DCC8] rounded-xl bg-[#FAF6F0] focus:bg-white outline-none text-xs sm:text-sm font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#594735] mb-1">
                    Tanggal Selesai / Pengembalian * (Atur Extra Day di sini)
                  </label>
                  <div className="w-1/2 sm:w-full">
                    <DatePicker
                      selected={form.endDate}
                      onChange={handleEndDateChange}
                      minDate={form.startDate || undefined}
                      excludeDates={excludeDateObjects}
                      disabled={!form.startDate}
                      dateFormat="dd MMM yyyy"
                      placeholderText="Pilih tgl selesai"
                      className="w-full p-2.5 border border-[#E8DCC8] rounded-xl bg-[#FAF6F0] focus:bg-white outline-none text-xs sm:text-sm font-semibold disabled:opacity-50"
                    />
                  </div>
                </div>

                {/* TOMBOL CEPAT DURASI / EXTRA DAY */}
                {form.startDate && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[11px] font-bold text-[#6B5B4B] flex items-center gap-1 mr-1">
                      <Clock size={12} className="text-[#A47D36]" /> Cepat:
                    </span>
                    {[
                      { label: '3 Hari (Standar)', days: 3 },
                      { label: '4 Hari (+1 Extra)', days: 4 },
                      { label: '5 Hari (+2 Extra)', days: 5 },
                      { label: '6 Hari (+3 Extra)', days: 6 },
                    ].map((opt) => (
                      <button
                        key={opt.days}
                        type="button"
                        onClick={() => applyQuickDuration(opt.days)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition ${
                          durationDays === opt.days
                            ? 'bg-[#231B13] text-[#DFC38A] border-[#231B13]'
                            : 'bg-white text-[#594735] border-[#E8DCC8] hover:bg-[#F5EFE6]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#594735] mb-1">
                  Catatan (DP / Deposit Luar Kota / Resize / Extra Day)
                </label>
                <input
                  type="text"
                  placeholder="Misal: DP 100k, luar kota deposit 300k, +1 extra day"
                  value={form.note}
                  onChange={(e) => setForm({ ...form, note: e.target.value })}
                  className="w-full p-3 border border-[#E8DCC8] rounded-xl bg-[#FAF6F0] focus:bg-white outline-none text-sm"
                />
              </div>
            </div>

            {/* KOLOM KANAN: KALENDER VISUAL & RINGKASAN BLOKIR */}
            <div className="bg-[#FAF6F0] p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-[#E8DCC8] flex flex-col justify-between space-y-5">
              <div>
                <h3 className="text-lg sm:text-xl font-serif text-[#2F2419] border-b border-[#E8DCC8] pb-3 mb-2">
                  Kalender Ketersediaan ({form.kebayaCode})
                </h3>
                <p className="text-xs text-[#6B5B4B] mb-3">
                  Klik tanggal mulai pada kalender di bawah (otomatis set 3 hari), lalu sesuaikan <strong>Tanggal Selesai</strong> jika ada Extra Day. Tanggal{' '}
                  <span className="text-rose-600 line-through font-bold">merah tercoret</span> sudah terbooking.
                </p>

                <div className="flex justify-center bg-white p-3 sm:p-4 rounded-2xl border border-[#E8DCC8] overflow-x-auto">
                  <DatePicker
                    selected={form.startDate}
                    startDate={form.startDate}
                    endDate={form.endDate}
                    onChange={handleStartDateChange}
                    inline
                    excludeDates={excludeDateObjects}
                    dayClassName={(date) => {
                      const iso = format(date, 'yyyy-MM-dd');
                      if (kebayaBlockedDates.includes(iso)) {
                        return 'text-rose-600 line-through bg-rose-50 font-bold rounded-full';
                      }
                      if (selectedDateList.includes(iso)) {
                        return 'bg-[#C59B4E] text-white font-bold rounded-full';
                      }
                      return 'rounded-full';
                    }}
                  />
                </div>

                {dateError && (
                  <div className="mt-3 p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2 text-xs font-semibold text-rose-700">
                    <AlertCircle size={16} className="shrink-0 mt-0.5" /> {dateError}
                  </div>
                )}

                {form.startDate && form.endDate && !dateError && (
                  <div className="mt-3 p-3.5 bg-white border border-[#E8DCC8] rounded-2xl flex items-start gap-3">
                    <Info size={18} className="text-[#A47D36] shrink-0 mt-0.5" />
                    <div className="text-xs space-y-1">
                      <p className="font-bold uppercase text-[#A47D36]">
                        Ringkasan Blokir ({durationDays} Hari)
                      </p>
                      <p className="text-sm font-bold text-[#2F2419]">
                        {format(form.startDate, 'dd MMM yyyy')} s/d {format(form.endDate, 'dd MMM yyyy')}
                      </p>
                      <p className="text-[#6B5B4B]">
                        • {form.kebayaCode} — {selectedProduct?.name}
                      </p>
                      {extraDays > 0 && (
                        <p className="text-amber-700 font-bold">
                          • Termasuk +{extraDays} Extra Day (Estimasi tambahan Rp{' '}
                          {extraDayCost.toLocaleString('id-ID')})
                        </p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <button
                onClick={handleSimpan}
                disabled={isLoading || Boolean(dateError) || !form.startDate || !form.endDate}
                className="w-full bg-gradient-to-r from-[#C59B4E] to-[#A47D36] hover:from-[#231B13] hover:to-[#231B13] text-white py-3.5 sm:py-4 rounded-xl font-bold shadow-lg disabled:opacity-50 transition"
              >
                {isLoading
                  ? 'Menyimpan...'
                  : durationDays > 0
                  ? `Simpan & Blokir ${durationDays} Hari`
                  : 'Simpan Jadwal Booking'}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'list' && (
          <div>
            <div className="flex flex-col sm:flex-row justify-between items-center gap-3 mb-5 pb-4 border-b border-[#F3EBDC]">
              <div className="relative w-full sm:w-80">
                <Search
                  size={16}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#A47D36]"
                />
                <input
                  type="text"
                  placeholder="Cari klien, kode (SA-1), warna, atau WA..."
                  value={searchClient}
                  onChange={(e) => setSearchClient(e.target.value)}
                  className="w-full pl-9 pr-3 py-2.5 border border-[#E8DCC8] rounded-xl text-xs sm:text-sm outline-none"
                />
              </div>
              <button
                onClick={() => setViewHistory(!viewHistory)}
                className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold bg-[#FAF6F0] border border-[#DECBA8] text-[#2F2419]"
              >
                {viewHistory ? <Filter size={14} /> : <History size={14} />}
                {viewHistory ? 'Lihat Jadwal Aktif' : 'Lihat History'}
              </button>
            </div>

            {isLoading ? (
              <p className="text-center py-10 text-sm text-[#6B5B4B]">Memuat jadwal...</p>
            ) : filteredBookings.length === 0 ? (
              <p className="text-center py-12 text-xs sm:text-sm text-[#6B5B4B] bg-[#FAF6F0] rounded-2xl border border-dashed border-[#DECBA8]">
                Belum ada jadwal di kategori ini.
              </p>
            ) : (
              <div className="space-y-3">
                {filteredBookings.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className="p-3.5 sm:p-4 rounded-2xl border border-[#E8DCC8] bg-[#FAF6F0]/70 flex flex-col md:flex-row md:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-xl bg-white border border-[#E8DCC8] text-[#A47D36] shrink-0">
                        <CalIcon size={18} />
                      </div>
                      <div>
                        <p className="text-xs sm:text-sm font-bold text-[#2F2419]">
                          {formatTanggalTampil(item.bookingStart)}
                          {item.bookingEnd ? ` — ${formatTanggalTampil(item.bookingEnd)}` : ''}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                          <span className="inline-block text-[10px] sm:text-[11px] font-bold text-[#8E6825] bg-[#F3E9D6] px-2 py-0.5 rounded">
                            {item.blocks || `${item.durationDays || 3} Hari`}
                          </span>
                          {item.extraDays > 0 && (
                            <span className="inline-block text-[10px] font-bold text-amber-800 bg-amber-100 px-2 py-0.5 rounded">
                              +{item.extraDays} Extra Day
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm text-[#2F2419] flex flex-wrap items-center gap-1.5">
                        <User size={14} className="text-[#A47D36]" /> {item.name}
                        <span className="text-xs font-normal text-[#6B5B4B]">
                          ({item.phone || '-'})
                        </span>
                      </p>
                      <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#231B13] text-[#DFC38A]">
                          {item.code}
                        </span>
                        <span className="text-xs font-semibold text-[#594735] truncate">
                          {item.productName}
                        </span>
                      </div>
                      {item.note && item.note !== '-' && (
                        <p className="text-xs text-[#6B5B4B] mt-1">Catatan: {item.note}</p>
                      )}
                    </div>

                    <div className="shrink-0 flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() => setInvoiceBooking(item)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#231B13] hover:bg-[#A47D36] text-[#DFC38A] hover:text-white transition shadow-sm"
                      >
                        <FileText size={14} /> Buat Invoice
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}