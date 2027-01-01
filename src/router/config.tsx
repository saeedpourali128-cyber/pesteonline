import { lazy, Suspense } from "react";
import { Navigate, type RouteObject } from "react-router-dom";
import LegacyLocalizedProductRedirect from "./LegacyLocalizedProductRedirect";
import Home from "../pages/home/page";
import { catalogPath, type CatalogLanguage } from "@/lib/catalogLocale";

const ExportLandingPage = lazy(() => import("../pages/export/ExportLandingPage"));
const MarketLandingPage = lazy(() => import("../pages/markets/MarketLandingPage"));
const CorporatePage = lazy(() => import("../pages/company/CorporatePage"));
const corporateSections = ["about", "quality", "sourcing", "export", "contact"] as const;
const corporatePath = { about: "about", quality: "quality", sourcing: "sourcing", export: "export-services", contact: "contact" } as const;
const ShopPage = lazy(() => import("../pages/shop/ShopPage"));
const ShopProductPage = lazy(() => import("../pages/shop/ProductPage"));
const AdminShop = lazy(() => import("../pages/admin/shop/page"));
const AdminBanners = lazy(() => import("../pages/admin/banners/page"));
const AdminSiteContent = lazy(() => import("../pages/admin/content/page"));
const NotFound = lazy(() => import("../pages/NotFound"));
const NewsPage = lazy(() => import("../pages/news/page"));
const ArticlePage = lazy(() => import("../pages/article/page"));
const AdminAuth = lazy(() => import("../pages/admin/components/AdminAuth"));
const AdminLayout = lazy(() => import("../pages/admin/components/AdminLayout"));
const AdminDashboard = lazy(() => import("../pages/admin/dashboard/page"));
const AdminArticles = lazy(() => import("../pages/admin/articles/page"));
const AdminAnalytics = lazy(() => import("../pages/admin/analytics/page"));
const AdminSettings = lazy(() => import("../pages/admin/settings/page"));

const routes: RouteObject[] = [
  { path: "/", element: <Home /> },
  { path: "/shop/badami", element: <Navigate to="/shop/badami-pistachio/" replace /> },
  ...(["en", "ar", "ru", "zh"] as const).map((language) => ({
    path: `/${language}/shop/badami`,
    element: <Navigate to={`/${language}/shop/badami-pistachio/`} replace />,
  })),
  { path: "/shop", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" role="status">در حال بارگذاری...</div>}><ShopPage languageOverride="fa" /></Suspense> },
  { path: "/shop/:slug", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" role="status">در حال بارگذاری...</div>}><ShopProductPage languageOverride="fa" /></Suspense> },
  ...(["en", "ar", "ru", "zh"] as const).flatMap((language) => [
    { path: `/${language}/shop`, element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" role="status">Loading...</div>}><ShopPage languageOverride={language} /></Suspense> },
    { path: `/${language}/shop/:slug`, element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" role="status">Loading...</div>}><ShopProductPage languageOverride={language} /></Suspense> },
    { path: `/${language}`, element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" role="status">Loading...</div>}><ExportLandingPage language={language} /></Suspense> },
    { path: `/${language}/products/:slug`, element: <LegacyLocalizedProductRedirect language={language} /> },
  ]),
  ...corporateSections.map((section) => ({
    path: `/${corporatePath[section]}`,
    element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" role="status">در حال بارگذاری...</div>}><CorporatePage language="fa" section={section} /></Suspense>,
  })),
  ...(["en", "ar", "ru", "zh"] as const).flatMap((language) => corporateSections.map((section) => ({
    path: `/${language}/${corporatePath[section]}`,
    element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" role="status">Loading...</div>}><CorporatePage language={language} section={section} /></Suspense>,
  }))),
  { path: "/ru/markets/russia", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" role="status">Загрузка...</div>}><MarketLandingPage market="russia" /></Suspense> },
  { path: "/markets/turkey", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" role="status">Yükleniyor...</div>}><MarketLandingPage market="turkey" /></Suspense> },
  { path: "/zh/markets/china", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" role="status">加载中...</div>}><MarketLandingPage market="china" /></Suspense> },
  { path: "/en/markets/india", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" role="status">Loading...</div>}><MarketLandingPage market="india" /></Suspense> },
  { path: "/en/markets/europe", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" role="status">Loading...</div>}><MarketLandingPage market="europe" /></Suspense> },
  { path: "/akbari", element: <Navigate to="/shop/akbari" replace /> },
  { path: "/ahmad-aghaei", element: <Navigate to="/shop/ahmad-aghaei" replace /> },
  { path: "/fandoghi", element: <Navigate to="/shop/fandoghi" replace /> },
  { path: "/kaleh-ghouchi", element: <Navigate to="/shop/kaleh-ghouchi" replace /> },
  { path: "/badami", element: <Navigate to="/shop/badami-pistachio" replace /> },
  { path: "/kernel", element: <Navigate to="/shop/pistachio-kernels" replace /> },
  { path: "/cart", element: <Navigate to="/shop" replace /> },
  { path: "/checkout", element: <Navigate to="/shop" replace /> },
  { path: "/analysis", element: <Navigate to="/news" replace /> },
  { path: "/news", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" role="status">در حال بارگذاری...</div>}><NewsPage /></Suspense> },
  { path: "/articles/:slug", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" role="status">در حال بارگذاری...</div>}><ArticlePage /></Suspense> },
  {
    path: "/admin",
    element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" role="status">در حال بارگذاری...</div>}><AdminAuth><AdminLayout /></AdminAuth></Suspense>,
    children: [
      { index: true, element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" role="status">در حال بارگذاری...</div>}><AdminDashboard /></Suspense> },
      { path: "shop", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" role="status">در حال بارگذاری...</div>}><AdminShop /></Suspense> },
      { path: "banners", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" role="status">در حال بارگذاری...</div>}><AdminBanners /></Suspense> },
      { path: "content", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" role="status">در حال بارگذاری...</div>}><AdminSiteContent /></Suspense> },
      { path: "articles", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" role="status">در حال بارگذاری...</div>}><AdminArticles /></Suspense> },
      { path: "analytics", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" role="status">در حال بارگذاری...</div>}><AdminAnalytics /></Suspense> },
      { path: "settings", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" role="status">در حال بارگذاری...</div>}><AdminSettings /></Suspense> },
    ],
  },
  { path: "*", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" role="status">در حال بارگذاری...</div>}><NotFound /></Suspense> },
];
export default routes;
