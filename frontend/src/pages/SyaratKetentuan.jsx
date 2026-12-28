import {
  FileText,
  CalendarClock,
  Truck,
  AlertTriangle,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  CalendarDays,
  CheckCircle2,
  XCircle,
  MapPin,
  Phone,
  MessageCircle,
} from 'lucide-react';
import { BUSINESS_INFO } from '../data/products';

const bookingRules = [
  'Mengisi Form Sewa yang diberikan oleh Admin.',
  'Booking wajib DP Rp 100.000 (kebaya lamaran/wisuda) atau minimal DP Rp 500.000 (kebaya wedding).',
  'Wajib meninggalkan/melampirkan KTP atau SIM. Untuk customer luar kota melampirkan foto diri beserta KTP (akan dihapus setelah masa sewa selesai).',
  'Pelunasan wajib dilakukan maksimal H-3 sebelum hari H.',
  'Pembayaran DP maupun pelunasan hanya melalui rekening resmi owner. Selain itu adalah penipuan.',
  'CANCEL = DP HANGUS + wajib membayar 30% dari harga sewa.',
  'Khusus customer luar daerah Gresik wajib membayar deposit jaminan sebesar Rp 300.000 (kebaya lamaran/wisuda) atau Rp 700.000 (kebaya wedding). Deposit dikembalikan maksimal 2x24 jam setelah kebaya kembali dan dicek dalam kondisi tanpa kerusakan.',
];

const visitFittingRules = [
  'Visit ke galeri wajib By Appointment. Jika ada kebaya atau attire yang cocok, customer dapat melakukan fix booking (membayar DP). Customer luar Gresik yang belum bisa visit dapat melihat katalog kebaya terlebih dahulu.',
  'Setelah fix booking (membayar DP), customer bisa melakukan fitting awal di hari pembayaran DP. Maksimal coba 3 item (kebaya lamaran/wisuda) dan maksimal coba 2 item (kebaya wedding).',
  'Setelah fitting awal, customer dapat menjadwalkan fitting akhir maksimal H-7 acara (wajib appointment terlebih dahulu).',
  'Saat fitting, customer diwajibkan memakai manset (untuk penyewa hijab) atau tanktop (untuk penyewa non-hijab) serta legging.',
  'Tersedia layanan resize (Downsize, no Upsize) sesuai ukuran customer.',
  'Wajib datang tepat waktu. Toleransi keterlambatan 15 menit dan wajib konfirmasi terlebih dahulu; tanpa konfirmasi wajib reschedule di hari lain.',
];

const luarKotaRules = [
  {
    title: '1. Identitas Penyewa',
    desc: 'Penyewa wajib mengirimkan foto KTP yang masih berlaku sebagai identitas dan data administrasi penyewaan.',
  },
  {
    title: '2. Deposit Jaminan',
    points: [
      'Wajib membayar deposit di luar biaya sewa: Rp 300.000 (kebaya lamaran/wisuda) atau Rp 700.000 (kebaya wedding).',
      'Deposit tidak dapat digunakan sebagai pengganti biaya sewa.',
      'Deposit dikembalikan maksimal 2x24 jam setelah busana diterima kembali dan selesai dicek kondisinya.',
      'Jika terdapat kerusakan, kehilangan, atau kekurangan aksesori, biaya perbaikan/penggantian dipotong dari deposit sesuai tingkat kerugian.',
      'Jika biaya kerugian melebihi nominal deposit, penyewa wajib melunasi selisihnya.',
    ],
  },
  {
    title: '3. Pengambilan & Pengembalian',
    desc: 'Seluruh proses pengambilan dan pengembalian busana menjadi tanggung jawab penyewa, bukan tanggung jawab Saira Attire / Rent by Saira.',
  },
  {
    title: '4. Ketentuan Pengiriman',
    desc: 'Jika menggunakan jasa ekspedisi, penyewa wajib menggunakan salah satu layanan: GoSend, GrabExpress, atau SPX / Shopee Delivery. Seluruh biaya pengiriman ditanggung oleh penyewa.',
  },
  {
    title: '5. Kondisi Busana',
    desc: 'Penyewa wajib menjaga busana beserta seluruh aksesori agar tetap dalam kondisi baik seperti saat diterima. Segala bentuk kerusakan atau kehilangan selama masa sewa menjadi tanggung jawab penyewa.',
  },
  {
    title: '6. Keterlambatan Pengembalian',
    desc: 'Pengembalian wajib sesuai tanggal dan waktu yang disepakati. Keterlambatan dikenakan denda sesuai ketentuan Saira Attire.',
  },
  {
    title: '7. Persetujuan',
    desc: 'Dengan melakukan transaksi penyewaan, penyewa dianggap telah membaca, memahami, dan menyetujui seluruh syarat dan ketentuan yang berlaku.',
  },
];

const lateRules = [
  'Terlambat pengembalian dikenakan denda Rp 50.000/hari. Jika saat pengembalian ada item yang tertinggal (tidak lengkap), wajib segera dikembalikan dan denda keterlambatan tetap terhitung sampai item tersebut diterima di alamat Saira Attire (Rent by Saira).',
  'Jika item yang tertinggal tidak dikirim ke alamat Saira Attire (dinyatakan hilang), penyewa wajib mengganti sebesar harga custom kebaya baru serta uang deposit (khusus customer luar Gresik) hangus / tidak dikembalikan.',
];

const rescheduleRules = [
  'Reschedule hanya dapat dilakukan 1x selama kebaya masih available di tanggal baru. Jika kebaya sudah terbooked, penyewa dapat memilih kebaya lain yang masih available.',
  'Reschedule wajib diinfokan maksimal H-2 minggu (jika mendadak, wajib ganti item lain yang masih available).',
  'Pembatalan sewa mengakibatkan DP hangus dan penyewa wajib membayar 30% dari harga sewa.',
];

const damageRules = [
  'Kerusakan ringan (payet melonggar/lepas, kancing lepas, resleting rusak): penyewa wajib mengganti biaya perbaikan.',
  'Kerusakan berat (kebaya hilang, sobek, kain berbulu, terkena noda permanen): penyewa wajib mengganti biaya sebesar harga pembelian kebaya baru atau harga custom baru kebaya tersebut.',
];

const careRules = [
  { title: 'Tidak Boleh Dipeniti', desc: 'Dilarang menusuk kain kebaya dengan peniti atau jarum pentul.' },
  { title: 'Lepas Perhiasan', desc: 'Saat memakai & melepas kebaya wajib melepas perhiasan agar tidak tersangkut.' },
  { title: 'Tidak Boleh Disetrika', desc: 'Kebaya dilarang disetrika. Hijab & rok boleh disetrika dengan suhu rendah.' },
  { title: 'Tidak Boleh Dicuci Sendiri', desc: 'Setelah dipakai cukup lipat dengan rapi, tidak perlu dicuci.' },
  { title: 'Tidak Boleh Diresize Sendiri', desc: 'Dilarang mengubah jahitan atau memotong ukuran kebaya sendiri.' },
];

export default function SyaratKetentuan() {
  return (
    <div className="w-full min-h-screen bg-[#FAF6F0] py-10 sm:py-14 px-3 sm:px-4">
      <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8">
        {/* HEADER */}
        <div className="text-center">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#F5EFE6] border border-[#E5D5B7] text-[11px] font-bold uppercase tracking-[0.2em] text-[#A47D36] mb-3">
            <Sparkles size={12} /> {BUSINESS_INFO.brand}
          </span>
          <h1 className="text-2xl sm:text-5xl font-serif text-[#2F2419] mb-2">
            Syarat & Ketentuan Sewa
          </h1>
          <p className="text-xs sm:text-base text-[#6B5B4B] max-w-xl mx-auto">
            Mohon dibaca dengan teliti sebelum melakukan pemesanan di Saira Attire (Rent by Saira).
          </p>
        </div>

        {/* 1. PERIODE SEWA & EXTRA DAY */}
        <section className="bg-gradient-to-br from-[#231B13] to-[#3E2F20] text-[#FAF6F0] rounded-3xl p-5 sm:p-8 shadow-xl border border-[#C59B4E]/40">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-[#C59B4E]/20 text-[#DFC38A] flex items-center justify-center shrink-0">
              <CalendarDays size={20} />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#DFC38A]">
                Periode Sewa Standar
              </p>
              <h2 className="text-xl sm:text-2xl font-serif font-bold">
                Masa Sewa 3 Hari & Ketentuan Extra Day
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
            <div className="bg-white/10 border border-white/15 rounded-2xl p-4">
              <p className="text-[10px] uppercase font-bold tracking-widest text-[#DFC38A]">Hari 1 (Contoh: Tgl 9)</p>
              <p className="font-serif text-lg font-bold mt-1">Pengambilan Kebaya</p>
            </div>
            <div className="bg-white/10 border border-white/15 rounded-2xl p-4">
              <p className="text-[10px] uppercase font-bold tracking-widest text-[#DFC38A]">Hari 2 (Contoh: Tgl 10)</p>
              <p className="font-serif text-lg font-bold mt-1">Pemakaian Kebaya</p>
            </div>
            <div className="bg-white/10 border border-white/15 rounded-2xl p-4">
              <p className="text-[10px] uppercase font-bold tracking-widest text-[#DFC38A]">Hari 3 (Contoh: Tgl 11)</p>
              <p className="font-serif text-lg font-bold mt-1">Pengembalian Kebaya</p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-[#E7D4B1] bg-black/25 border border-[#C59B4E]/30 rounded-xl px-4 py-3">
            <strong>Extra Day Rp 50.000/hari.</strong> Jika ingin menambah durasi sewa di luar 3 hari standar, harap konfirmasi langsung ke Admin via WhatsApp agar jadwal dapat disesuaikan.
          </p>
        </section>

        {/* 2. BOOKING & VISIT FITTING */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Booking */}
          <section className="bg-white p-5 sm:p-7 rounded-3xl border border-[#E8DCC8] shadow-sm">
            <div className="flex items-center gap-3 pb-3.5 mb-4 border-b border-[#F3EBDC]">
              <div className="w-10 h-10 rounded-xl bg-[#F5EFE6] text-[#A47D36] flex items-center justify-center shrink-0">
                <FileText size={19} />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#A47D36]">Bagian 01</span>
                <h2 className="text-lg sm:text-xl font-serif font-bold text-[#2F2419]">Syarat Booking</h2>
              </div>
            </div>
            <ol className="space-y-2.5 text-xs sm:text-sm text-[#4F4032]">
              {bookingRules.map((rule, idx) => (
                <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                  <span className="w-5 h-5 rounded-full bg-[#F5EFE6] text-[#8E6825] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{rule}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* Visit & Fitting */}
          <section className="bg-white p-5 sm:p-7 rounded-3xl border border-[#E8DCC8] shadow-sm">
            <div className="flex items-center gap-3 pb-3.5 mb-4 border-b border-[#F3EBDC]">
              <div className="w-10 h-10 rounded-xl bg-[#F5EFE6] text-[#A47D36] flex items-center justify-center shrink-0">
                <CalendarClock size={19} />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#A47D36]">Bagian 02</span>
                <h2 className="text-lg sm:text-xl font-serif font-bold text-[#2F2419]">Visit & Fitting</h2>
              </div>
            </div>
            <ol className="space-y-2.5 text-xs sm:text-sm text-[#4F4032]">
              {visitFittingRules.map((rule, idx) => (
                <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                  <span className="w-5 h-5 rounded-full bg-[#F5EFE6] text-[#8E6825] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span>{rule}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* 3. SYARAT & KETENTUAN SEWA LUAR KOTA */}
        <section className="bg-white p-5 sm:p-7 rounded-3xl border border-[#E8DCC8] shadow-sm">
          <div className="flex items-center gap-3 pb-4 mb-5 border-b border-[#F3EBDC]">
            <div className="w-10 h-10 rounded-xl bg-[#F5EFE6] text-[#A47D36] flex items-center justify-center shrink-0">
              <Truck size={19} />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-[#A47D36]">Bagian 03</span>
              <h2 className="text-lg sm:text-2xl font-serif font-bold text-[#2F2419]">
                Syarat & Ketentuan Sewa Luar Kota (Luar Wilayah Gresik)
              </h2>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {luarKotaRules.map((item, idx) => (
              <div
                key={idx}
                className={`p-4 rounded-2xl bg-[#FAF6F0] border border-[#EFE6D7] ${
                  item.points ? 'md:col-span-2' : ''
                }`}
              >
                <h3 className="font-bold text-sm text-[#2F2419] mb-1.5">{item.title}</h3>
                {item.desc && (
                  <p className="text-xs sm:text-sm text-[#594735] leading-relaxed">{item.desc}</p>
                )}
                {item.points && (
                  <ul className="space-y-1.5 text-xs sm:text-sm text-[#594735] mt-1">
                    {item.points.map((pt, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <CheckCircle2 size={14} className="text-[#C59B4E] shrink-0 mt-0.5" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 4. KETERLAMBATAN, RESCHEDULE & KERUSAKAN */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Keterlambatan */}
          <section className="bg-white p-5 sm:p-7 rounded-3xl border border-[#E8DCC8] shadow-sm">
            <div className="flex items-center gap-3 pb-3.5 mb-4 border-b border-[#F3EBDC]">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                <AlertTriangle size={19} />
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-amber-700">Bagian 04</span>
                <h2 className="text-lg sm:text-xl font-serif font-bold text-[#2F2419]">
                  Keterlambatan Pengembalian
                </h2>
              </div>
            </div>
            <ul className="space-y-3 text-xs sm:text-sm text-[#4F4032]">
              {lateRules.map((pt, idx) => (
                <li key={idx} className="flex items-start gap-2.5 leading-relaxed">
                  <ShieldAlert size={16} className="text-amber-600 shrink-0 mt-0.5" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Reschedule & Kerusakan */}
          <section className="bg-white p-5 sm:p-7 rounded-3xl border border-[#E8DCC8] shadow-sm space-y-5">
            <div>
              <div className="flex items-center gap-3 pb-3 mb-3 border-b border-[#F3EBDC]">
                <div className="w-10 h-10 rounded-xl bg-[#F5EFE6] text-[#A47D36] flex items-center justify-center shrink-0">
                  <RotateCcw size={19} />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#A47D36]">Bagian 05</span>
                  <h2 className="text-lg sm:text-xl font-serif font-bold text-[#2F2419]">
                    Reschedule & Pembatalan
                  </h2>
                </div>
              </div>
              <ul className="space-y-2 text-xs sm:text-sm text-[#4F4032]">
                {rescheduleRules.map((pt, idx) => (
                  <li key={idx} className="flex items-start gap-2 leading-relaxed">
                    <CheckCircle2 size={15} className="text-[#C59B4E] shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-3 border-t border-[#F3EBDC]">
              <h3 className="font-serif font-bold text-base sm:text-lg text-[#2F2419] mb-2">
                Ketentuan Kerusakan
              </h3>
              <ul className="space-y-2 text-xs sm:text-sm text-[#4F4032]">
                {damageRules.map((pt, idx) => (
                  <li key={idx} className="flex items-start gap-2 leading-relaxed">
                    <ShieldAlert size={15} className="text-rose-600 shrink-0 mt-0.5" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>

        {/* 5. PERATURAN PEMAKAIAN KEBAYA */}
        <section className="bg-[#F5EFE6] p-5 sm:p-7 rounded-3xl border border-[#E5D5B7]">
          <div className="text-center mb-5">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#A47D36]">
              Wajib Diperhatikan
            </span>
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#2F2419] mt-0.5">
              Peraturan Pemakaian Kebaya Saira Attire
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {careRules.map((item, idx) => (
              <div
                key={idx}
                className="bg-white p-4 rounded-2xl border border-[#E8DCC8] flex flex-col gap-1.5"
              >
                <XCircle size={18} className="text-rose-600" />
                <h3 className="font-bold text-xs sm:text-sm text-[#2F2419]">{item.title}</h3>
                <p className="text-[11px] sm:text-xs text-[#6B5B4B] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* LOKASI & CTA */}
        <div className="bg-white border border-[#E8DCC8] rounded-3xl p-5 sm:p-7 text-center space-y-4">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-6 text-xs sm:text-sm text-[#594735]">
            <a
              href={BUSINESS_INFO.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold hover:text-[#A47D36] transition"
            >
              <MapPin size={15} className="text-[#C59B4E] shrink-0" /> {BUSINESS_INFO.address}
            </a>
            <a
              href={`https://wa.me/${BUSINESS_INFO.waNumber}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold hover:text-[#A47D36] transition"
            >
              <Phone size={15} className="text-[#C59B4E] shrink-0" /> {BUSINESS_INFO.waDisplay}
            </a>
          </div>
          <div>
            <a
              href={`https://wa.me/${BUSINESS_INFO.waNumber}?text=Halo%20Admin%20Saira%20Attire,%20saya%20sudah%20membaca%20S%26K%20dan%20ingin%20melakukan%20booking`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-gradient-to-r from-[#C59B4E] to-[#A47D36] hover:from-[#231B13] hover:to-[#231B13] text-white font-bold text-sm px-7 py-3.5 rounded-full shadow-lg transition"
            >
              <MessageCircle size={18} /> Saya Paham, Lanjut Chat Admin
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}