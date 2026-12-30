import { useState, useRef, useEffect, useMemo } from 'react';
import { format, differenceInCalendarDays } from 'date-fns';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import {
  X,
  FileText,
  Download,
  ArrowLeft,
  Eye,
  Loader2,
  Wallet,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import { kebayaData, BUSINESS_INFO } from '../data/products';

const LOGO_SRC = '/logo.webp';
const WEBSITE_URL = 'https://www.sairaattire.my.id/';

const BANK_INFO = {
  bank: 'Bank Mandiri',
  number: '1780007213867',
  holder: 'SATYA WILUJENG',
};

const parseLocalDate = (dateStr) => {
  if (!dateStr) return null;
  const [y, m, d] = String(dateStr).split('-').map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
};

const formatTgl = (val) => {
  if (!val) return '-';
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(String(val).trim())
    ? parseLocalDate(String(val).trim())
    : new Date(val);
  if (!parsed || Number.isNaN(parsed.getTime())) return String(val);
  return format(parsed, 'dd MMM yyyy');
};

const formatRp = (num) => `Rp ${Number(num || 0).toLocaleString('id-ID')}`;

export default function InvoiceModal({ booking, onClose }) {
  const [step, setStep] = useState('form'); // 'form' | 'preview'
  const [dpStatus, setDpStatus] = useState('unpaid'); // 'unpaid' (Tagihan DP) | 'paid' (Pelunasan)
  const [dpInput, setDpInput] = useState('100000');
  const [invoiceNumber, setInvoiceNumber] = useState(() => {
    const todayStr = format(new Date(), 'yyyyMMdd');
    const suffix = String(booking?.id || Date.now()).slice(-4);
    return `INV/SA/${todayStr}/${suffix}`;
  });
  const [isDownloading, setIsDownloading] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const previewContainerRef = useRef(null);
  const invoiceSheetRef = useRef(null);
  const [previewScale, setPreviewScale] = useState(1);

  // Hitung produk, durasi, extra day, total harga, dan status invoice otomatis
  const calc = useMemo(() => {
    const product = kebayaData[booking?.code];
    const basePrice = product?.priceNumber || 0;

    let durationDays = Number(booking?.durationDays) || 0;
    if (!durationDays && booking?.bookingStart && booking?.bookingEnd) {
      const s = parseLocalDate(booking.bookingStart);
      const e = parseLocalDate(booking.bookingEnd);
      if (s && e && e >= s) {
        durationDays = differenceInCalendarDays(e, s) + 1;
      }
    }
    if (!durationDays) durationDays = 3;

    const extraDays =
      booking?.extraDays !== undefined && booking?.extraDays !== null
        ? Math.max(0, Number(booking.extraDays))
        : Math.max(0, durationDays - 3);

    const extraDayPrice = BUSINESS_INFO.extraDayPrice || 50000;
    const extraDayTotal = extraDays * extraDayPrice;
    const grandTotal = basePrice + extraDayTotal;

    const rawDp = Math.max(0, Number(String(dpInput).replace(/\D/g, '')) || 0);
    const dpAmount = Math.min(rawDp, grandTotal);
    const remainingAfterDp = Math.max(0, grandTotal - dpAmount);

    const isDpPaid = dpStatus === 'paid';
    const isLunas = isDpPaid && dpAmount >= grandTotal && grandTotal > 0;

    let invoiceTitle = 'INVOICE';
    let badgeText = 'TAGIHAN DP';
    let badgeStyle = {
      backgroundColor: '#FEF3C7',
      color: '#B45309',
      border: '1px solid #FDE68A',
    };

    if (!isDpPaid) {
      invoiceTitle = 'INVOICE DP';
      badgeText = 'TAGIHAN DP (BELUM DIBAYAR)';
      badgeStyle = {
        backgroundColor: '#FEF2F2',
        color: '#B91C1C',
        border: '1px solid #FECACA',
      };
    } else if (isLunas) {
      invoiceTitle = 'INVOICE LUNAS';
      badgeText = 'LUNAS';
      badgeStyle = {
        backgroundColor: '#ECFDF5',
        color: '#047857',
        border: '1px solid #A7F3D0',
      };
    } else {
      invoiceTitle = 'INVOICE PELUNASAN';
      badgeText = dpAmount > 0 ? 'DP SUDAH DIBAYAR' : 'MENUNGGU PEMBAYARAN';
      badgeStyle =
        dpAmount > 0
          ? {
              backgroundColor: '#ECFDF5',
              color: '#047857',
              border: '1px solid #A7F3D0',
            }
          : {
              backgroundColor: '#FEF3C7',
              color: '#B45309',
              border: '1px solid #FDE68A',
            };
    }

    return {
      product,
      basePrice,
      durationDays,
      extraDays,
      extraDayPrice,
      extraDayTotal,
      grandTotal,
      dpAmount,
      remainingAfterDp,
      isDpPaid,
      isLunas,
      invoiceTitle,
      badgeText,
      badgeStyle,
    };
  }, [booking, dpInput, dpStatus]);

  // Skala otomatis preview A4 (lebar 794px) agar muat rapi di HP maupun desktop
  useEffect(() => {
    if (step !== 'preview') return;
    const updateScale = () => {
      if (!previewContainerRef.current) return;
      const availableWidth = previewContainerRef.current.clientWidth - 24;
      const scale = Math.min(1, availableWidth / 794);
      setPreviewScale(scale > 0 ? scale : 1);
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, [step]);

  const handleDownloadPDF = async () => {
    if (!invoiceSheetRef.current || isDownloading) return;
    setIsDownloading(true);

    try {
      const canvas = await html2canvas(invoiceSheetRef.current, {
        scale: 2,
        useCORS: true,
        allowTaint: true,
        backgroundColor: '#FFFFFF',
        width: 794,
        height: 1123,
        windowWidth: 794,
        onclone: (clonedDoc) => {
          const el = clonedDoc.getElementById('saira-invoice-a4');
          if (el) {
            el.style.transform = 'none';
          }
        },
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);

      const safeName = (booking?.name || 'Klien')
        .replace(/[^a-zA-Z0-9\s-]/g, '')
        .trim()
        .replace(/\s+/g, '_');

      const jenis = !calc.isDpPaid
        ? 'Tagihan_DP'
        : calc.isLunas
        ? 'Lunas'
        : 'Pelunasan';

      const fileName = `Invoice_${jenis}_${booking?.code || 'SA'}_${safeName}.pdf`;
      pdf.save(fileName);
    } catch (err) {
      console.error('Gagal generate PDF:', err);
      alert('Gagal mengunduh PDF. Silakan coba lagi.');
    } finally {
      setIsDownloading(false);
    }
  };

  if (!booking) return null;

  const issueDate = format(new Date(), 'dd MMMM yyyy');

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div
        className={`bg-white rounded-3xl border border-[#E8DCC8] shadow-2xl w-full flex flex-col max-h-[94vh] overflow-hidden ${
          step === 'form' ? 'max-w-lg' : 'max-w-4xl'
        }`}
      >
        {/* HEADER MODAL */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#EFE6D7] bg-[#FAF6F0]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#231B13] text-[#DFC38A] flex items-center justify-center shrink-0">
              <FileText size={18} />
            </div>
            <div>
              <h3 className="font-serif font-bold text-base sm:text-lg text-[#2F2419] leading-tight">
                {step === 'form' ? 'Pengaturan Invoice & DP' : 'Preview Invoice A4'}
              </h3>
              <p className="text-[11px] text-[#6B5B4B]">
                {booking.code} • {booking.name}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-[#6B5B4B] hover:bg-[#EFE6D7] hover:text-[#2F2419] transition"
            aria-label="Tutup"
          >
            <X size={18} />
          </button>
        </div>

        {/* STEP 1: FORM INPUT DP & STATUS DP (TIDAK DISIMPAN KE DB) */}
        {step === 'form' && (
          <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
            {/* Ringkasan Otomatis */}
            <div className="p-4 rounded-2xl bg-[#FAF6F0] border border-[#E8DCC8] space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between">
                <span className="text-[#6B5B4B]">Klien</span>
                <span className="font-bold text-[#2F2419]">{booking.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B5B4B]">Kebaya</span>
                <span className="font-bold text-[#2F2419]">
                  {booking.code} — {calc.product?.name || booking.productName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#6B5B4B]">Periode Sewa</span>
                <span className="font-semibold text-[#2F2419]">
                  {formatTgl(booking.bookingStart)} s/d {formatTgl(booking.bookingEnd)} ({calc.durationDays} Hari)
                </span>
              </div>

              <div className="border-t border-[#E8DCC8] pt-2 mt-2 space-y-1">
                <div className="flex justify-between">
                  <span className="text-[#6B5B4B]">Harga Sewa Kebaya (3 Hari)</span>
                  <span className="font-semibold text-[#2F2419]">{formatRp(calc.basePrice)}</span>
                </div>
                {calc.extraDays > 0 && (
                  <div className="flex justify-between text-amber-800">
                    <span>
                      Extra Day ({calc.extraDays} hari × {formatRp(calc.extraDayPrice)})
                    </span>
                    <span className="font-bold">+ {formatRp(calc.extraDayTotal)}</span>
                  </div>
                )}
                <div className="flex justify-between pt-1.5 border-t border-dashed border-[#DECBA8] text-sm sm:text-base">
                  <span className="font-bold text-[#2F2419]">Total Harga</span>
                  <span className="font-bold text-[#A47D36]">{formatRp(calc.grandTotal)}</span>
                </div>
              </div>
            </div>

            {/* Pilihan Status DP: Belum Dibayar vs Sudah Dibayar */}
            <div>
              <label className="block text-xs font-bold text-[#594735] mb-1.5">
                Status Pembayaran DP *
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setDpStatus('unpaid')}
                  className={`p-3 rounded-xl border text-left transition ${
                    dpStatus === 'unpaid'
                      ? 'bg-[#231B13] text-white border-[#231B13] shadow-md'
                      : 'bg-[#FAF6F0] text-[#594735] border-[#E8DCC8] hover:bg-[#F5EFE6]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold text-xs sm:text-sm">
                    <Clock
                      size={15}
                      className={dpStatus === 'unpaid' ? 'text-[#DFC38A]' : 'text-[#A47D36]'}
                    />
                    DP Belum Dibayar
                  </div>
                  <p
                    className={`text-[11px] mt-0.5 ${
                      dpStatus === 'unpaid' ? 'text-[#D6C7B2]' : 'text-[#7A6A58]'
                    }`}
                  >
                    Untuk Invoice Tagihan DP
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setDpStatus('paid')}
                  className={`p-3 rounded-xl border text-left transition ${
                    dpStatus === 'paid'
                      ? 'bg-[#231B13] text-white border-[#231B13] shadow-md'
                      : 'bg-[#FAF6F0] text-[#594735] border-[#E8DCC8] hover:bg-[#F5EFE6]'
                  }`}
                >
                  <div className="flex items-center gap-1.5 font-bold text-xs sm:text-sm">
                    <CheckCircle2
                      size={15}
                      className={dpStatus === 'paid' ? 'text-emerald-400' : 'text-emerald-600'}
                    />
                    DP Sudah Dibayar
                  </div>
                  <p
                    className={`text-[11px] mt-0.5 ${
                      dpStatus === 'paid' ? 'text-[#D6C7B2]' : 'text-[#7A6A58]'
                    }`}
                  >
                    Untuk Invoice Pelunasan
                  </p>
                </button>
              </div>
            </div>

            {/* Input Nominal DP */}
            <div>
              <label className="block text-xs font-bold text-[#594735] mb-1">
                {dpStatus === 'unpaid'
                  ? 'Nominal DP yang Ditagihkan (Rp)'
                  : 'Nominal DP yang Sudah Dibayarkan (Rp)'}{' '}
                — <span className="font-normal text-[#8C7B68]">tidak disimpan ke DB</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[#8E6825]">
                  Rp
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="0"
                  value={dpInput ? Number(dpInput).toLocaleString('id-ID') : ''}
                  onChange={(e) => setDpInput(e.target.value.replace(/\D/g, ''))}
                  className="w-full pl-10 pr-4 py-3 border border-[#E8DCC8] rounded-xl bg-[#FAF6F0] focus:bg-white focus:ring-2 focus:ring-[#C59B4E] outline-none text-sm font-bold text-[#2F2419]"
                />
              </div>

              {/* Tombol Cepat Nominal DP */}
              <div className="flex flex-wrap gap-1.5 mt-2">
                {[
                  { label: 'DP 100K', val: 100000 },
                  { label: 'DP 200K', val: 200000 },
                  { label: 'DP 50%', val: Math.round(calc.grandTotal / 2) },
                  ...(dpStatus === 'paid'
                    ? [
                        { label: 'Tanpa DP (0)', val: 0 },
                        { label: 'Lunas', val: calc.grandTotal },
                      ]
                    : []),
                ].map((opt) => (
                  <button
                    key={opt.label}
                    type="button"
                    onClick={() => setDpInput(String(opt.val))}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-[#F5EFE6] hover:bg-[#231B13] text-[#8E6825] hover:text-[#DFC38A] border border-[#E8DCC8] transition"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Ringkasan Tagihan Dinamis */}
            <div
              className={`p-3.5 rounded-2xl border flex items-center justify-between text-xs sm:text-sm ${
                dpStatus === 'unpaid'
                  ? 'bg-amber-50 border-amber-200'
                  : 'bg-emerald-50 border-emerald-200'
              }`}
            >
              <div
                className={`flex items-center gap-2 font-semibold ${
                  dpStatus === 'unpaid' ? 'text-amber-900' : 'text-emerald-900'
                }`}
              >
                <Wallet
                  size={16}
                  className={dpStatus === 'unpaid' ? 'text-amber-700' : 'text-emerald-700'}
                />
                <span>
                  {dpStatus === 'unpaid' ? 'Tagihan DP Saat Ini:' : 'Sisa Pelunasan:'}
                </span>
              </div>
              <div className="text-right">
                <p
                  className={`font-bold text-sm sm:text-base ${
                    dpStatus === 'unpaid' ? 'text-amber-900' : 'text-emerald-900'
                  }`}
                >
                  {dpStatus === 'unpaid'
                    ? formatRp(calc.dpAmount)
                    : formatRp(calc.remainingAfterDp)}
                </p>
                <p
                  className={`text-[10px] font-bold uppercase tracking-wider ${
                    dpStatus === 'unpaid' ? 'text-amber-700' : 'text-emerald-700'
                  }`}
                >
                  {dpStatus === 'unpaid'
                    ? `Sisa pelunasan nanti: ${formatRp(calc.remainingAfterDp)}`
                    : calc.badgeText}
                </p>
              </div>
            </div>

            {/* Nomor Invoice */}
            <div>
              <label className="block text-xs font-bold text-[#594735] mb-1">
                Nomor Invoice
              </label>
              <input
                type="text"
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                className="w-full p-2.5 border border-[#E8DCC8] rounded-xl bg-[#FAF6F0] focus:bg-white outline-none text-sm font-mono font-semibold text-[#2F2419]"
              />
            </div>

            {/* Tombol Lanjut Preview */}
            <button
              type="button"
              onClick={() => setStep('preview')}
              className="w-full inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#C59B4E] to-[#A47D36] hover:from-[#231B13] hover:to-[#231B13] text-white py-3.5 rounded-xl font-bold text-sm shadow-lg transition"
            >
              <Eye size={17} /> Preview {dpStatus === 'unpaid' ? 'Invoice Tagihan DP' : 'Invoice Pelunasan'}
            </button>
          </div>
        )}

        {/* STEP 2: PREVIEW INVOICE A4 & DOWNLOAD PDF */}
        {step === 'preview' && (
          <>
            {/* Toolbar Aksi */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3 bg-white border-b border-[#EFE6D7]">
              <button
                type="button"
                onClick={() => setStep('form')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-[#FAF6F0] hover:bg-[#EFE6D7] text-[#2F2419] border border-[#E8DCC8] transition"
              >
                <ArrowLeft size={14} /> Ubah Status / DP
              </button>

              <button
                type="button"
                onClick={handleDownloadPDF}
                disabled={isDownloading}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-[#C59B4E] to-[#A47D36] hover:from-[#231B13] hover:to-[#231B13] text-white shadow-md disabled:opacity-60 transition"
              >
                {isDownloading ? (
                  <>
                    <Loader2 size={15} className="animate-spin" /> Membuat PDF...
                  </>
                ) : (
                  <>
                    <Download size={15} /> Download PDF (A4)
                  </>
                )}
              </button>
            </div>

            {/* Area Scroll Preview A4 */}
            <div
              ref={previewContainerRef}
              className="flex-1 overflow-y-auto bg-[#E9E2D7] p-3 sm:p-6 flex justify-center"
            >
              <div
                style={{
                  width: `${794 * previewScale}px`,
                  height: `${1123 * previewScale}px`,
                  position: 'relative',
                }}
              >
                {/* KERTAS INVOICE A4 (794px x 1123px @ 96dpi) - PURE HEX INLINE STYLE */}
                <div
                  id="saira-invoice-a4"
                  ref={invoiceSheetRef}
                  style={{
                    width: '794px',
                    height: '1123px',
                    transform: `scale(${previewScale})`,
                    transformOrigin: 'top left',
                    backgroundColor: '#FFFFFF',
                    color: '#2F2419',
                    fontFamily: 'Georgia, "Times New Roman", serif',
                    position: 'relative',
                    boxShadow: '0 20px 50px rgba(35, 27, 19, 0.18)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    boxSizing: 'border-box',
                    overflow: 'hidden',
                  }}
                >
                  {/* Garis Aksen Emas Atas */}
                  <div
                    style={{
                      height: '12px',
                      width: '100%',
                      background: 'linear-gradient(90deg, #231B13 0%, #C59B4E 50%, #A47D36 100%)',
                    }}
                  />

                  {/* KONTEN UTAMA A4 */}
                  <div
                    style={{
                      padding: '40px 48px 32px 48px',
                      flex: 1,
                      display: 'flex',
                      flexDirection: 'column',
                      fontFamily: 'system-ui, -apple-system, sans-serif',
                    }}
                  >
                    {/* HEADER: LOGO & JUDUL INVOICE */}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        borderBottom: '2px solid #E8DCC8',
                        paddingBottom: '24px',
                        marginBottom: '28px',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', maxWidth: '410px' }}>
                        {!logoError && (
                          <img
                            src={LOGO_SRC}
                            alt="Logo Saira Attire"
                            crossOrigin="anonymous"
                            onError={() => setLogoError(true)}
                            style={{
                              width: '76px',
                              height: '76px',
                              objectFit: 'contain',
                              borderRadius: '14px',
                              border: '1px solid #E8DCC8',
                              backgroundColor: '#FAF6F0',
                              padding: '6px',
                            }}
                          />
                        )}
                        <div>
                          <div
                            style={{
                              fontFamily: 'Georgia, serif',
                              fontSize: '26px',
                              fontWeight: 700,
                              letterSpacing: '0.08em',
                              color: '#231B13',
                              lineHeight: 1.15,
                            }}
                          >
                            {BUSINESS_INFO.brandUpper}
                          </div>
                          <div
                            style={{
                              fontSize: '11px',
                              fontWeight: 700,
                              letterSpacing: '0.16em',
                              textTransform: 'uppercase',
                              color: '#A47D36',
                              marginTop: '3px',
                            }}
                          >
                            {BUSINESS_INFO.shortTagline}
                          </div>
                          <div
                            style={{
                              fontSize: '11px',
                              color: '#6B5B4B',
                              marginTop: '6px',
                              lineHeight: 1.45,
                            }}
                          >
                            {BUSINESS_INFO.address}
                            <br />
                            WA: {BUSINESS_INFO.waDisplay} • IG: @saira.attire / @rentbysaira
                          </div>
                        </div>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <div
                          style={{
                            fontFamily: 'Georgia, serif',
                            fontSize: '24px',
                            fontWeight: 700,
                            letterSpacing: '0.08em',
                            color: '#A47D36',
                            lineHeight: 1.1,
                          }}
                        >
                          {calc.invoiceTitle}
                        </div>
                        <div
                          style={{
                            marginTop: '10px',
                            fontSize: '12px',
                            color: '#594735',
                            lineHeight: 1.6,
                          }}
                        >
                          <div>
                            <span style={{ color: '#8C7B68' }}>No. Invoice: </span>
                            <strong style={{ color: '#231B13' }}>{invoiceNumber}</strong>
                          </div>
                          <div>
                            <span style={{ color: '#8C7B68' }}>Tanggal: </span>
                            <strong style={{ color: '#231B13' }}>{issueDate}</strong>
                          </div>
                        </div>
                        <div
                          style={{
                            display: 'inline-block',
                            marginTop: '10px',
                            padding: '4px 12px',
                            borderRadius: '999px',
                            fontSize: '10.5px',
                            fontWeight: 700,
                            letterSpacing: '0.06em',
                            ...calc.badgeStyle,
                          }}
                        >
                          {calc.badgeText}
                        </div>
                      </div>
                    </div>

                    {/* INFO KLIEN & JADWAL SEWA */}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        gap: '24px',
                        marginBottom: '28px',
                      }}
                    >
                      <div
                        style={{
                          flex: 1,
                          backgroundColor: '#FAF6F0',
                          border: '1px solid #E8DCC8',
                          borderRadius: '14px',
                          padding: '16px 20px',
                        }}
                      >
                        <div
                          style={{
                            fontSize: '10px',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.14em',
                            color: '#A47D36',
                            marginBottom: '6px',
                          }}
                        >
                          Ditagihkan Kepada
                        </div>
                        <div
                          style={{
                            fontSize: '16px',
                            fontWeight: 700,
                            color: '#231B13',
                          }}
                        >
                          {booking.name}
                        </div>
                        <div style={{ fontSize: '12px', color: '#594735', marginTop: '4px' }}>
                          WhatsApp: {booking.phone || '-'}
                        </div>
                      </div>

                      <div
                        style={{
                          flex: 1,
                          backgroundColor: '#FAF6F0',
                          border: '1px solid #E8DCC8',
                          borderRadius: '14px',
                          padding: '16px 20px',
                        }}
                      >
                        <div
                          style={{
                            fontSize: '10px',
                            fontWeight: 700,
                            textTransform: 'uppercase',
                            letterSpacing: '0.14em',
                            color: '#A47D36',
                            marginBottom: '6px',
                          }}
                        >
                          Detail Periode Sewa
                        </div>
                        <div style={{ fontSize: '13px', fontWeight: 700, color: '#231B13' }}>
                          {formatTgl(booking.bookingStart)} — {formatTgl(booking.bookingEnd)}
                        </div>
                        <div style={{ fontSize: '12px', color: '#594735', marginTop: '4px' }}>
                          Durasi: <strong>{calc.durationDays} Hari</strong>
                          {calc.extraDays > 0
                            ? ` (3 Hari Standar + ${calc.extraDays} Extra Day)`
                            : ' (Standar 3 Hari)'}
                        </div>
                      </div>
                    </div>

                    {/* TABEL RINCIAN ITEM */}
                    <table
                      style={{
                        width: '100%',
                        borderCollapse: 'collapse',
                        marginBottom: '24px',
                        fontSize: '13px',
                      }}
                    >
                      <thead>
                        <tr style={{ backgroundColor: '#231B13', color: '#DFC38A' }}>
                          <th
                            style={{
                              textAlign: 'left',
                              padding: '12px 16px',
                              fontSize: '11px',
                              textTransform: 'uppercase',
                              letterSpacing: '0.1em',
                              borderTopLeftRadius: '10px',
                            }}
                          >
                            Deskripsi Item
                          </th>
                          <th
                            style={{
                              textAlign: 'center',
                              padding: '12px 12px',
                              fontSize: '11px',
                              textTransform: 'uppercase',
                              letterSpacing: '0.1em',
                              width: '90px',
                            }}
                          >
                            Qty
                          </th>
                          <th
                            style={{
                              textAlign: 'right',
                              padding: '12px 16px',
                              fontSize: '11px',
                              textTransform: 'uppercase',
                              letterSpacing: '0.1em',
                              width: '150px',
                            }}
                          >
                            Harga Satuan
                          </th>
                          <th
                            style={{
                              textAlign: 'right',
                              padding: '12px 16px',
                              fontSize: '11px',
                              textTransform: 'uppercase',
                              letterSpacing: '0.1em',
                              width: '150px',
                              borderTopRightRadius: '10px',
                            }}
                          >
                            Subtotal
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {/* Item Kebaya */}
                        <tr style={{ borderBottom: '1px solid #EFE6D7' }}>
                          <td style={{ padding: '16px' }}>
                            <div style={{ fontWeight: 700, color: '#231B13', fontSize: '14px' }}>
                              Sewa Kebaya — {booking.code} ({calc.product?.name || booking.productName})
                            </div>
                            <div style={{ fontSize: '11.5px', color: '#6B5B4B', marginTop: '4px' }}>
                              {calc.product?.includeText || '1 Set Lengkap Kebaya'} • Paket Standar 3 Hari
                            </div>
                          </td>
                          <td style={{ textAlign: 'center', padding: '16px', color: '#594735' }}>
                            1 Set
                          </td>
                          <td style={{ textAlign: 'right', padding: '16px', color: '#594735' }}>
                            {formatRp(calc.basePrice)}
                          </td>
                          <td
                            style={{
                              textAlign: 'right',
                              padding: '16px',
                              fontWeight: 700,
                              color: '#231B13',
                            }}
                          >
                            {formatRp(calc.basePrice)}
                          </td>
                        </tr>

                        {/* Item Extra Day (Otomatis muncul jika > 3 hari) */}
                        {calc.extraDays > 0 && (
                          <tr style={{ borderBottom: '1px solid #EFE6D7', backgroundColor: '#FFFDF8' }}>
                            <td style={{ padding: '14px 16px' }}>
                              <div style={{ fontWeight: 700, color: '#231B13', fontSize: '13.5px' }}>
                                Tambahan Hari Sewa (Extra Day)
                              </div>
                              <div style={{ fontSize: '11.5px', color: '#8E6825', marginTop: '3px' }}>
                                Tambahan durasi di luar paket standar 3 hari
                              </div>
                            </td>
                            <td style={{ textAlign: 'center', padding: '14px 16px', color: '#594735' }}>
                              {calc.extraDays} Hari
                            </td>
                            <td style={{ textAlign: 'right', padding: '14px 16px', color: '#594735' }}>
                              {formatRp(calc.extraDayPrice)}
                            </td>
                            <td
                              style={{
                                textAlign: 'right',
                                padding: '14px 16px',
                                fontWeight: 700,
                                color: '#231B13',
                              }}
                            >
                              {formatRp(calc.extraDayTotal)}
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>

                    {/* REKENING PEMBAYARAN & RINGKASAN TOTAL */}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: '28px',
                        marginTop: '8px',
                      }}
                    >
                      {/* KIRI: INFO REKENING */}
                      <div style={{ flex: 1 }}>
                        <div
                          style={{
                            backgroundColor: '#FAF6F0',
                            border: '1px solid #DFC9A1',
                            borderRadius: '14px',
                            padding: '16px 20px',
                          }}
                        >
                          <div
                            style={{
                              fontSize: '10px',
                              fontWeight: 700,
                              textTransform: 'uppercase',
                              letterSpacing: '0.14em',
                              color: '#A47D36',
                              marginBottom: '8px',
                            }}
                          >
                            Informasi Pembayaran Resmi
                          </div>
                          <div style={{ fontSize: '14px', fontWeight: 700, color: '#231B13' }}>
                            {BANK_INFO.bank}
                          </div>
                          <div
                            style={{
                              fontSize: '18px',
                              fontWeight: 800,
                              letterSpacing: '0.06em',
                              color: '#8E6825',
                              marginTop: '3px',
                              fontFamily: 'monospace',
                            }}
                          >
                            {BANK_INFO.number}
                          </div>
                          <div
                            style={{
                              fontSize: '12.5px',
                              fontWeight: 700,
                              color: '#2F2419',
                              marginTop: '3px',
                            }}
                          >
                            a.n. {BANK_INFO.holder}
                          </div>
                          <div
                            style={{
                              fontSize: '10.5px',
                              color: '#6B5B4B',
                              marginTop: '8px',
                              lineHeight: 1.45,
                            }}
                          >
                            Pembayaran DP maupun pelunasan hanya melalui rekening resmi di atas.
                          </div>
                        </div>
                      </div>

                      {/* KANAN: RINGKASAN TAGIHAN DP / PELUNASAN */}
                      <div style={{ width: '310px' }}>
                        <div
                          style={{
                            border: '1px solid #E8DCC8',
                            borderRadius: '14px',
                            overflow: 'hidden',
                          }}
                        >
                          {!calc.isDpPaid ? (
                            <>
                              {/* MODE TAGIHAN DP (DP BELUM DIBAYAR) */}
                              <div style={{ padding: '14px 18px', fontSize: '13px', backgroundColor: '#FFFFFF' }}>
                                <div
                                  style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    marginBottom: '10px',
                                    color: '#594735',
                                  }}
                                >
                                  <span>Total Harga Sewa</span>
                                  <strong style={{ color: '#231B13' }}>{formatRp(calc.grandTotal)}</strong>
                                </div>
                                <div
                                  style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    color: '#6B5B4B',
                                  }}
                                >
                                  <span>Sisa Pelunasan Nanti</span>
                                  <strong>{formatRp(calc.remainingAfterDp)}</strong>
                                </div>
                              </div>

                              <div
                                style={{
                                  padding: '14px 18px',
                                  backgroundColor: '#231B13',
                                  color: '#FAF6F0',
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                }}
                              >
                                <span
                                  style={{
                                    fontSize: '11.5px',
                                    fontWeight: 700,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.06em',
                                    color: '#DFC38A',
                                  }}
                                >
                                  Tagihan DP (Bayar)
                                </span>
                                <span style={{ fontSize: '18px', fontWeight: 800 }}>
                                  {formatRp(calc.dpAmount)}
                                </span>
                              </div>
                            </>
                          ) : (
                            <>
                              {/* MODE INVOICE PELUNASAN (DP SUDAH DIBAYAR) */}
                              <div style={{ padding: '14px 18px', fontSize: '13px', backgroundColor: '#FFFFFF' }}>
                                <div
                                  style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    marginBottom: '10px',
                                    color: '#594735',
                                  }}
                                >
                                  <span>Total Harga Sewa</span>
                                  <strong style={{ color: '#231B13' }}>{formatRp(calc.grandTotal)}</strong>
                                </div>
                                <div
                                  style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    color: '#047857',
                                  }}
                                >
                                  <span>DP Sudah Dibayar</span>
                                  <strong>- {formatRp(calc.dpAmount)}</strong>
                                </div>
                              </div>

                              <div
                                style={{
                                  padding: '14px 18px',
                                  backgroundColor: '#231B13',
                                  color: '#FAF6F0',
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                }}
                              >
                                <span
                                  style={{
                                    fontSize: '11.5px',
                                    fontWeight: 700,
                                    textTransform: 'uppercase',
                                    letterSpacing: '0.06em',
                                    color: '#DFC38A',
                                  }}
                                >
                                  Sisa Pelunasan
                                </span>
                                <span style={{ fontSize: '18px', fontWeight: 800 }}>
                                  {formatRp(calc.remainingAfterDp)}
                                </span>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* SYARAT SINGKAT */}
                    <div
                      style={{
                        marginTop: 'auto',
                        paddingTop: '24px',
                        borderTop: '1px solid #EFE6D7',
                        fontSize: '11px',
                        color: '#6B5B4B',
                        lineHeight: 1.6,
                      }}
                    >
                      <div
                        style={{
                          fontWeight: 700,
                          color: '#231B13',
                          marginBottom: '4px',
                          textTransform: 'uppercase',
                          letterSpacing: '0.08em',
                          fontSize: '10px',
                        }}
                      >
                        Ketentuan Singkat Sewa
                      </div>
                      • Pelunasan wajib dilakukan maksimal H-3 sebelum hari pemakaian.
                      <br />
                      • Pembatalan (Cancel) mengakibatkan DP hangus + wajib membayar 30% dari harga sewa.
                      <br />
                      • Kebaya tidak perlu dicuci sendiri, tidak boleh dipeniti, dan tidak boleh disetrika.
                      <br />• Keterlambatan pengembalian dikenakan denda Rp 50.000/hari.
                    </div>
                  </div>

                  {/* FOOTER BAR BAWAH */}
                  <div
                    style={{
                      backgroundColor: '#FAF6F0',
                      borderTop: '1px solid #E8DCC8',
                      padding: '16px 48px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: '11px',
                      color: '#8E6825',
                      fontFamily: 'system-ui, -apple-system, sans-serif',
                    }}
                  >
                    <span style={{ fontWeight: 700 }}>
                      Terima kasih telah mempercayakan momen istimewa Anda bersama {BUSINESS_INFO.brand}.
                    </span>
                    <span style={{ color: '#594735', fontWeight: 600 }}>{WEBSITE_URL}</span>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}