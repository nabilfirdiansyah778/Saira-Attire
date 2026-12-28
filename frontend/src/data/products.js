export const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbzs30ST98exZYnmWqjteGrl7-SBdS1yjJqpEyZwFhctapCTTru51vMnazV8sjB5oaCh/exec";

export const isApiConfigured = () =>
  typeof WEB_APP_URL === "string" &&
  WEB_APP_URL.trim().startsWith("https://script.google.com/");

export const BUSINESS_INFO = {
  brand: "Saira Attire",
  brandUpper: "SAIRA ATTIRE",
  tagline:
    "Penyedia persewaan busana dan layanan makeup untuk berbagai momen istimewa, mulai dari wisuda, lamaran, bridesmaid hingga wedding. Menghadirkan koleksi kebaya dan attire yang elegan serta layanan makeup profesional dengan hasil yang flawless dan glam look.",
  shortTagline: "Kebaya Rental & Professional Makeup",
  waNumber: "6285745109406",
  waDisplay: "+62 857-4510-9406",
  address:
    "Jl. Kumala Timur No. 18, Graha Bunder Asri, Kembangan, Kebomas, Gresik",
  mapsUrl: "https://maps.app.goo.gl/bAo2nJxm9Byzh7g37?g_st=iw",
  socials: [
    { label: "@saira.attire", url: "https://instagram.com/saira.attire" },
    { label: "@rentbysaira", url: "https://instagram.com/rentbysaira" },
    { label: "@sairaa.mua", url: "https://instagram.com/sairaa.mua" },
  ],
  extraDayPrice: 50000,
  extraDayDisplay: "Rp 50.000 / hari",
};

const formatRupiah = (angka) => "Rp " + angka.toLocaleString("id-ID");

const INCLUDE_WITH_SELENDANG = [
  "Kebaya",
  "Rok Songket",
  "Selendang",
  "Hijab Paris Premium",
];

const INCLUDE_WITHOUT_SELENDANG = [
  "Kebaya",
  "Rok Songket",
  "Hijab Paris Premium",
];

const makeProduct = ({ code, color, price, hasSelendang }) => {
  const includeItems = hasSelendang
    ? INCLUDE_WITH_SELENDANG
    : INCLUDE_WITHOUT_SELENDANG;

  return {
    code,
    name: `Kebaya ${color}`,
    color,
    hasSelendang,
    priceNumber: price,
    priceStart: formatRupiah(price),
    includeItems,
    includeText: `1 Set: ${includeItems.join(", ")}`,
    image: `/kebaya/${code}.webp`,
    description:
      "Masa sewa standar 3 hari (H-1 Pengambilan, Hari H Pemakaian, H+1 Pengembalian). Tersedia opsi Extra Day Rp 50.000/hari (harap konfirmasi ke Admin via WhatsApp).",
  };
};

// Urut SA-1 sampai SA-10. Tanpa selendang: SA-2, SA-4, SA-9, SA-10
const rawProducts = [
  makeProduct({ code: "SA-1", color: "Pink", price: 420000, hasSelendang: true }),
  makeProduct({ code: "SA-2", color: "Emerald Green", price: 410000, hasSelendang: false }),
  makeProduct({ code: "SA-3", color: "Teracota", price: 410000, hasSelendang: true }),
  makeProduct({ code: "SA-4", color: "Maroon", price: 400000, hasSelendang: false }),
  makeProduct({ code: "SA-5", color: "Blue Denim", price: 400000, hasSelendang: true }),
  makeProduct({ code: "SA-6", color: "Mahogany", price: 390000, hasSelendang: true }),
  makeProduct({ code: "SA-7", color: "Ice Blue", price: 390000, hasSelendang: true }),
  makeProduct({ code: "SA-8", color: "Navy", price: 390000, hasSelendang: true }),
  makeProduct({ code: "SA-9", color: "Navy", price: 400000, hasSelendang: false }),
  makeProduct({ code: "SA-10", color: "Hijau Botol", price: 420000, hasSelendang: false }),
];

export const kebayaList = rawProducts;

export const kebayaData = rawProducts.reduce((acc, item) => {
  acc[item.code] = item;
  return acc;
}, {});