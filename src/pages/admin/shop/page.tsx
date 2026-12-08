import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { ImagePlus, Pencil, Plus, RefreshCw, Save, Trash2, X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { formatToman } from "@/lib/shop-cart";

const WEIGHTS = [500, 1000, 2000, 5000];
const CATEGORIES = [
  ["akbari","اکبری"],["ahmad-aghaei","احمدآقایی"],["fandoghi","فندقی"],
  ["kaleh-ghouchi","کله‌قوچی"],["badami","بادامی"],["pistachio-kernels","مغز پسته"],["other","سایر محصولات"],
];
type Variant = { id?: string; weight_grams: number; price_toman: string; compare_at_price_toman: string; stock_quantity: string; sku: string; is_active: boolean };
type Product = { id: string; name: string; slug: string; category: string; short_description: string; description: string; cover_image: string | null; gallery_urls: string[]; video_url: string | null; specifications: string[]; is_featured: boolean; is_active: boolean; variants: Array<{id:string;weight_grams:number;price_toman:number;compare_at_price_toman:number|null;stock_quantity:number;sku:string|null;is_active:boolean}> };
const blankVariants = (): Variant[] => WEIGHTS.map((weight) => ({ weight_grams: weight, price_toman: "", compare_at_price_toman: "", stock_quantity: "0", sku: "", is_active: true }));
const emptyDraft = () => ({ name: "", slug: "", category: "akbari", short_description: "", description: "", cover_image: "", gallery_urls: "", video_url: "", specifications: "", is_featured: false, is_active: false, variants: blankVariants() });
const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default function AdminShop() {
  const [products,setProducts] = useState<Product[]>([]);
  const [loading,setLoading] = useState(true);
  const [saving,setSaving] = useState(false);
  const [notice,setNotice] = useState("");
  const [editing,setEditing] = useState<string|null>(null);
  const [draft,setDraft] = useState(emptyDraft());
  const [uploading,setUploading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const {data,error} = await supabase.from("shop_products")
      .select("id,name,slug,category,short_description,description,cover_image,gallery_urls,video_url,specifications,is_featured,is_active,variants:shop_product_variants(id,weight_grams,price_toman,compare_at_price_toman,stock_quantity,sku,is_active)")
      .order("sort_order",{ascending:true});
    if(error) setNotice(`دریافت محصولات ناموفق بود: ${error.message}`);
    else setProducts((data||[]) as Product[]);
    setLoading(false);
  },[]);
  useEffect(()=>{void load();},[load]);

  const startNew = () => { setEditing("new"); setDraft(emptyDraft()); setNotice(""); };
  const startEdit = (product: Product) => {
    setEditing(product.id);
    setDraft({
      name: product.name, slug: product.slug, category: product.category,
      short_description: product.short_description || "", description: product.description || "",
      cover_image: product.cover_image || "", gallery_urls: (product.gallery_urls || []).join("\n"), video_url: product.video_url || "", specifications: (product.specifications || []).join("\n"), is_featured: product.is_featured, is_active: product.is_active,
      variants: WEIGHTS.map((weight) => {
        const item = product.variants.find((variant) => variant.weight_grams === weight);
        return item ? { id:item.id, weight_grams:weight, price_toman:String(item.price_toman),
          compare_at_price_toman:item.compare_at_price_toman == null ? "" : String(item.compare_at_price_toman),
          stock_quantity:String(item.stock_quantity), sku:item.sku || "", is_active:item.is_active } :
          { weight_grams:weight, price_toman:"", compare_at_price_toman:"", stock_quantity:"0", sku:"", is_active:true };
      }),
    });
    setNotice("");
  };

  const uploadImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if(!file) return;
    if(!file.type.startsWith("image/")) { setNotice("فقط فایل تصویری قابل بارگذاری است."); return; }
    if(file.size > 8*1024*1024) { setNotice("حجم تصویر نباید بیشتر از ۸ مگابایت باشد."); return; }
    setUploading(true);
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `shop-products/${crypto.randomUUID()}.${ext}`;
    const {error} = await supabase.storage.from("site-assets").upload(path,file,{cacheControl:"3600",upsert:false});
    if(error) setNotice(`بارگذاری تصویر ناموفق بود: ${error.message}`);
    else {
      const {data} = supabase.storage.from("site-assets").getPublicUrl(path);
      setDraft((current)=>({...current,cover_image:data.publicUrl}));
      setNotice("تصویر با موفقیت بارگذاری شد.");
    }
    setUploading(false);
    event.target.value = "";
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    const name = draft.name.trim();
    const slug = slugify(draft.slug || draft.name);
    if(name.length < 2 || !slug) { setNotice("نام محصول و نشانی انگلیسی معتبر الزامی است."); return; }
    const activeVariants = draft.variants.filter((item)=>item.is_active);
    if(draft.is_active && !activeVariants.some((item)=>Number(item.price_toman)>0)) { setNotice("برای انتشار محصول، حداقل یک وزن فعال با قیمت بیشتر از صفر وارد کن."); return; }
    for(const item of draft.variants) {
      if(item.price_toman && (!/^\d+$/.test(item.price_toman) || Number(item.price_toman)<0)) { setNotice("قیمت هر وزن باید عدد صحیح و غیرمنفی باشد."); return; }
      if(!/^\d+$/.test(item.stock_quantity) || Number(item.stock_quantity)<0) { setNotice("موجودی هر وزن باید عدد صحیح و غیرمنفی باشد."); return; }
      if(item.compare_at_price_toman && Number(item.compare_at_price_toman)<Number(item.price_toman)) { setNotice("قیمت قبل از تخفیف باید از قیمت فروش کمتر نباشد."); return; }
    }
    setSaving(true); setNotice("");
    const payload = { name, slug, category:draft.category, short_description:draft.short_description.trim(),
      description:draft.description.trim(), cover_image:draft.cover_image.trim() || null,
      gallery_urls:draft.gallery_urls.split(/\r?\n/).map((url)=>url.trim()).filter(Boolean), video_url:draft.video_url.trim() || null, specifications:draft.specifications.split(/\r?\n/).map((value)=>value.trim()).filter(Boolean),
      is_featured:draft.is_featured, is_active:draft.is_active };
    const query = editing === "new"
      ? supabase.from("shop_products").insert(payload).select("id").single()
      : supabase.from("shop_products").update(payload).eq("id",editing).select("id").single();
    const {data,error} = await query;
    if(error || !data) { setNotice(`ذخیره محصول ناموفق بود: ${error?.message || "پاسخ نامعتبر"}`); setSaving(false); return; }
    const variantRows = draft.variants.map((item)=>({
      ...(item.id ? {id:item.id} : {}), product_id:data.id, weight_grams:item.weight_grams,
      price_toman:Number(item.price_toman || 0), compare_at_price_toman:item.compare_at_price_toman ? Number(item.compare_at_price_toman) : null,
      stock_quantity:Number(item.stock_quantity || 0), sku:item.sku.trim() || null, is_active:item.is_active,
    }));
    const {error:variantError} = await supabase.from("shop_product_variants").upsert(variantRows,{onConflict:"product_id,weight_grams"});
    if(variantError) { setNotice(`محصول ذخیره شد اما وزن‌ها ذخیره نشدند: ${variantError.message}`); setSaving(false); await load(); return; }
    setEditing(null); setSaving(false); setNotice("محصول و وزن‌های بسته‌بندی ذخیره شدند."); await load();
  };

  const remove = async (product: Product) => {
    if(!window.confirm(`محصول «${product.name}» حذف شود؟`)) return;
    const {error} = await supabase.from("shop_products").delete().eq("id",product.id);
    if(error) setNotice(`حذف انجام نشد: ${error.message}`);
    else { setNotice("محصول حذف شد."); await load(); }
  };

  return <div dir="rtl" className="p-4 md:p-8 max-w-[1500px] mx-auto">
    <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-7"><div><p className="text-sm text-emerald-700 font-bold">مدیریت فروشگاه</p><h1 className="text-3xl font-black mt-1">کاتالوگ عمده‌فروشی</h1><p className="text-sm text-slate-500 mt-2">مدیریت مشخصات محصول، تصویر اصلی، گالری تصاویر و ویدیوی معرفی</p></div><div className="flex gap-2"><button onClick={()=>void load()} className="rounded-xl bg-white border px-4 py-3 font-bold flex items-center gap-2"><RefreshCw size={17}/> بروزرسانی</button><button onClick={startNew} className="rounded-xl bg-emerald-600 text-white px-5 py-3 font-black flex items-center gap-2"><Plus size={18}/> افزودن محصول</button></div></header>
    {notice && <div className="mb-5 rounded-xl bg-sky-50 border border-sky-200 text-sky-900 p-4 text-sm">{notice}</div>}
    {editing && <form onSubmit={(e)=>void save(e)} className="mb-7 rounded-2xl bg-white border border-slate-200 shadow-sm p-5 md:p-7 space-y-5">
      <div className="flex justify-between items-center"><h2 className="text-xl font-black">{editing==="new"?"محصول جدید":"ویرایش محصول"}</h2><button type="button" onClick={()=>setEditing(null)} className="p-2 text-slate-500"><X/></button></div>
      <div className="grid md:grid-cols-2 gap-4">
        <label className="text-sm font-bold">نام محصول<input required value={draft.name} onChange={(e)=>setDraft({...draft,name:e.target.value})} className="mt-2 w-full rounded-xl border p-3 font-normal"/></label>
        <label className="text-sm font-bold">نشانی انگلیسی (Slug)<input required dir="ltr" value={draft.slug} onChange={(e)=>setDraft({...draft,slug:e.target.value})} placeholder="iranian-akbari-pistachio" className="mt-2 w-full rounded-xl border p-3 font-normal"/></label>
        <label className="text-sm font-bold">دسته‌بندی<select value={draft.category} onChange={(e)=>setDraft({...draft,category:e.target.value})} className="mt-2 w-full rounded-xl border p-3 font-normal">{CATEGORIES.map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
        <label className="text-sm font-bold">توضیح کوتاه<input value={draft.short_description} onChange={(e)=>setDraft({...draft,short_description:e.target.value})} className="mt-2 w-full rounded-xl border p-3 font-normal"/></label>
      </div>
      <label className="block text-sm font-bold">توضیحات کامل<textarea rows={4} value={draft.description} onChange={(e)=>setDraft({...draft,description:e.target.value})} className="mt-2 w-full rounded-xl border p-3 font-normal"/></label>
      <label className="block text-sm font-bold">سایزبندی و مشخصات عمده‌فروشی (هر مورد در یک خط)<textarea rows={3} value={draft.specifications} onChange={(e)=>setDraft({...draft,specifications:e.target.value})} placeholder={"مثال: فندقی ۲۸-۳۰\nفندقی ۳۰-۳۲\nمغز سبز دستچین"} className="mt-2 w-full rounded-xl border p-3 font-normal"/></label>\n      <div className="grid gap-4 md:grid-cols-2"><label className="block text-sm font-bold">آدرس تصاویر گالری (هر آدرس در یک خط)<textarea rows={4} value={draft.gallery_urls} onChange={(e)=>setDraft({...draft,gallery_urls:e.target.value})} dir="ltr" placeholder="https://..." className="mt-2 w-full rounded-xl border p-3 font-normal"/></label><label className="block text-sm font-bold">آدرس ویدیوی معرفی محصول (MP4)<input value={draft.video_url} onChange={(e)=>setDraft({...draft,video_url:e.target.value})} dir="ltr" placeholder="https://..." className="mt-2 w-full rounded-xl border p-3 font-normal"/><span className="mt-2 block text-xs font-normal text-slate-500">ویدیو باید روی فضای میزبانی عمومی ویدیو قرار داشته باشد.</span></label></div>\n      <div className="flex flex-wrap items-center gap-4"><label className="inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold cursor-pointer"><ImagePlus size={18}/> {uploading?"در حال بارگذاری...":"بارگذاری تصویر محصول"}<input type="file" accept="image/*" onChange={(e)=>void uploadImage(e)} className="hidden" disabled={uploading}/></label><input value={draft.cover_image} onChange={(e)=>setDraft({...draft,cover_image:e.target.value})} placeholder="یا آدرس تصویر را وارد کن" dir="ltr" className="min-w-[260px] flex-1 rounded-xl border p-3 text-sm font-normal"/></div>
      {draft.cover_image && <img src={draft.cover_image} alt="پیش‌نمایش محصول" className="w-32 h-32 rounded-xl object-cover border"/>}
      <div><h3 className="font-black mb-3">قیمت و موجودی بسته‌بندی‌ها</h3><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-sm"><thead><tr className="bg-slate-50 text-slate-500"><th className="p-3 text-right">وزن</th><th className="p-3 text-right">قیمت فروش (تومان)</th><th className="p-3 text-right">قیمت قبل تخفیف</th><th className="p-3 text-right">موجودی</th><th className="p-3 text-right">SKU</th><th className="p-3">فعال</th></tr></thead><tbody>{draft.variants.map((item,index)=><tr key={item.weight_grams} className="border-t"><td className="p-3 font-bold">{item.weight_grams>=1000?`${item.weight_grams/1000} کیلوگرم`:`${item.weight_grams} گرم`}</td>{(["price_toman","compare_at_price_toman","stock_quantity","sku"] as const).map((field)=><td key={field} className="p-2"><input value={item[field]} onChange={(e)=>setDraft((current)=>({...current,variants:current.variants.map((v,i)=>i===index?{...v,[field]:e.target.value}:v)}))} dir={field==="sku"?"ltr":"rtl"} className="w-full rounded-lg border p-2" placeholder={field==="sku"?"اختیاری":"0"}/></td>)}<td className="p-3 text-center"><input type="checkbox" checked={item.is_active} onChange={(e)=>setDraft((current)=>({...current,variants:current.variants.map((v,i)=>i===index?{...v,is_active:e.target.checked}:v)}))}/></td></tr>)}</tbody></table></div><p className="text-xs text-slate-400 mt-2">وزن‌های پیش‌فرض: ۵۰۰ گرم، ۱، ۲ و ۵ کیلوگرم. وزن بدون قیمت با قیمت صفر ذخیره می‌شود و در صفحه عمومی قابل خرید نیست.</p></div>
      <div className="flex flex-wrap gap-5 text-sm"><label className="flex gap-2 items-center"><input type="checkbox" checked={draft.is_featured} onChange={(e)=>setDraft({...draft,is_featured:e.target.checked})}/> محصول ویژه</label><label className="flex gap-2 items-center"><input type="checkbox" checked={draft.is_active} onChange={(e)=>setDraft({...draft,is_active:e.target.checked})}/> انتشار در فروشگاه</label></div>
      <div className="flex gap-2"><button disabled={saving||uploading} className="rounded-xl bg-emerald-600 text-white px-6 py-3 font-black flex items-center gap-2 disabled:opacity-50"><Save size={18}/>{saving?"در حال ذخیره...":"ذخیره محصول"}</button><button type="button" onClick={()=>setEditing(null)} className="rounded-xl border px-5 py-3 font-bold">انصراف</button></div>
    </form>}
    <section className="rounded-2xl bg-white border border-slate-200 overflow-hidden"><div className="p-5 border-b flex items-center justify-between"><h2 className="font-black">فهرست محصولات</h2><span className="text-xs text-slate-500">{products.length.toLocaleString("fa-IR")} محصول</span></div>{loading?<p className="p-10 text-center text-slate-500">در حال بارگذاری...</p>:products.length===0?<p className="p-10 text-center text-slate-500">هنوز محصولی ثبت نشده است.</p>:<div className="divide-y">{products.map((product)=><article key={product.id} className="p-4 md:p-5 flex flex-col md:flex-row md:items-center gap-4"><div className="w-16 h-16 rounded-xl bg-slate-100 overflow-hidden shrink-0">{product.cover_image?<img src={product.cover_image} alt={product.name} className="w-full h-full object-cover"/>:<div className="h-full grid place-items-center text-2xl">🥜</div>}</div><div className="flex-1 min-w-0"><div className="flex flex-wrap items-center gap-2"><h3 className="font-black">{product.name}</h3><span className={`text-[11px] rounded-full px-2 py-1 ${product.is_active?"bg-emerald-50 text-emerald-700":"bg-slate-100 text-slate-500"}`}>{product.is_active?"منتشر شده":"پیش‌نویس"}</span></div><p className="text-xs text-slate-500 mt-1">{CATEGORIES.find(([value])=>value===product.category)?.[1]} • {product.variants.length} وزن</p><div className="flex flex-wrap gap-2 mt-2">{product.variants.map((v)=><span key={v.id} className="text-[11px] rounded-lg bg-slate-50 border px-2 py-1">{v.weight_grams>=1000?`${v.weight_grams/1000}kg`:`${v.weight_grams}g`} · {formatToman(v.price_toman)} تومان · موجودی {v.stock_quantity}</span>)}</div></div><div className="flex gap-2"><button onClick={()=>startEdit(product)} className="rounded-lg border px-3 py-2 text-sm font-bold flex items-center gap-2"><Pencil size={15}/> ویرایش</button><button onClick={()=>void remove(product)} className="rounded-lg border border-rose-200 text-rose-600 px-3 py-2"><Trash2 size={16}/></button></div></article>)}</div>}</section>
  </div>;
}
