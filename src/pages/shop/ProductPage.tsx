import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, ShoppingCart, ShieldCheck } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { formatToman, useShopCart } from "@/lib/shop-cart";

type Variant = { id: string; weight_grams: number; price_toman: number; compare_at_price_toman: number | null; stock_quantity: number; sku: string | null; is_active: boolean };
type Product = { id: string; name: string; slug: string; category: string; short_description: string; description: string; cover_image: string | null; gallery_urls: string[]; variants: Variant[] };

const weightLabel = (grams: number) => grams >= 1000 ? `${grams / 1000} کیلوگرم` : `${grams} گرم`;

export default function ProductPage() {
  const { slug = "" } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [selected, setSelected] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [added, setAdded] = useState(false);
  const { addItem, itemCount } = useShopCart();

  useEffect(() => {
    let active = true;
    supabase.from("shop_products")
      .select("id,name,slug,category,short_description,description,cover_image,gallery_urls,variants:shop_product_variants(id,weight_grams,price_toman,compare_at_price_toman,stock_quantity,sku,is_active)")
      .eq("slug", slug).eq("is_active", true).eq("variants.is_active", true).gt("variants.price_toman", 0).maybeSingle()
      .then(({ data, error: queryError }) => {
        if (!active) return;
        if (queryError) setError(queryError.message);
        const next = data as Product | null;
        setProduct(next);
        if (next) {
          document.title = `${next.name} | فروشگاه Peste Online`;
          let meta = document.querySelector('meta[name="description"]');
          if (!meta) { meta = document.createElement("meta"); meta.setAttribute("name", "description"); document.head.appendChild(meta); }
          meta.setAttribute("content", next.short_description || next.name);
        }
        setSelected(next?.variants?.find((item) => item.stock_quantity > 0)?.id || next?.variants?.[0]?.id || "");
        setLoading(false);
      });
    return () => { active = false; };
  }, [slug]);

  const variant = product?.variants?.find((item) => item.id === selected && item.price_toman > 0);
  const add = () => {
    if (!product || !variant || variant.stock_quantity <= 0) return;
    addItem({ variantId: variant.id, productId: product.id, slug: product.slug, name: product.name, image: product.cover_image, weightGrams: variant.weight_grams, priceToman: variant.price_toman });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2200);
  };

  if (loading) return <div dir="rtl" className="min-h-screen grid place-items-center">در حال بارگذاری محصول...</div>;
  if (error || !product) return <main dir="rtl" className="min-h-screen grid place-items-center p-6"><div className="text-center"><h1 className="text-2xl font-black">محصول پیدا نشد</h1><p className="text-slate-500 mt-2">{error}</p><Link to="/shop" className="inline-block mt-5 text-emerald-700 font-bold">بازگشت به فروشگاه</Link></div></main>;

  return <main dir="rtl" className="min-h-screen bg-[#fafaf7] text-slate-900">
    <header className="bg-slate-950 text-white"><div className="max-w-6xl mx-auto px-4 py-5 flex items-center justify-between"><Link to="/" className="font-black text-xl">Peste<span className="text-emerald-400">Online</span></Link><Link to="/cart" className="flex items-center gap-2 rounded-full bg-emerald-500 text-slate-950 px-4 py-2 font-bold text-sm"><ShoppingCart size={17}/> سبد خرید ({itemCount.toLocaleString("fa-IR")})</Link></div></header>
    <div className="max-w-6xl mx-auto px-4 py-8"><Link to="/shop" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-emerald-700"><ArrowRight size={16}/> بازگشت به فروشگاه</Link>
      <div className="grid md:grid-cols-2 gap-10 mt-6 items-start">
        <div className="rounded-3xl overflow-hidden bg-white border border-slate-200 aspect-square">{product.cover_image ? <img src={product.cover_image} alt={product.name} className="w-full h-full object-cover"/> : <div className="h-full grid place-items-center text-8xl">🥜</div>}</div>
        <section className="py-3"><p className="text-sm font-bold text-emerald-700">پسته و خشکبار ایرانی</p><h1 className="text-3xl md:text-4xl font-black mt-3">{product.name}</h1><p className="text-slate-600 leading-8 mt-4">{product.short_description}</p><div className="mt-8"><h2 className="font-black">انتخاب وزن بسته‌بندی</h2><div className="grid grid-cols-2 gap-3 mt-3">{product.variants.map((item) => <button key={item.id} onClick={() => setSelected(item.id)} className={`rounded-xl border p-4 text-right ${selected === item.id ? "border-emerald-600 bg-emerald-50 ring-1 ring-emerald-600" : "border-slate-200 bg-white"}`}><span className="font-bold">{weightLabel(item.weight_grams)}</span><span className="block text-emerald-700 font-black mt-2">{formatToman(item.price_toman)} تومان</span><span className="block text-xs text-slate-400 mt-1">{item.stock_quantity > 0 ? `موجود: ${item.stock_quantity.toLocaleString("fa-IR")}` : "ناموجود"}</span></button>)}</div></div>
          {variant && <div className="mt-7 rounded-2xl bg-white border border-slate-200 p-5"><div className="text-xs text-slate-500">قیمت بسته انتخابی</div><div className="text-3xl font-black text-emerald-700 mt-1">{formatToman(variant.price_toman)} <small className="text-sm">تومان</small></div><button onClick={add} disabled={variant.stock_quantity <= 0} className="mt-5 w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white py-4 font-black flex items-center justify-center gap-2"><ShoppingCart size={19}/>{variant.stock_quantity > 0 ? "افزودن به سبد خرید" : "ناموجود"}</button>{added && <p className="text-emerald-700 text-sm font-bold mt-3 text-center">به سبد خرید اضافه شد.</p>}</div>}
          <div className="flex gap-3 items-center text-xs text-slate-500 mt-5"><ShieldCheck size={18} className="text-emerald-600"/> پرداخت امن پس از اتصال درگاه بانکی فعال خواهد شد.</div>
        </section>
      </div>
      {product.description && <section className="mt-12 rounded-3xl bg-white border border-slate-200 p-6 md:p-9"><h2 className="text-xl font-black">توضیحات محصول</h2><p className="mt-4 leading-9 text-slate-600 whitespace-pre-line">{product.description}</p></section>}
    </div>
  </main>;
}
