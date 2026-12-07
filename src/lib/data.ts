// Content for the Optika One concept site. Contact details are placeholders until the client confirms them.

export const CONTACT = {
  phone: "+355 69 20 40 600",
  phoneHref: "+355692040600",
  email: "info@optikaone.al",
  street: "Rr. Myslym Shyri 24",
  city: "Tiranë 1001",
  // WhatsApp that receives booking requests and messages (digits only, with country code)
  whatsapp: "355682348060",
};

export const waLink = (text: string) => `https://wa.me/${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`;
export const WA_HELLO = "Përshëndetje Optika One! Kam një pyetje:";

export const HERO_LINES = [
  { text: "SHIKO", size: 138.7, ls: 0.03, top: 150, blur: 0, acuity: "20/200" },
  { text: "QARTË", size: 102.2, ls: 0.03, top: 318, blur: 0, acuity: "20/100" },
  { text: "ME SYZE", size: 75.92, ls: 0.03, top: 443, blur: 0.6, acuity: "20/70" },
  { text: "QË TË RRINË", size: 56.94, ls: 0.08, top: 539, blur: 1.3, acuity: "20/50" },
  { text: "VËRTET MIRË", size: 42.34, ls: 0.08, top: 612, blur: 2.0, acuity: "20/40" },
  { text: "KONTROLL SHIKIMI ÇDO DITË", size: 29.2, ls: 0.08, top: 668, blur: 2.5, acuity: "20/30" },
  { text: "NËSE E LEXON KËTË, PRAPË EJA NJË HERË", size: 20.44, ls: 0.08, top: 709, blur: 2.6, acuity: "20/20" },
];

export const LOOKBOOK = [
  { img: "/images/foto/lookbook_01.webp", name: "Rrumbullakë argjendi", price: "€140", acuity: "20/20", alt: "Grua e qeshur me syze të rrumbullakëta me skelet metalik" },
  { img: "/images/foto/lookbook_02.webp", name: "Katrore kristal", price: "€120", acuity: "20/40", alt: "Djalë me syze katrore me kornizë transparente" },
  { img: "/images/foto/lookbook_03.webp", name: "Rrumbullakë ari rozë", price: "€150", acuity: "20/30", alt: "Grua jashtë në diell me syze të rrumbullakëta ari rozë" },
];

export const FACES = [
  { id: "ovale", label: "Ovale", count: 18 },
  { id: "rrumbullaket", label: "E rrumbullakët", count: 12 },
  { id: "katrore", label: "Katrore", count: 11 },
  { id: "trekendore", label: "Trekëndore", count: 7 },
] as const;

export const TINTS = [
  { id: "clear", label: "Transparente", dot: "#ffffff" },
  { id: "sun", label: "Dielli", dot: "#5a4030" },
  { id: "blue", label: "Anti-dritë blu", dot: "#c7d2ff" },
  { id: "photo", label: "Fotokromatike", dot: "#8b8f98" },
] as const;

export const MODELS = [
  {
    file: "pilot",
    num: "03",
    name: "Pilot Titan",
    match: 92,
    weight: "14 g",
    size: "58–14–140",
    material: "Titan",
    colorName: "Ari",
    swatches: ["#D4AF6A", "#BFC3C8", "#1A1A1A", "#8C5A35"],
    price: 180,
    angle: 90,
    tip: "Fytyra ovale mban pothuajse çdo formë. Për më shumë karakter, provo një pilot ose katrore.",
  },
  {
    file: "katrore",
    num: "11",
    name: "Katrore Acetat",
    match: 89,
    weight: "22 g",
    size: "54–18–145",
    material: "Acetat",
    colorName: "E zezë",
    swatches: ["#141414", "#6B3E22", "#C9CDD2", "#1F2E4A"],
    price: 120,
    angle: 50,
    tip: "Linjat e drejta i japin strukturë fytyrës së rrumbullakët. Zgjidh një kornizë pak më të gjerë se mollëzat.",
  },
  {
    file: "round",
    num: "24",
    name: "Rrumbullakë Ari",
    match: 90,
    weight: "16 g",
    size: "49–21–145",
    material: "Metal",
    colorName: "Ari rozë",
    swatches: ["#D9A08A", "#D4AF6A", "#BFC3C8", "#4A4C52"],
    price: 140,
    angle: 130,
    tip: "Format e rrumbullakëta zbusin këndet e nofullës. Metali i hollë e mban pamjen të lehtë.",
  },
  {
    file: "cateye",
    num: "37",
    name: "Cat-eye Havana",
    match: 94,
    weight: "20 g",
    size: "52–17–140",
    material: "Acetat",
    colorName: "Havana",
    swatches: ["#7A4520", "#141414", "#6E1F2B", "#E8C4C0"],
    price: 130,
    angle: 160,
    tip: "Kur balli është më i ngushtë, cat-eye ngre vështrimin lart dhe e balancon fytyrën.",
  },
];

export const REVIEWS = [
  { text: "Më bënë kontrollin pa pritur fare. Syzet ishin gati në dy ditë, siç më thanë.", name: "Elira M." },
  { text: "Kisha vite pa bërë kontroll. Më shpjeguan gjithçka qetë, pa më shtyrë të blej gjë.", name: "Gentian H." },
  { text: "Mora syze për vajzën. Korniza ka rënë disa herë dhe është ende si e re.", name: "Mirela D." },
  { text: "Lentet e kontaktit m'i provuan aty për aty. Shërbim shumë korrekt.", name: "Arben K." },
  { text: "Më ndihmuan të zgjidhja kornizën sipas fytyrës. Vetë s'do e kisha marrë këtë model, por tani s'e ndërroj.", name: "Klea S.", featured: true },
  { text: "Ma rregulluan kornizën falas në pesë minuta, edhe pse s'e kisha blerë aty.", name: "Sokol B." },
  { text: "Bëra kontrollin në mëngjes dhe syzet i mora të nesërmen pasdite.", name: "Dritan L." },
  { text: "Gjyshes i bënë kontrollin me shumë durim. I shpjeguan çdo gjë dy herë, pa problem.", name: "Ermira T." },
  { text: "Çmimet të qarta që në fillim, pa surpriza në fund.", name: "Ana P." },
];

export const SERVICES = [
  { id: "kontroll", label: "Kontroll shikimi", meta: "20 min · falas me syze", duration: "20 minuta", icon: "eye" },
  { id: "lente", label: "Lente kontakti", meta: "30 min · €15", duration: "30 minuta", icon: "lens" },
  { id: "rregullim", label: "Rregullim kornize", meta: "10 min · falas", duration: "10 minuta", icon: "tool" },
  { id: "dielli", label: "Syze dielli me numër", meta: "15 min · konsultë", duration: "15 minuta", icon: "sun" },
] as const;

export const DAYS = [
  { short: "HË", long: "E hënë", n: 7, open: true, busy: false },
  { short: "MA", long: "E martë", n: 8, open: true, busy: false },
  { short: "ME", long: "E mërkurë", n: 9, open: true, busy: true },
  { short: "EN", long: "E enjte", n: 10, open: true, busy: false },
  { short: "PR", long: "E premte", n: 11, open: true, busy: false },
  { short: "SH", long: "E shtunë", n: 12, open: true, busy: false },
  { short: "DI", long: "E diel", n: 13, open: false, busy: false },
];

export const TIMES = [
  { t: "09:00", free: true },
  { t: "09:30", free: false },
  { t: "10:00", free: true },
  { t: "10:30", free: true },
  { t: "11:00", free: false },
  { t: "12:00", free: true },
  { t: "16:00", free: true },
  { t: "17:30", free: true },
  { t: "18:30", free: false },
];
