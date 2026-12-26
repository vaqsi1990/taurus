export const COMPANY = {
  name: "Taurus Auto",
  phoneDisplay: "+995 555 15 67 76",
  phoneDigits:
    process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "") ||
    "995555156776",
  email: "taurusautogeorgia@gmail.com",
  facebookUrl: "https://www.facebook.com/profile.php?id=61585036202488",
  // 71a Vazha-Pshavela Ave, Tbilisi 0186
  mapEmbedUrl:
    "https://www.openstreetmap.org/export/embed.html?bbox=44.721%2C41.716%2C44.754%2C41.733&layer=mapnik&marker=41.7243%2C44.7375",
} as const;
