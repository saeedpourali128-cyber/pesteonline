import { lazy, Suspense, type ReactNode } from "react";
import type { RouteObject } from "react-router-dom";

import Home from "../pages/home/page";

const ExportLandingPage = lazy(() => import("../pages/export/ExportLandingPage"));
const AdminShop = lazy(() => import("../pages/admin/shop/page"));
const AdminOrders = lazy(() => import("../pages/admin/orders/page"));
const NotFound = lazy(() => import("../pages/NotFound"));

const PistachioTypePage = lazy(
  () => import("../pages/pistachio-type/page"),
);

const NewsPage = lazy(() => import("../pages/news/page"));
const ArticlePage = lazy(() => import("../pages/article/page"));

const AdminAuth = lazy(
  () => import("../pages/admin/components/AdminAuth"),
);

const AdminLayout = lazy(
  () => import("../pages/admin/components/AdminLayout"),
);

const AdminDashboard = lazy(
  () => import("../pages/admin/dashboard/page"),
);

const AdminArticles = lazy(
  () => import("../pages/admin/articles/page"),
);

const AdminAnalytics = lazy(
  () => import("../pages/admin/analytics/page"),
);

const AdminSettings = lazy(
  () => import("../pages/admin/settings/page"),
);

function RouteLoader() {
  return (
    <div
      className="flex min-h-[45vh] items-center justify-center"
      dir="rtl"
      role="status"
    >
      <div className="text-sm text-gray-500">در حال بارگذاری...</div>
    </div>
  );
}

function withSuspense(element: ReactNode) {
  return (
    <Suspense fallback={<RouteLoader />}>
      {element}
    </Suspense>
  );
}

const routes: RouteObject[] = [
  { path: "/", element: <Home /> },
  { path: "/shop", element: <Home /> },
  { path: "/shop/:slug", element: <Home /> },
  { path: "/cart", element: <Home /> },
  { path: "/checkout", element: <Home /> },
  ...(["en", "ar", "ru", "zh"] as const).flatMap((language) => [
    { path: `/${language}`, element: withSuspense(<ExportLandingPage language={language} />) },
    { path: `/${language}/products/:slug`, element: withSuspense(<ExportLandingPage language={language} />) },
  ]),
  {
    path: "/akbari",
    element: withSuspense(
      <PistachioTypePage pistachioType="akbari" />,
    ),
  },
  {
    path: "/ahmad-aghaei",
    element: withSuspense(
      <PistachioTypePage pistachioType="ahmad-aghaei" />,
    ),
  },
  {
    path: "/fandoghi",
    element: withSuspense(
      <PistachioTypePage pistachioType="fandoghi" />,
    ),
  },
  {
    path: "/kaleh-ghouchi",
    element: withSuspense(
      <PistachioTypePage pistachioType="kaleh-ghouchi" />,
    ),
  },
  {
    path: "/badami",
    element: withSuspense(
      <PistachioTypePage pistachioType="badami" />,
    ),
  },
  {
    path: "/kernel",
    element: withSuspense(
      <PistachioTypePage pistachioType="kernel" />,
    ),
  },
  { path: "/news", element: withSuspense(<NewsPage />) },
  { path: "/articles/:slug", element: withSuspense(<ArticlePage />) },
  {
    path: "/admin",
    element: withSuspense(
      <AdminAuth>
        <AdminLayout />
      </AdminAuth>,
    ),
    children: [
      { index: true, element: withSuspense(<AdminDashboard />) },
      { path: "shop", element: withSuspense(<AdminShop />) },
      { path: "orders", element: withSuspense(<AdminOrders />) },
      { path: "articles", element: withSuspense(<AdminArticles />) },
      { path: "analytics", element: withSuspense(<AdminAnalytics />) },
      { path: "settings", element: withSuspense(<AdminSettings />) },
    ],
  },
  { path: "*", element: withSuspense(<NotFound />) },
];

export default routes;
