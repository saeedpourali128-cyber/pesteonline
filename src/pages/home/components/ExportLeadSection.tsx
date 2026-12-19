const WHATSAPP_URL = "https://wa.me/989300299373";
const INSTAGRAM_URL = "https://instagram.com/saeedpourali10";

const products = [
  { name: "پسته اکبری", detail: "رقمی کشیده و درشت برای بازارهای صادراتی", href: "/akbari" },
  { name: "پسته احمد آقایی", detail: "رقمی خوش‌ظاهر و پرتقاضا", href: "/ahmad-aghaei" },
  { name: "پسته فندقی", detail: "گزینه‌ای اقتصادی و مناسب مصارف متنوع", href: "/fandoghi" },
  { name: "پسته کله قوچی", detail: "دانه‌های درشت و گرد", href: "/kaleh-ghouchi" },
  { name: "پسته بادامی", detail: "رقمی کشیده با کاربردهای متنوع", href: "/badami" },
  { name: "مغز پسته", detail: "مناسب صنایع غذایی و فرآوری", href: "/kernel" },
];

export default function ExportLeadSection() {
  return (
    <section className="w-full px-4 md:px-6 py-7 md:py-10" aria-label="ارتباط و محصولات پسته آنلاین">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-8">
          <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"
            className="group flex items-center gap-4 rounded-2xl border border-primary-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
              <i className="ri-whatsapp-line text-2xl" aria-hidden="true" />
            </span>
            <span>
              <strong className="block text-base font-bold text-foreground-900">ارتباط در واتساپ</strong>
              <span className="mt-1 block text-xs text-foreground-500">دریافت اطلاعات و استعلام مستقیم</span>
            </span>
          </a>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer"
            className="group flex items-center gap-4 rounded-2xl border border-primary-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
              <i className="ri-instagram-line text-2xl" aria-hidden="true" />
            </span>
            <span>
              <strong className="block text-base font-bold text-foreground-900">اینستاگرام</strong>
              <span className="mt-1 block text-xs text-foreground-500">@saeedpourali10</span>
            </span>
          </a>
          <a href="#pistachio-products"
            className="group flex items-center gap-4 rounded-2xl border border-primary-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary-50 text-primary-700">
              <i className="ri-leaf-line text-2xl" aria-hidden="true" />
            </span>
            <span>
              <strong className="block text-base font-bold text-foreground-900">محصولات</strong>
              <span className="mt-1 block text-xs text-foreground-500">مشاهده انواع پسته و مغز پسته</span>
            </span>
          </a>
        </div>

        <div id="pistachio-products" className="scroll-mt-24">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="text-xs font-bold text-primary-700">PESTE ONLINE</span>
              <h2 className="mt-1 text-xl font-black text-foreground-950 md:text-2xl">محصولات پسته</h2>
              <p className="mt-1 text-sm text-foreground-500">برای دریافت مشخصات، موجودی و قیمت روز هر محصول با ما در ارتباط باشید.</p>
            </div>
            <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer"
              className="rounded-full bg-primary-700 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-primary-800">
              استعلام محصولات
            </a>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
            {products.map((product) => (
              <a key={product.href} href={product.href}
                className="rounded-xl border border-background-200 bg-white p-4 transition hover:border-primary-300 hover:shadow-sm">
                <span className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 text-primary-700">
                  <i className="ri-seedling-line text-lg" aria-hidden="true" />
                </span>
                <strong className="block text-sm font-bold text-foreground-900">{product.name}</strong>
                <span className="mt-1 block text-xs leading-6 text-foreground-500">{product.detail}</span>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-primary-700">مشاهده جزئیات <i className="ri-arrow-left-line" aria-hidden="true" /></span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
