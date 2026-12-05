import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, ShoppingBag, ShoppingCart } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { formatToman, useShopCart } from "@/lib/shop-cart";

type Variant = { id: string; weight_grams: number; price_toman: number; compare_at_price_toman: number | null; stock_quantity: number; is_active: boolean };
type Product = { id: string; name: string; slug: string; category: string; short_description: string; cover_image: string | null; is_featured: boolean; variants: Variant[] };

const categories = [
  { value: "all", label: "همه محصولات" },
  { value: "akbari", label: "اکبری" },
  { value: "ahmad-aghaei", label: "احمدآقایی" },
  { value: "fandoghi", label: "فندقی" },
  { value: "kaleh-ghouchi", label: "کله‌قوچی" },
  { value: "badami", label: "بادامی" },
  { value: "pistachio-kernels", label: "مغز پسته" },
  { value: "other", label: "سایر محصولات" },
];

export default function ShopPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");
  const { itemCount } = useShopCart();

  useEffect(() => {
    document.title = "فروشگاه آنلاین پسته و خشکبار | Peste Online";
    const description = "خرید آنلاین پسته ایرانی در بسته‌بندی‌های ۵۰۰ گرم، ۱، ۲ و ۵ کیلوگرمی.";
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement("meta"); meta.setAttribute("name", "description"); document.head.appendChild(meta); }
    meta.setAttribute("content", description);
    let active = true;
    supabase.from("shop_products")
      .select("id,name,slug,category,short_description,cover_image,is_featured,variants:shop_product_variants(id,weight_grams,price_toman,compare_at_price_toman,stock_quantity,is_active)")
      .eq("is_active", true)
      .eq("variants.is_active", true).gt("variants.price_toman", 0)
      .order("sort_order", { ascending: true })
      .then(({ data, error: queryError }) => {
        if (!active) return;
        if (queryError) setError(queryError.message);
        setProducts((data || []) as Product[]);
        setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => products.filter((product) =>
    (category === "all" || product.category === category) &&
    (product.name.toLowerCase().includes(search.trim().toLowerCase()) ||
      product.short_description.toLowerCase().includes(search.trim().toLowerCase()))
  ), [products, category, search]);

  return (
    <main dir="rtl" className="min-h-screen bg-[#fafaf7] text-slate-900">
      <header className="bg-slate-950 text-white">
        <div className="max-w-7xl mx-auto px-4 py-5 flex items-center justify-between gap-4">
          <Link to="/" className="text-xl font-black">Peste<span className="text-emerald-400">Online</span></Link>
          <nav className="flex items-center gap-3 text-sm">
            <Link to="/" className="text-slate-300 hover:text-white">صفحه اصلی</Link>
            <Link to="/cart" className="relative inline-flex items-center gap-2 rounded-full bg-emerald-500 px-4 py-2 font-bold text-slate-950"><ShoppingCart size={17}/> سبد خرید <span>({itemCount.toLocaleString("fa-IR")})</span></Link>
          </nav>
        </div>
      </header>
      <section className="bg-gradient-to-l from-emerald-950 via-slate-900 to-slate-950 text-white">
        <div className="max-w-7xl mx-auto px-4 py-14 md:py-20">
          <p className="text-emerald-300 font-bold text-sm">فروشگاه آنلاین پسته و خشکبار</p>
          <h1 className="mt-3 text-3xl md:text-5xl font-black leading-tight">طعم اصیل پسته ایرانی، در بسته‌بندی دلخواه شما</h1>
          <p className="mt-4 text-slate-300 max-w-2xl leading-8">محصولات را بررسی کنید، وزن بسته‌بندی را انتخاب کنید و برای خرید آنلاین آماده شوید.</p>
          <div className="mt-7 flex flex-wrap gap-2 text-xs">
            {["بسته‌بندی بهداشتی","انتخاب وزن","ارسال به سراسر ایران"].map((item) => <span key={item} className="rounded-full border border-white/15 bg-white/5 px-4 py-2">{item}</span>)}
          </div>
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-4 py-10">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div><h2 className="text-2xl font-black">محصولات فروشگاه</h2><p className="text-sm text-slate-500 mt-1">قیمت‌گذاری خرده‌فروشی به تومان</p></div>
          <label className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-4 py-3 w-full md:max-w-sm"><Search size={18} className="text-slate-400"/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="جستجوی محصول..." className="w-full outline-none bg-transparent"/></label>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-3 mb-5">
          {categories.map((item) => <button key={item.value} onClick={() => setCategory(item.value)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${category === item.value ? "bg-emerald-600 text-white" : "bg-white border border-slate-200 text-slate-600"}`}>{item.label}</button>)}
        </div>
        {loading ? <div className="py-20 text-center text-slate-500">در حال دریافت محصولات...</div> :
          error ? <div className="rounded-2xl bg-amber-50 border border-amber-200 p-6 text-amber-900">فروشگاه هنوز به پایگاه داده متصل نشده است. ابتدا migration فروشگاه باید روی Supabase اجرا شود.</div> :
          filtered.length === 0 ? <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center"><ShoppingBag className="mx-auto text-slate-300" size={36}/><p className="font-bold mt-4">محصولی برای نمایش وجود ندارد</p><p className="text-sm text-slate-500 mt-2">به‌زودی محصولات فروشگاه در این بخش قرار می‌گیرند.</p></div> :
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filtered.map((product) => {
              const available = product.variants.filter((variant) => variant.is_active && variant.price_toman > 0);
              const fromPrice = available.length ? Math.min(...available.map((variant) => variant.price_toman)) : 0;
              return <Link key={product.id} to={`/shop/${product.slug}`} className="group rounded-2xl overflow-hidden bg-white border border-slate-200 hover:border-emerald-300 hover:shadow-xl transition">
                <div className="aspect-[4/3] bg-slate-100 overflow-hidden">{product.cover_image ? <img src={product.cover_image} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition duration-500"/> : <div className="w-full h-full grid place-items-center text-6xl">🥜</div>}</div>
                <div className="p-5"><div className="text-xs text-emerald-700 font-bold">{categories.find((item) => item.value === product.category)?.label || "خشکبار"}</div><h3 className="font-black text-lg mt-2">{product.name}</h3><p className="text-sm text-slate-500 mt-2 line-clamp-2 min-h-10">{product.short_description}</p><div className="mt-5 flex items-center justify-between"><div><span className="text-xs text-slate-400">شروع از</span><p className="font-black text-emerald-700">{formatToman(fromPrice)} <small>تومان</small></p></div><span className="text-sm font-bold text-slate-600">مشاهده محصول ←</span></div></div>
              </Link>;
            })}
          </div>}
      </section>
      <footer className="border-t border-slate-200 bg-white py-7 text-center text-xs text-slate-500">Peste Online • فروشگاه خرده‌فروشی پسته و خشکبار</footer>
    </main>
  );
}
