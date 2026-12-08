import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, MessageCircle, Images, Video } from "lucide-react";
import { supabase } from "@/lib/supabase";

type Product = {
  id: string; name: string; slug: string; category: string;
  short_description: string; description: string;
  cover_image: string | null; gallery_urls: string[]; video_url: string | null;
  specifications: string[] | null;
};
const WHATSAPP = "https://wa.me/989300299373";
const categoryNames: Record<string, string> = {
  akbari: "اکبری", "ahmad-aghaei": "احمدآقایی", fandoghi: "فندقی",
  "kaleh-ghouchi": "کله‌قوچی", badami: "بادامی", "pistachio-kernels": "مغز پسته", other: "سایر محصولات",
};

export default function ProductPage() {
  const { slug = "" } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeImage, setActiveImage] = useState("");

  useEffect(() => {
    let active = true;
    supabase.from("shop_products")
      .select("id,name,slug,category,short_description,description,cover_image,gallery_urls,video_url,specifications")
      .eq("slug", slug).eq("is_active", true).maybeSingle()
      .then(({ data, error: queryError }) => {
        if (!active) return;
        if (queryError) setError(queryError.message);
        const next = data as Product | null;
        setProduct(next);
        setActiveImage(next?.cover_image || next?.gallery_urls?.[0] || "");
        if (next) {
          document.title = `${next.name} | Peste Online`;
          let meta = document.querySelector('meta[name="description"]');
          if (!meta) { meta = document.createElement("meta"); meta.setAttribute("name", "description"); document.head.appendChild(meta); }
          meta.setAttribute("content", next.short_description || next.name);
        }
        setLoading(false);
      });
    return () => { active = false; };
  }, [slug]);

  const message = product
    ? `سلام، برای محصول ${product.name} درخواست اطلاعات عمده دارم. لطفاً سایزبندی، مشخصات فنی، حداقل سفارش، موجودی و قیمت روز را ارسال کنید.`
    : "سلام، برای دریافت کاتالوگ عمده‌فروشی پسته ایرانی پیام می‌دهم.";
  const images = product ? [...new Set([product.cover_image, ...(product.gallery_urls || [])].filter((value): value is string => Boolean(value)))] : [];

  if (loading) return <div dir="rtl" className="grid min-h-screen place-items-center bg-[#101b17] text-white">در حال بارگذاری محصول...</div>;
  if (error || !product) return <main dir="rtl" className="grid min-h-screen place-items-center bg-[#101b17] p-6 text-white"><div className="text-center"><h1 className="text-2xl font-black">محصول پیدا نشد</h1><p className="mt-2 text-white/50">{error}</p><Link to="/shop" className="mt-5 inline-block font-bold text-[#d7b86e]">بازگشت به کاتالوگ</Link></div></main>;

  return <main dir="rtl" className="min-h-screen bg-[#101b17] text-[#f4f0e5]">
    <header className="border-b border-white/10 bg-[#0b1411]"><div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5"><Link to="/" className="text-xl font-black">PESTE<span className="text-[#d7b86e]">ONLINE</span></Link><a href={`${WHATSAPP}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#d7b86e] px-5 py-3 text-sm font-black text-[#17231b]"><MessageCircle size={17}/> استعلام این محصول</a></div></header>
    <div className="mx-auto max-w-7xl px-4 py-8"><Link to="/shop" className="inline-flex items-center gap-2 text-sm text-white/50 hover:text-[#d7b86e]"><ArrowRight size={16}/> بازگشت به کاتالوگ</Link>
      <div className="mt-7 grid items-start gap-10 lg:grid-cols-[1.05fr_.95fr]">
        <section>
          <div className="aspect-[5/4] overflow-hidden rounded-3xl border border-white/10 bg-[#1a2921]">{activeImage ? <img src={activeImage} alt={product.name} className="h-full w-full object-cover"/> : <div className="grid h-full place-items-center text-8xl">🥜</div>}</div>
          {images.length > 1 && <div className="mt-3 grid grid-cols-4 gap-3">{images.map((url) => <button key={url} onClick={() => setActiveImage(url)} className={`aspect-square overflow-hidden rounded-xl border-2 ${activeImage === url ? "border-[#d7b86e]" : "border-white/10"}`}><img src={url} alt={`نمای ${product.name}`} className="h-full w-full object-cover"/></button>)}</div>}
        </section>
        <section className="py-2"><p className="text-xs font-black tracking-[.25em] text-[#d7b86e]">{categoryNames[product.category] || "پسته ایرانی"}</p><h1 className="mt-4 text-4xl font-black md:text-5xl">{product.name}</h1><p className="mt-5 text-sm leading-9 text-white/60">{product.short_description}</p>
          <div className="mt-8 rounded-2xl border border-[#d7b86e]/25 bg-[#1a2921] p-6"><h2 className="text-lg font-black">درخواست خرید عمده</h2><p className="mt-3 text-sm leading-8 text-white/55">قیمت و شرایط عرضه بر اساس سایز، کیفیت، حجم سفارش، نوع بسته‌بندی و مقصد تعیین می‌شود. برای دریافت پیشنهاد تجاری، مستقیماً پیام دهید.</p><a href={`${WHATSAPP}?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" className="mt-5 inline-flex w-full items-center justify-center gap-3 rounded-xl bg-[#d7b86e] px-6 py-4 font-black text-[#17231b]"><MessageCircle size={19}/> دریافت قیمت و مشخصات در واتساپ</a></div>
          {product.specifications?.length ? <div className="mt-7"><h2 className="font-black">سایزبندی و مشخصات قابل عرضه</h2><div className="mt-3 flex flex-wrap gap-2">{product.specifications.map((spec) => <span key={spec} className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm">{spec}</span>)}</div></div> : null}
        </section>
      </div>
      {product.video_url && <section className="mt-12"><h2 className="mb-4 flex items-center gap-2 text-xl font-black"><Video className="text-[#d7b86e]"/> ویدیوی معرفی محصول</h2><video controls playsInline preload="metadata" className="max-h-[620px] w-full rounded-3xl border border-white/10 bg-black"><source src={product.video_url} type="video/mp4"/>مرورگر شما از پخش ویدیو پشتیبانی نمی‌کند.</video></section>}
      {product.description && <section className="mt-12 rounded-3xl border border-white/10 bg-[#19271f] p-6 md:p-9"><h2 className="flex items-center gap-2 text-xl font-black"><Images className="text-[#d7b86e]"/> توضیحات و مشخصات محصول</h2><p className="mt-4 whitespace-pre-line text-sm leading-9 text-white/60">{product.description}</p></section>}
    </div>
  </main>;
}
