import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { ImagePlus, Pencil, Plus, RefreshCw, Save, Trash2, X, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/lib/supabase";

const CATEGORIES = [
  ["akbari", "اکبری"], ["ahmad-aghaei", "احمدآقایی"], ["fandoghi", "فندقی"],
  ["kaleh-ghouchi", "کله‌قوچی"], ["badami", "بادامی"],
  ["pistachio-kernels", "مغز پسته"], ["other", "سایر محصولات"],
];
type Product = {
  id: string; name: string; slug: string; category: string;
  short_description: string; description: string; cover_image: string | null;
  gallery_urls: string[]; video_url: string | null; specifications: string[];
  is_featured: boolean; is_active: boolean;
};
type Draft = {
  name: string; slug: string; category: string; short_description: string;
  description: string; cover_image: string; gallery_urls: string;
  video_url: string; specifications: string; is_featured: boolean; is_active: boolean;
};
const emptyDraft = (): Draft => ({
  name: "", slug: "", category: "akbari", short_description: "", description: "",
  cover_image: "", gallery_urls: "", video_url: "", specifications: "",
  is_featured: false, is_active: false,
});
const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export default function AdminShop() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(emptyDraft());

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.from("shop_products")
      .select("id,name,slug,category,short_description,description,cover_image,gallery_urls,video_url,specifications,is_featured,is_active")
      .order("sort_order", { ascending: true });
    if (error) setNotice(`دریافت محصولات ناموفق بود: ${error.message}`);
    else setProducts((data || []) as Product[]);
    setLoading(false);
  }, []);
  useEffect(() => { void load(); }, [load]);

  const startNew = () => { setEditing("new"); setDraft(emptyDraft()); setNotice(""); };
  const startEdit = (product: Product) => {
    setEditing(product.id);
    setDraft({
      name: product.name, slug: product.slug, category: product.category,
      short_description: product.short_description || "", description: product.description || "",
      cover_image: product.cover_image || "", gallery_urls: (product.gallery_urls || []).join("\n"),
      video_url: product.video_url || "", specifications: (product.specifications || []).join("\n"),
      is_featured: product.is_featured, is_active: product.is_active,
    });
    setNotice("");
  };

  const uploadImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) { setNotice("فرمت مجاز تصویر فقط JPG، PNG یا WebP است."); return; }
    if (file.size > 5 * 1024 * 1024) { setNotice("حجم تصویر نباید بیشتر از ۵ مگابایت باشد."); return; }
    setUploading(true);
    const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const path = `shop-products/${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from("site-assets").upload(path, file, { cacheControl: "3600", upsert: false });
    if (error) setNotice(`بارگذاری تصویر ناموفق بود: ${error.message}`);
    else {
      const { data } = supabase.storage.from("site-assets").getPublicUrl(path);
      setDraft((current) => ({ ...current, cover_image: data.publicUrl }));
      setNotice("تصویر اصلی بارگذاری شد.");
    }
    setUploading(false);
    event.target.value = "";
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    const name = draft.name.trim();
    const slug = slugify(draft.slug || draft.name);
    if (name.length < 2 || !slug) { setNotice("نام محصول و نشانی انگلیسی معتبر الزامی است."); return; }
    const payload = {
      name, slug, category: draft.category, short_description: draft.short_description.trim(),
      description: draft.description.trim(), cover_image: draft.cover_image.trim() || null,
      gallery_urls: draft.gallery_urls.split(/\r?\n/).map((value) => value.trim()).filter(Boolean),
      video_url: draft.video_url.trim() || null,
      specifications: draft.specifications.split(/\r?\n/).map((value) => value.trim()).filter(Boolean),
      is_featured: draft.is_featured, is_active: draft.is_active,
    };
    setSaving(true); setNotice("");
    const query = editing === "new"
      ? supabase.from("shop_products").insert(payload)
      : supabase.from("shop_products").update(payload).eq("id", editing);
    const { error } = await query;
    if (error) { setNotice(`ذخیره محصول ناموفق بود: ${error.message}`); setSaving(false); return; }
    setEditing(null); setSaving(false); setNotice("اطلاعات کاتالوگ با موفقیت ذخیره شد."); await load();
  };

  const remove = async (product: Product) => {
    if (!window.confirm(`محصول «${product.name}» حذف شود؟`)) return;
    const { error } = await supabase.from("shop_products").delete().eq("id", product.id);
    if (error) setNotice(`حذف انجام نشد: ${error.message}`);
    else { setNotice("محصول حذف شد."); await load(); }
  };

  return <div dir="rtl" className="mx-auto max-w-[1500px] p-4 md:p-8">
    <header className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-center">
      <div><p className="text-sm font-bold text-emerald-700">مدیریت کاتالوگ</p><h1 className="mt-1 text-3xl font-black">محصولات عمده‌فروشی</h1><p className="mt-2 text-sm text-slate-500">مدیریت دسته‌بندی، سایزبندی، مشخصات فنی، تصاویر و ویدیوی محصولات</p></div>
      <div className="flex gap-2"><button onClick={() => void load()} className="flex items-center gap-2 rounded-xl border bg-white px-4 py-3 font-bold"><RefreshCw size={17}/> بروزرسانی</button><button onClick={startNew} className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-black text-white"><Plus size={18}/> افزودن محصول</button></div>
    </header>
    {notice && <div className="mb-5 rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900">{notice}</div>}
    {editing && <form onSubmit={(event) => void save(event)} className="mb-7 space-y-5 rounded-2xl border bg-white p-5 shadow-sm md:p-7">
      <div className="flex items-center justify-between"><h2 className="text-xl font-black">{editing === "new" ? "محصول جدید" : "ویرایش محصول"}</h2><button type="button" onClick={() => setEditing(null)} className="p-2 text-slate-500"><X/></button></div>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="text-sm font-bold">نام محصول<input required value={draft.name} onChange={(e) => setDraft({...draft, name:e.target.value})} className="mt-2 w-full rounded-xl border p-3 font-normal"/></label>
        <label className="text-sm font-bold">نشانی انگلیسی<input required dir="ltr" value={draft.slug} onChange={(e) => setDraft({...draft, slug:e.target.value})} placeholder="iranian-akbari-pistachio" className="mt-2 w-full rounded-xl border p-3 font-normal"/></label>
        <label className="text-sm font-bold">دسته‌بندی<select value={draft.category} onChange={(e) => setDraft({...draft, category:e.target.value})} className="mt-2 w-full rounded-xl border p-3 font-normal">{CATEGORIES.map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label className="text-sm font-bold">توضیح کوتاه<input value={draft.short_description} onChange={(e) => setDraft({...draft, short_description:e.target.value})} className="mt-2 w-full rounded-xl border p-3 font-normal"/></label>
      </div>
      <label className="block text-sm font-bold">سایزبندی و مشخصات عمده‌فروشی (هر مورد در یک خط)<textarea rows={4} value={draft.specifications} onChange={(e) => setDraft({...draft, specifications:e.target.value})} placeholder={"فندقی ۲۸-۳۰\nفندقی ۳۰-۳۲\nمغز سبز دستچین"} className="mt-2 w-full rounded-xl border p-3 font-normal"/></label>
      <label className="block text-sm font-bold">توضیحات کامل و مشخصات فنی<textarea rows={5} value={draft.description} onChange={(e) => setDraft({...draft, description:e.target.value})} className="mt-2 w-full rounded-xl border p-3 font-normal"/></label>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block text-sm font-bold">آدرس تصاویر گالری (هر آدرس در یک خط)<textarea rows={4} value={draft.gallery_urls} onChange={(e) => setDraft({...draft, gallery_urls:e.target.value})} dir="ltr" placeholder="https://..." className="mt-2 w-full rounded-xl border p-3 font-normal"/></label>
        <label className="block text-sm font-bold">آدرس ویدیوی معرفی (MP4)<input value={draft.video_url} onChange={(e) => setDraft({...draft, video_url:e.target.value})} dir="ltr" placeholder="https://..." className="mt-2 w-full rounded-xl border p-3 font-normal"/><span className="mt-2 block text-xs font-normal text-slate-500">ویدیو باید از طریق یک نشانی عمومی قابل دسترسی باشد.</span></label>
      </div>
      <div className="flex flex-wrap items-center gap-4"><label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold"><ImagePlus size={18}/> {uploading ? "در حال بارگذاری..." : "بارگذاری تصویر اصلی"}<input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => void uploadImage(e)} className="hidden" disabled={uploading}/></label><input value={draft.cover_image} onChange={(e) => setDraft({...draft, cover_image:e.target.value})} placeholder="یا آدرس تصویر اصلی" dir="ltr" className="min-w-[260px] flex-1 rounded-xl border p-3 text-sm font-normal"/></div>
      {draft.cover_image && <img src={draft.cover_image} alt="پیش‌نمایش محصول" className="h-32 w-32 rounded-xl border object-cover"/>}
      <div className="flex flex-wrap gap-5 text-sm"><label className="flex items-center gap-2"><input type="checkbox" checked={draft.is_featured} onChange={(e) => setDraft({...draft, is_featured:e.target.checked})}/> محصول ویژه</label><label className="flex items-center gap-2"><input type="checkbox" checked={draft.is_active} onChange={(e) => setDraft({...draft, is_active:e.target.checked})}/> انتشار در کاتالوگ</label></div>
      <div className="flex gap-2"><button disabled={saving || uploading} className="flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 font-black text-white disabled:opacity-50"><Save size={18}/>{saving ? "در حال ذخیره..." : "ذخیره محصول"}</button><button type="button" onClick={() => setEditing(null)} className="rounded-xl border px-5 py-3 font-bold">انصراف</button></div>
    </form>}
    <section className="overflow-hidden rounded-2xl border bg-white"><div className="flex items-center justify-between border-b p-5"><h2 className="font-black">فهرست محصولات</h2><span className="text-xs text-slate-500">{products.length.toLocaleString("fa-IR")} محصول</span></div>
      {loading ? <p className="p-10 text-center text-slate-500">در حال بارگذاری...</p> : products.length === 0 ? <p className="p-10 text-center text-slate-500">هنوز محصولی ثبت نشده است.</p> :
      <div className="divide-y">{products.map((product) => <article key={product.id} className="flex flex-col gap-4 p-4 md:flex-row md:items-center md:p-5">
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">{product.cover_image ? <img src={product.cover_image} alt={product.name} className="h-full w-full object-cover"/> : <div className="grid h-full place-items-center text-2xl">🥜</div>}</div>
        <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="font-black">{product.name}</h3><span className={`rounded-full px-2 py-1 text-[11px] ${product.is_active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{product.is_active ? "منتشر شده" : "پیش‌نویس"}</span></div><p className="mt-1 text-xs text-slate-500">{CATEGORIES.find(([value]) => value === product.category)?.[1]} • {(product.specifications || []).length} مشخصه ثبت‌شده</p><div className="mt-2 flex flex-wrap gap-2">{(product.specifications || []).map((spec) => <span key={spec} className="rounded-lg border bg-slate-50 px-2 py-1 text-[11px]">{spec}</span>)}</div></div>
        <div className="flex gap-2"><Link to={`/shop/${product.slug}`} target="_blank" className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-bold"><ExternalLink size={15}/> مشاهده</Link><button onClick={() => startEdit(product)} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-bold"><Pencil size={15}/> ویرایش</button><button onClick={() => void remove(product)} className="rounded-lg border border-rose-200 px-3 py-2 text-rose-600"><Trash2 size={16}/></button></div>
      </article>)}</div>}
    </section>
  </div>;
}
