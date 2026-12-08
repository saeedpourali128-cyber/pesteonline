import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, MessageCircle, ArrowLeft, Leaf } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Product = {
  id: string; name: string; slug: string; category: string;
  short_description: string; cover_image: string | null; is_featured: boolean;
};

const WHATSAPP = "https://wa.me/989300299373";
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

  useEffect(() => {
    document.title = "کاتالوگ عمده‌فروشی پسته ایرانی | Peste Online";
    const params = new URLSearchParams(window.location.search);
    const requestedCategory = params.get("category");
    if (requestedCategory && categories.some((item) => item.value === requestedCategory)) setCategory(requestedCategory);
    let active = true;
    supabase.from("shop_products")
      .select("id,name,slug,category,short_description,cover_image,is_featured")
      .eq("is_active", true)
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

  return <main dir="rtl" className="min-h-screen bg-[#101b17] text-[#f4f0e5]">
    <header className="border-b border-white/10 bg-[#0b1411]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-5">
        <Link to="/" className="text-xl font-black">PESTE<span className="text-[#d7b86e]">ONLINE</span></Link>
        <a href={WHATSAPP} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#d7b86e] px-5 py-3 text-sm font-black text-[#17231b]"><MessageCircle size={17}/> استعلام خرید عمده</a>
      </div>
    </header>
    <section className="border-b border-white/10 bg-gradient-to-l from-[#263b2d] via-[#17251d] to-[#0b1411]">
      <div className="mx-auto max-w-7xl px-4 py-16 md:py-24">
        <p className="text-xs font-black tracking-[.3em] text-[#d7b86e]">WHOLESALE PISTACHIO CATALOG</p>
        <h1 className="mt-4 text-4xl font-black md:text-6xl">کاتالوگ عمده‌فروشی پسته ایرانی</h1>
        <p className="mt-5 max-w-3xl text-sm leading-9 text-white/60 md:text-base">انواع پسته و مغز پسته را بررسی کنید. برای دریافت سایزبندی، مشخصات فنی، موجودی و قیمت روز، مستقیماً با واحد فروش در ارتباط باشید.</p>
        <div className="mt-8 flex flex-wrap gap-3 text-xs text-white/60"><span className="rounded-full border border-white/15 px-4 py-2">تأمین عمده</span><span className="rounded-full border border-white/15 px-4 py-2">سفارش صادراتی</span><span className="rounded-full border border-white/15 px-4 py-2">استعلام مستقیم</span></div>
      </div>
    </section>
    <section className="mx-auto max-w-7xl px-4 py-12">
      <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div><p className="text-[10px] font-black tracking-[.3em] text-[#d7b86e]">PRODUCT COLLECTION</p><h2 className="mt-2 text-3xl font-black">محصولات قابل تأمین</h2></div>
        <label className="flex w-full items-center gap-3 rounded-xl border border-white/10 bg-white/5 px-4 py-3 md:max-w-sm"><Search size={18} className="text-white/40"/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="جستجوی محصول..." className="w-full bg-transparent text-sm outline-none placeholder:text-white/35"/></label>
      </div>
      <div className="mb-7 flex gap-2 overflow-x-auto pb-2">{categories.map((item) => <button key={item.value} onClick={() => setCategory(item.value)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-bold ${category === item.value ? "bg-[#d7b86e] text-[#17231b]" : "border border-white/10 bg-white/5 text-white/65"}`}>{item.label}</button>)}</div>
      {loading ? <p className="py-20 text-center text-white/50">در حال دریافت کاتالوگ...</p> :
        error ? <div className="rounded-2xl border border-amber-300/20 bg-amber-300/10 p-6 text-amber-100">دریافت محصولات از پایگاه داده انجام نشد. تنظیمات اتصال و Migration دیتابیس باید بررسی شود. ({error})</div> :
        filtered.length === 0 ? <div className="rounded-2xl border border-white/10 bg-white/5 p-12 text-center"><Leaf className="mx-auto text-[#d7b86e]" size={34}/><p className="mt-4 font-bold">در این دسته محصولی برای نمایش ثبت نشده است.</p><p className="mt-2 text-sm text-white/45">برای بررسی امکان تأمین، از طریق واتساپ پیام دهید.</p></div> :
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{filtered.map((product) => <Link key={product.id} to={`/shop/${product.slug}`} className="group overflow-hidden rounded-3xl border border-white/10 bg-[#19271f] transition hover:-translate-y-1 hover:border-[#d7b86e]/50">
          <div className="aspect-[5/4] overflow-hidden bg-gradient-to-br from-[#b5a16b] to-[#334d32]">{product.cover_image ? <img src={product.cover_image} alt={product.name} className="h-full w-full object-cover transition duration-700 group-hover:scale-105"/> : <div className="grid h-full place-items-center text-7xl">🥜</div>}</div>
          <div className="p-6"><p className="text-[10px] font-black tracking-[.25em] text-[#d7b86e]">{categories.find((item) => item.value === product.category)?.label || "پسته ایرانی"}</p><h3 className="mt-3 text-2xl font-black">{product.name}</h3><p className="mt-3 min-h-14 text-sm leading-7 text-white/55">{product.short_description}</p><div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4"><span className="text-xs font-bold text-[#d7b86e]">مشاهده مشخصات و گالری</span><ArrowLeft size={18} className="text-[#d7b86e]"/></div></div>
        </Link>)}</div>}
    </section>
    <footer className="border-t border-white/10 bg-[#0b1411] py-8 text-center text-xs text-white/40">Peste Online • Iranian Pistachio Wholesale & Export</footer>
  </main>;
}
