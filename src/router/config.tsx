import { lazy, Suspense } from "react";
import { Navigate, type RouteObject } from "react-router-dom";
import Home from "../pages/home/page";

const ExportLandingPage = lazy(() => import("../pages/export/ExportLandingPage"));
const CorporatePage = lazy(() => import("../pages/company/CorporatePage"));
const corporateSections = ["about", "quality", "sourcing", "export", "contact"] as const;
const corporatePath = { about: "about", quality: "quality", sourcing: "sourcing", export: "export-services", contact: "contact" } as const;
const ShopPage = lazy(() => import("../pages/shop/ShopPage"));
const ShopProductPage = lazy(() => import("../pages/shop/ProductPage"));
const AdminShop = lazy(() => import("../pages/admin/shop/page"));
const AdminSiteContent = lazy(() => import("../pages/admin/content/page"));
const NotFound = lazy(() => import("../pages/NotFound"));
const PistachioTypePage = lazy(() => import("../pages/pistachio-type/page"));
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
  { path: "/shop", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" dir="rtl" role="status"><div className="text-sm text-gray-500">در حال بارگذاری...</div></div>}><ShopPage /></Suspense> },
  { path: "/shop/:slug", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" dir="rtl" role="status"><div className="text-sm text-gray-500">در حال بارگذاری...</div></div>}><ShopProductPage /></Suspense> },
  { path: "/cart", element: <Navigate to="/shop" replace /> },
  { path: "/checkout", element: <Navigate to="/shop" replace /> },
  ...(["en", "ar", "ru", "zh"] as const).flatMap((language) => [
    { path: `/${language}`, element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" dir="rtl" role="status"><div className="text-sm text-gray-500">در حال بارگذاری...</div></div>}><ExportLandingPage language={language} /></Suspense> },
    { path: `/${language}/products/:slug`, element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" dir="rtl" role="status"><div className="text-sm text-gray-500">در حال بارگذاری...</div></div>}><ExportLandingPage language={language} /></Suspense> },
  ]),
  ...corporateSections.map((section) => ({
    path: `/${corporatePath[section]}`,
    element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" role="status">در حال بارگذاری...</div>}><CorporatePage language="fa" section={section} /></Suspense>,
  })),
  ...(["en", "ar", "ru", "zh"] as const).flatMap((language) => corporateSections.map((section) => ({
    path: `/${language}/${corporatePath[section]}`,
    element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" role="status">Loading...</div>}><CorporatePage language={language} section={section} /></Suspense>,
  }))),
  { path: "/akbari", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" dir="rtl" role="status"><div className="text-sm text-gray-500">در حال بارگذاری...</div></div>}><PistachioTypePage pistachioType="akbari" /></Suspense> },
  { path: "/ahmad-aghaei", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" dir="rtl" role="status"><div className="text-sm text-gray-500">در حال بارگذاری...</div></div>}><PistachioTypePage pistachioType="ahmad-aghaei" /></Suspense> },
  { path: "/fandoghi", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" dir="rtl" role="status"><div className="text-sm text-gray-500">در حال بارگذاری...</div></div>}><PistachioTypePage pistachioType="fandoghi" /></Suspense> },
  { path: "/kaleh-ghouchi", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" dir="rtl" role="status"><div className="text-sm text-gray-500">در حال بارگذاری...</div></div>}><PistachioTypePage pistachioType="kaleh-ghouchi" /></Suspense> },
  { path: "/badami", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" dir="rtl" role="status"><div className="text-sm text-gray-500">در حال بارگذاری...</div></div>}><PistachioTypePage pistachioType="badami" /></Suspense> },
  { path: "/kernel", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" dir="rtl" role="status"><div className="text-sm text-gray-500">در حال بارگذاری...</div></div>}><PistachioTypePage pistachioType="kernel" /></Suspense> },
  { path: "/analysis", element: <Navigate to="/news?category=analysis" replace /> },
  { path: "/news", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" dir="rtl" role="status"><div className="text-sm text-gray-500">در حال بارگذاری...</div></div>}><NewsPage /></Suspense> },
  { path: "/articles/:slug", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" dir="rtl" role="status"><div className="text-sm text-gray-500">در حال بارگذاری...</div></div>}><ArticlePage /></Suspense> },
  {
    path: "/admin",
    element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" dir="rtl" role="status"><div className="text-sm text-gray-500">در حال بارگذاری...</div></div>}><AdminAuth><AdminLayout /></AdminAuth></Suspense>,
    children: [
      { index: true, element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" dir="rtl" role="status"><div className="text-sm text-gray-500">در حال بارگذاری...</div></div>}><AdminDashboard /></Suspense> },
      { path: "shop", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" dir="rtl" role="status"><div className="text-sm text-gray-500">در حال بارگذاری...</div></div>}><AdminShop /></Suspense> },
      { path: "content", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" dir="rtl" role="status"><div className="text-sm text-gray-500">در حال بارگذاری...</div></div>}><AdminSiteContent /></Suspense> },
      { path: "articles", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" dir="rtl" role="status"><div className="text-sm text-gray-500">در حال بارگذاری...</div></div>}><AdminArticles /></Suspense> },
      { path: "analytics", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" dir="rtl" role="status"><div className="text-sm text-gray-500">در حال بارگذاری...</div></div>}><AdminAnalytics /></Suspense> },
      { path: "settings", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" dir="rtl" role="status"><div className="text-sm text-gray-500">در حال بارگذاری...</div></div>}><AdminSettings /></Suspense> },
    ],
  },
  { path: "*", element: <Suspense fallback={<div className="flex min-h-[45vh] items-center justify-center" dir="rtl" role="status"><div className="text-sm text-gray-500">در حال بارگذاری...</div></div>}><NotFound /></Suspense> },
];
export default routes;
