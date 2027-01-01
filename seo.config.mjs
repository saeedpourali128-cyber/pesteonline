const productSlugs = ["akbari", "ahmad-aghaei", "fandoghi", "kaleh-ghouchi", "badami-pistachio", "iranian-pistachio-kernal", "pistachio-kernels"];
const languages = ["en", "ar", "ru", "zh"];
const mainRoutes = [
  { path: "/", name: "خانه", indexable: true, lighthouse: true },
  { path: "/shop", name: "کاتالوگ عمده", indexable: true, lighthouse: true },
  { path: "/news", name: "مقالات و اخبار", indexable: true },
  { path: "/about", name: "درباره ما", indexable: true },
  { path: "/quality", name: "کنترل کیفیت", indexable: true },
  { path: "/sourcing", name: "تأمین و آماده‌سازی", indexable: true },
  { path: "/export-services", name: "خدمات صادرات", indexable: true },
  { path: "/contact", name: "تماس", indexable: true },
  { path: "/admin", name: "ورود مدیریت", indexable: false },
];
const languageRoutes = languages.flatMap((language) => [
  { path: `/${language}`, name: `صفحه اصلی ${language}`, indexable: true },
  { path: `/${language}/shop`, name: `کاتالوگ ${language}`, indexable: true },
  ...["about", "quality", "sourcing", "export-services", "contact"].map((section) => ({
    path: `/${language}/${section}`, name: `${section} ${language}`, indexable: true,
  })),
]);
const productRoutes = productSlugs.flatMap((slug) => [
  { path: `/shop/${slug}`, name: `محصول ${slug}`, indexable: true },
  ...languages.map((language) => ({
    path: `/${language}/shop/${slug}`, name: `${slug} ${language}`, indexable: true,
  })),
]);
export default {
  productionUrl: "https://www.pesteonline.com",
  previewPort: 4173,
  routes: [...mainRoutes, ...languageRoutes, ...productRoutes],
  bundleBudgets: { largestJavaScriptKb: 550, totalJavaScriptKb: 1100, totalCssKb: 300, largestImageKb: 500 },
  runtime: { navigationTimeoutMs: 45000, minimumRootTextLength: 25 },
};
