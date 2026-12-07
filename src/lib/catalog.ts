// The shop's frames. Static for the demo: a real shop edits this list (or, later, a small admin panel feeds it).

export type Shape = "pilot" | "katrore" | "rrumbullake" | "cat-eye" | "drejtkendeshe" | "gjashtekendeshe" | "pa-skelet";
export type Kind = "optike" | "dielli";
export type For = "femra" | "meshkuj" | "unisex" | "femije";
export type Face = "ovale" | "rrumbullaket" | "katrore" | "trekendore";

export type Product = {
  slug: string;
  name: string;
  code: string;
  shape: Shape;
  kind: Kind;
  for: For;
  material: string;
  price: number;
  oldPrice?: number;
  img: string;
  /** model has photos for every lens tint (images/syze/<tints>_<tint>.webp) */
  tints?: string;
  life?: { img: string; alt: string };
  colors: { name: string; hex: string }[];
  size: [number, number, number]; // lens – bridge – temple, mm
  weight: number; // grams
  faces: Face[];
  badge?: "E re" | "Më e shitura" | "Ofertë";
  blurb: string;
  notes: string[];
};

export const SHAPES: Record<Shape, string> = {
  pilot: "Pilot",
  katrore: "Katrore",
  rrumbullake: "Rrumbullakë",
  "cat-eye": "Cat-eye",
  drejtkendeshe: "Drejtkëndëshe",
  gjashtekendeshe: "Gjashtëkëndëshe",
  "pa-skelet": "Pa skelet",
};

export const FOR_LABEL: Record<For, string> = { femra: "Femra", meshkuj: "Meshkuj", unisex: "Unisex", femije: "Fëmijë" };

export const FACE_LABEL: Record<Face, string> = {
  ovale: "Ovale",
  rrumbullaket: "E rrumbullakët",
  katrore: "Katrore",
  trekendore: "Trekëndore",
};

/** Lens upgrades, priced on top of the frame. */
export const LENSES = [
  { id: "standard", label: "Lente standarde", note: "Anti-reflektim, të përfshira në çmim", add: 0, tint: "clear" },
  { id: "blue", label: "Anti-dritë blu", note: "Për ekranet, pak më pak lodhje në mbrëmje", add: 25, tint: "blue" },
  { id: "photo", label: "Fotokromatike", note: "Errësohen vetë në diell, çelen brenda", add: 45, tint: "photo" },
  { id: "sun", label: "Dielli me numër", note: "Ngjyrë kafe ose gri, me recetën tënde", add: 35, tint: "sun" },
] as const;

export const PRODUCTS: Product[] = [
  {
    slug: "pilot-titan",
    name: "Pilot Titan",
    code: "OO-03",
    shape: "pilot",
    kind: "optike",
    for: "unisex",
    material: "Titan",
    price: 180,
    img: "/images/syze/pilot_clear.webp",
    tints: "pilot",
    colors: [
      { name: "Ari", hex: "#D4AF6A" },
      { name: "Argjend", hex: "#BFC3C8" },
      { name: "E zezë", hex: "#1A1A1A" },
      { name: "Bronz", hex: "#8C5A35" },
    ],
    size: [58, 14, 140],
    weight: 14,
    faces: ["ovale", "katrore", "trekendore"],
    badge: "Më e shitura",
    blurb: "Klasikja që s'del nga moda, në titan të lehtë që nuk ndryshket. Bëhet edhe me lente dielli me numër.",
    notes: ["Titan, nuk shkakton alergji", "Mbajtëse hundësh të rregullueshme", "Krahë me sustë"],
  },
  {
    slug: "katrore-acetat",
    name: "Katrore Acetat",
    code: "OO-11",
    shape: "katrore",
    kind: "optike",
    for: "unisex",
    material: "Acetat",
    price: 120,
    img: "/images/syze/katrore_clear.webp",
    tints: "katrore",
    life: { img: "/images/foto/lookbook_02.webp", alt: "Djalë me syze katrore" },
    colors: [
      { name: "E zezë", hex: "#141414" },
      { name: "Kafe", hex: "#6B3E22" },
      { name: "Kristal", hex: "#C9CDD2" },
      { name: "Blu nate", hex: "#1F2E4A" },
    ],
    size: [54, 18, 145],
    weight: 22,
    faces: ["rrumbullaket", "ovale"],
    blurb: "Linja të drejta që i japin strukturë fytyrës. Acetati italian mban ngjyrën vite me radhë.",
    notes: ["Acetat italian, i lëmuar me dorë", "Menteshë me 5 nyje", "Pranon lente të trasha"],
  },
  {
    slug: "rrumbullake-ari",
    name: "Rrumbullakë Ari",
    code: "OO-24",
    shape: "rrumbullake",
    kind: "optike",
    for: "femra",
    material: "Metal",
    price: 140,
    img: "/images/syze/round_clear.webp",
    tints: "round",
    life: { img: "/images/foto/lookbook_03.webp", alt: "Grua me syze të rrumbullakëta ari rozë" },
    colors: [
      { name: "Ari rozë", hex: "#D9A08A" },
      { name: "Ari", hex: "#D4AF6A" },
      { name: "Argjend", hex: "#BFC3C8" },
      { name: "Grafit", hex: "#4A4C52" },
    ],
    size: [49, 21, 145],
    weight: 16,
    faces: ["katrore", "trekendore"],
    blurb: "Forma e rrumbullakët zbut këndet e fytyrës. Metali i hollë e mban pamjen të lehtë, si pa syze.",
    notes: ["Metal i hollë 1.2 mm", "Mbajtëse hundësh silikoni", "Shkon me lente dielli"],
  },
  {
    slug: "cat-eye-havana",
    name: "Cat-eye Havana",
    code: "OO-37",
    shape: "cat-eye",
    kind: "optike",
    for: "femra",
    material: "Acetat",
    price: 130,
    img: "/images/syze/cateye_clear.webp",
    tints: "cateye",
    colors: [
      { name: "Havana", hex: "#7A4520" },
      { name: "E zezë", hex: "#141414" },
      { name: "Bordo", hex: "#6E1F2B" },
      { name: "Rozë", hex: "#E8C4C0" },
    ],
    size: [52, 17, 140],
    weight: 20,
    faces: ["trekendore", "ovale", "rrumbullaket"],
    badge: "Më e shitura",
    blurb: "Cepat e ngritur e çojnë vështrimin lart. Havana e ngrohtë shkon me çdo ngjyrë flokësh.",
    notes: ["Acetat me model havana", "Menteshë metalike e përforcuar", "Shkon me lente dielli"],
  },
  {
    slug: "browline-klasike",
    name: "Browline Klasike",
    code: "OO-41",
    shape: "katrore",
    kind: "optike",
    for: "meshkuj",
    material: "Acetat & metal",
    price: 135,
    img: "/images/syze/browline.webp",
    colors: [
      { name: "E zezë / ari", hex: "#151515" },
      { name: "Havana / ari", hex: "#6E4426" },
      { name: "Gri / argjend", hex: "#6B6E74" },
    ],
    size: [51, 21, 145],
    weight: 21,
    faces: ["trekendore", "ovale"],
    badge: "E re",
    blurb: "Vija e vetullave e theksuar sipër, metal i hollë poshtë. Duket serioze pa qenë e rëndë.",
    notes: ["Pjesa e sipërme acetat, poshtë metal", "Mbajtëse hundësh të rregullueshme", "Krahë acetati me thelb metali"],
  },
  {
    slug: "panto-mjalte",
    name: "Panto Mjaltë",
    code: "OO-45",
    shape: "rrumbullake",
    kind: "optike",
    for: "unisex",
    material: "Acetat",
    price: 125,
    img: "/images/syze/panto.webp",
    colors: [
      { name: "Mjaltë", hex: "#C98A2E" },
      { name: "Havana e errët", hex: "#4E2C17" },
      { name: "E zezë", hex: "#141414" },
    ],
    size: [48, 21, 145],
    weight: 19,
    faces: ["katrore", "ovale"],
    blurb: "Forma panto, mes rrumbullakës dhe katrores. Ngjyra mjaltë i ndriçon fytyrës tonet e lëkurës.",
    notes: ["Acetat i trashë 5 mm", "Ura në formë vrime çelësi", "Menteshë me 5 nyje"],
  },
  {
    slug: "gjashtekendeshe-ari",
    name: "Gjashtëkëndëshe Ari",
    code: "OO-52",
    shape: "gjashtekendeshe",
    kind: "optike",
    for: "unisex",
    material: "Titan",
    price: 160,
    img: "/images/syze/hexagon.webp",
    colors: [
      { name: "Ari mat", hex: "#C9A45F" },
      { name: "Argjend", hex: "#BFC3C8" },
      { name: "E zezë mat", hex: "#2A2A2A" },
    ],
    size: [52, 19, 145],
    weight: 12,
    faces: ["rrumbullaket", "ovale"],
    badge: "E re",
    blurb: "Gjashtë kënde të buta në titan fije. Pak e guximshme, por aq e lehtë sa harron që e ke.",
    notes: ["Titan 1 mm, vetëm 12 gram", "Nuk ndryshket, nuk shkakton alergji", "Mbajtëse hundësh silikoni"],
  },
  {
    slug: "drejtkendeshe-slim",
    name: "Drejtkëndëshe Slim",
    code: "OO-58",
    shape: "drejtkendeshe",
    kind: "optike",
    for: "meshkuj",
    material: "Acetat mat",
    price: 95,
    img: "/images/syze/rect.webp",
    colors: [
      { name: "E zezë mat", hex: "#1C1C1E" },
      { name: "Blu e errët", hex: "#1F2E4A" },
      { name: "Gri", hex: "#5B5F66" },
    ],
    size: [53, 16, 140],
    weight: 17,
    faces: ["rrumbullaket", "ovale"],
    blurb: "E ngushtë dhe e pastër, për zyrë dhe për çdo ditë. Opsioni më i mirë për çmimin.",
    notes: ["Acetat mat që nuk lë gjurmë gishtash", "Krahë fleksibël", "Ideale për lente progresive"],
  },
  {
    slug: "oversize-roze",
    name: "Oversize Rozë Kristal",
    code: "OO-63",
    shape: "katrore",
    kind: "optike",
    for: "femra",
    material: "Acetat kristal",
    price: 115,
    img: "/images/syze/oversize.webp",
    colors: [
      { name: "Rozë kristal", hex: "#E9B7B4" },
      { name: "Kristal", hex: "#D9DDE2" },
      { name: "Shampanjë", hex: "#D8C3A0" },
    ],
    size: [54, 17, 145],
    weight: 23,
    faces: ["ovale", "trekendore"],
    blurb: "E madhe dhe e tejdukshme, pa u dukur e rëndë. Rozë e butë që shkon me çdo ngjyrë lëkure.",
    notes: ["Acetat i tejdukshëm", "Menteshë metalike e dukshme", "Shkon me lente dielli"],
  },
  {
    slug: "femije-flex",
    name: "Fëmijë Flex",
    code: "OO-70",
    shape: "drejtkendeshe",
    kind: "optike",
    for: "femije",
    material: "Silikon TR90",
    price: 75,
    img: "/images/syze/kids.webp",
    colors: [
      { name: "Blu", hex: "#1D5FD1" },
      { name: "Rozë", hex: "#E27A9B" },
      { name: "Jeshile", hex: "#3AA872" },
    ],
    size: [44, 16, 125],
    weight: 10,
    faces: ["ovale", "rrumbullaket", "katrore", "trekendore"],
    blurb: "Përkulet pa u thyer dhe s'ka vida që lirohen. Për fëmijë 3 deri 10 vjeç.",
    notes: ["1 vit garanci për thyerje", "Lente plastike që nuk thyhen", "Rrip koke falas për sport"],
  },
  {
    slug: "pa-skelet-titan",
    name: "Pa skelet Titan",
    code: "OO-76",
    shape: "pa-skelet",
    kind: "optike",
    for: "unisex",
    material: "Titan",
    price: 210,
    img: "/images/syze/rimless.webp",
    colors: [
      { name: "Argjend", hex: "#C3C6CB" },
      { name: "Ari", hex: "#D4AF6A" },
      { name: "Grafit", hex: "#4A4C52" },
    ],
    size: [53, 18, 140],
    weight: 9,
    faces: ["ovale", "katrore", "rrumbullaket", "trekendore"],
    blurb: "Vetëm lentet, ura dhe krahët. 9 gram, pothuajse e padukshme në fytyrë.",
    notes: ["Titan beta, 9 gram", "Forma e lenteve sipas dëshirës", "Pa skelet që ndan shikimin"],
  },
  {
    slug: "dielli-katrore",
    name: "Dielli Katrore",
    code: "OO-81",
    shape: "katrore",
    kind: "dielli",
    for: "femra",
    material: "Acetat",
    price: 145,
    oldPrice: 165,
    img: "/images/syze/sunsquare.webp",
    colors: [
      { name: "E zezë", hex: "#121212" },
      { name: "Havana", hex: "#6B3B1E" },
      { name: "Ulli", hex: "#4B5636" },
    ],
    size: [55, 19, 145],
    weight: 28,
    faces: ["ovale", "rrumbullaket", "trekendore"],
    badge: "Ofertë",
    blurb: "Syze dielli të mëdha, me lente gri të polarizuara. Mund t'i bëjmë edhe me numër.",
    notes: ["Lente të polarizuara UV400", "Mbrojtje 100% nga UVA dhe UVB", "Bëhen edhe me recetë"],
  },
  {
    slug: "pilot-dielli",
    name: "Pilot Dielli",
    code: "OO-84",
    shape: "pilot",
    kind: "dielli",
    for: "unisex",
    material: "Titan",
    price: 175,
    img: "/images/syze/pilot_sun.webp",
    colors: [
      { name: "Ari / kafe", hex: "#D4AF6A" },
      { name: "Argjend / gri", hex: "#BFC3C8" },
    ],
    size: [58, 14, 140],
    weight: 15,
    faces: ["ovale", "katrore", "trekendore"],
    blurb: "Pilot titani me lente kafe me gradient. E njëjta kornizë si optikja, gati për verë.",
    notes: ["Lente me gradient UV400", "Titan, nuk ndryshket", "Bëhen edhe me recetë"],
  },
  {
    slug: "cat-eye-dielli",
    name: "Cat-eye Dielli",
    code: "OO-88",
    shape: "cat-eye",
    kind: "dielli",
    for: "femra",
    material: "Acetat",
    price: 140,
    img: "/images/syze/cateye_sun.webp",
    colors: [
      { name: "Havana / kafe", hex: "#7A4520" },
      { name: "E zezë / gri", hex: "#141414" },
    ],
    size: [52, 17, 140],
    weight: 22,
    faces: ["trekendore", "ovale", "rrumbullaket"],
    blurb: "Cat-eye havana me lente kafe. Retro, por e lehtë për çdo ditë.",
    notes: ["Lente UV400", "Acetat me model havana", "Bëhen edhe me recetë"],
  },
];

export const bySlug = (slug: string) => PRODUCTS.find((p) => p.slug === slug);

export const eur = (n: number) => `€${n}`;
