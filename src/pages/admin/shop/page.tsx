import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { ArrowDown, ArrowUp, Check, ImagePlus, Pencil, Plus, RefreshCw, Save, Trash2, X, ExternalLink, Star } from "lucide-react";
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
  is_featured: boolean; is_active: boolean; sort_order: number;
};
type Draft = {
  name: string; slug: string; category: string; short_description: string;
  description: string; cover_image: string; gallery_urls: string[];
  video_url: string; specifications: string; is_featured: boolean; is_active: boolean; sort_order: number;
};
const emptyDraft = (): Draft => ({
  name: "", slug: "", category: "akbari", short_description: "", description: "",
  cover_image: "", gallery_urls: [], video_url: "", specifications: "",
  is_featured: false, is_active: false, sort_order: 0,
});
const slugify = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

async function compressProductImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file);
  const maxDimension = 1600;
  const scale = Math.min(1, maxDimension / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) { bitmap.close(); throw new Error("مرورگر امکان فشرده‌سازی تصویر را فراهم نکرد."); }
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((result) => result ? resolve(result) : reject(new Error("تبدیل تصویر به WebP ناموفق بود.")), "image/webp", 0.82));
  const safeName = file.name.replace(/\.[^.]+$/u, "") + ".webp";
  return new File([blob], safeName, { type: "image/webp", lastModified: Date.now() });
}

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
      .select("id,name,slug,category,short_description,description,cover_image,gallery_urls,video_url,specifications,is_featured,is_active,sort_order")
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
      cover_image: product.cover_image || "", gallery_urls: product.gallery_urls || [],
      video_url: product.video_url || "", specifications: (product.specifications || []).join("\n"),
      is_featured: product.is_featured, is_active: product.is_active, sort_order: product.sort_order ?? 0,
    });
    setNotice("");
  };

  const uploadImages = async (event: ChangeEvent<HTMLInputElement>, kind: "cover" | "gallery") => {
    const input = event.currentTarget;
    const files = Array.from(input.files ?? []);
    if (!files.length) return;
    if (files.length > 12) {
      setNotice("در هر نوبت حداکثر ۱۲ تصویر انتخاب کنید.");
      input.value = "";
      return;
    }
    const allowed = ["image/jpeg", "image/png", "image/webp"];
    const invalid = files.find((file) => !allowed.includes(file.type) || file.size > 15 * 1024 * 1024);
    if (invalid) {
      setNotice("فقط تصاویر JPG، PNG یا WebP با حجم حداکثر ۱۵ مگابایت هستند؛ تصاویر پس از انتخاب به WebP و حداکثر عرض ۱۶۰۰ پیکسل تبدیل می‌شوند.");
      input.value = "";
      return;
    }

    setUploading(true);
    setNotice("");
    const uploadedUrls: string[] = [];
    let uploadFailure = "";
    try {
      for (const file of files) {
        const compressed = await compressProductImage(file);
        const extension = "webp";
        const productFolder = slugify(draft.slug || draft.name) || "new-product";
        const path = `shop-products/${productFolder}/${crypto.randomUUID()}.${extension}`;
        const { error } = await supabase.storage.from("site-assets").upload(path, compressed, {
          cacheControl: "31536000",
          upsert: false,
          contentType: "image/webp",
        });
        if (error) {
          uploadFailure = error.message;
          break;
        }
        const { data } = supabase.storage.from("site-assets").getPublicUrl(path);
        uploadedUrls.push(data.publicUrl);
      }

      if (uploadedUrls.length) {
        // Every uploaded image is kept in the gallery. The first gallery image
        // also becomes the cover when the product does not have one yet.
        const nextGallery = kind === "cover"
          ? Array.from(new Set([uploadedUrls[0], ...draft.gallery_urls]))
          : Array.from(new Set([...draft.gallery_urls, ...uploadedUrls]));
        const nextCover = kind === "cover"
          ? uploadedUrls[0]
          : (draft.cover_image || uploadedUrls[0]);

        // Existing products are updated immediately, so the public catalog
        // receives the new image as soon as the upload finishes. New products
        // are saved with their image URLs by the single "Save product" action.
        if (editing && editing !== "new") {
          const { data, error } = await supabase
            .from("shop_products")
            .update({ cover_image: nextCover || null, gallery_urls: nextGallery })
            .eq("id", editing)
            .select("id,cover_image,gallery_urls")
            .single();

          if (error || !data) {
            setDraft((current) => ({ ...current, cover_image: nextCover, gallery_urls: nextGallery }));
            setNotice(`تصویر در فضای ذخیره‌سازی بارگذاری شد، اما اتصال آن به محصول ذخیره نشد: ${error?.message || "محصول پیدا نشد"}؛ دوباره ذخیره محصول را بزنید.`);
          } else {
            setDraft((current) => ({
              ...current,
              cover_image: data.cover_image || "",
              gallery_urls: data.gallery_urls || [],
            }));
            setProducts((current) => current.map((product) => product.id === data.id
              ? { ...product, cover_image: data.cover_image, gallery_urls: data.gallery_urls || [] }
              : product));
            setNotice("تصویر بارگذاری و به محصول متصل شد؛ تصویر اصلی و گالری در سایت به‌روزرسانی شدند.");
          }
        } else {
          setDraft((current) => ({ ...current, cover_image: nextCover, gallery_urls: nextGallery }));
          setNotice("تصویر بارگذاری شد و در تصویر اصلی و گالری قرار گرفت. برای ثبت محصول جدید، یک‌بار «ذخیره محصول» را بزنید.");
        }

        if (uploadFailure) {
          setNotice((current) => `${current} بارگذاری بعضی از فایل‌ها ناموفق بود: ${uploadFailure}`);
        }
      } else if (uploadFailure) {
        setNotice(`بارگذاری تصویر ناموفق بود: ${uploadFailure}`);
      }
    } catch (error) {
      setNotice(`بارگذاری تصویر انجام نشد: ${error instanceof Error ? error.message : "خطای نامشخص"}`);
    } finally {
      setUploading(false);
      input.value = "";
    }
  };

  const removeGalleryImage = (url: string) => {
    setDraft((current) => {
      const remaining = current.gallery_urls.filter((item) => item !== url);
      return {
        ...current,
        gallery_urls: remaining,
        cover_image: current.cover_image === url ? (remaining[0] || "") : current.cover_image,
      };
    });
  };

  const moveGalleryImage = (index: number, direction: -1 | 1) => {
    setDraft((current) => {
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= current.gallery_urls.length) return current;
      const next = [...current.gallery_urls];
      [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
      return { ...current, gallery_urls: next };
    });
  };

  const makeCoverImage = (url: string) => {
    setDraft((current) => ({ ...current, cover_image: url }));
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    const name = draft.name.trim();
    const slug = slugify(draft.slug || draft.name);
    if (name.length < 2 || !slug) { setNotice("نام محصول و نشانی انگلیسی معتبر الزامی است."); return; }
    const payload = {
      name, slug, category: draft.category, short_description: draft.short_description.trim(),
      description: draft.description.trim(), cover_image: draft.cover_image.trim() || null,
      gallery_urls: Array.from(new Set(draft.gallery_urls.map((value) => value.trim()).filter(Boolean))),
      video_url: draft.video_url.trim() || null,
      specifications: draft.specifications.split(/\r?\n/).map((value) => value.trim()).filter(Boolean),
      is_featured: draft.is_featured, is_active: draft.is_active, sort_order: Math.max(0, Number(draft.sort_order) || 0),
    };
    setSaving(true); setNotice("");
    const query = editing === "new"
      ? supabase.from("shop_products").insert(payload).select("id").single()
      : supabase.from("shop_products").update(payload).eq("id", editing).select("id").single();
    const { data, error } = await query;
    if (error || !data) {
      setNotice(`ذخیره محصول ناموفق بود: ${error?.message || "هیچ محصولی برای ذخیره پیدا نشد."}`);
      setSaving(false);
      return;
    }
    setEditing(null); setSaving(false); setNotice("اطلاعات کاتالوگ با موفقیت ذخیره شد."); await load();
  };

  const remove = async (product: Product) => {
    if (!window.confirm(`محصول «${product.name}» حذف شود؟`)) return;
    const { data, error } = await supabase.from("shop_products").delete().eq("id", product.id).select("id").single();
    if (error || !data) setNotice(`حذف انجام نشد: ${error?.message || "محصولی برای حذف پیدا نشد."}`);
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
        <div className="space-y-3 rounded-xl border border-slate-200 p-4">
          <h3 className="font-black">تصویر اصلی محصول</h3>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-emerald-300 bg-emerald-50 px-4 py-4 text-sm font-bold text-emerald-800">
            <ImagePlus size={18}/> {uploading ? "در حال بارگذاری..." : "انتخاب تصویر اصلی از کامپیوتر"}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => void uploadImages(event, "cover")} className="hidden" disabled={uploading}/>
          </label>
          <input value={draft.cover_image} onChange={(event) => setDraft({...draft, cover_image:event.target.value})} placeholder="یا آدرس مستقیم تصویر اصلی" dir="ltr" className="w-full rounded-xl border p-3 text-sm font-normal"/>
          {draft.cover_image ? <img src={draft.cover_image} alt="پیش‌نمایش تصویر اصلی" className="h-40 w-full rounded-xl border object-cover"/> : <p className="text-xs text-slate-500">برای این محصول هنوز تصویر اصلی انتخاب نشده است.</p>}
        </div>
        <div className="space-y-3 rounded-xl border border-slate-200 p-4">
          <h3 className="font-black">گالری تصاویر</h3>
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-emerald-300 bg-emerald-50 px-4 py-4 text-sm font-bold text-emerald-800">
            <ImagePlus size={18}/> انتخاب چند تصویر هم‌زمان
            <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(event) => void uploadImages(event, "gallery")} className="hidden" disabled={uploading}/>
          </label>
          <p className="text-xs leading-6 text-slate-500">حداکثر ۱۲ تصویر در هر نوبت؛ JPG، PNG یا WebP تا ۱۵ مگابایت. تصویر اول در صورت خالی بودن، تصویر اصلی هم می‌شود. در محصول موجود، اتصال تصویر خودکار ذخیره می‌شود؛ برای محصول جدید، یک‌بار «ذخیره محصول» را بزنید.</p>
          <textarea rows={3} value={draft.gallery_urls.join("\n")} onChange={(event) => setDraft({...draft, gallery_urls:event.target.value.split(/\r?\n/).map((value) => value.trim()).filter(Boolean)})} dir="ltr" placeholder="نشانی تصاویر دیگر؛ هر آدرس در یک خط" className="w-full rounded-xl border p-3 text-sm font-normal"/>
        </div>
      </div>
      {draft.gallery_urls.length > 0 && <section className="rounded-xl border border-slate-200 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-black">مدیریت گالری ({draft.gallery_urls.length} تصویر)</h3>
          <p className="text-xs text-slate-500">تصویر اصلی در صفحه محصول و کارت صفحه نخست نمایش داده می‌شود.</p>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {draft.gallery_urls.map((url, index) => {
            const isCover = draft.cover_image === url;
            return <article key={url} className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="relative aspect-square bg-slate-100">
                <img src={url} alt={`تصویر گالری ${index + 1}`} loading="lazy" className="h-full w-full object-cover"/>
                {isCover && <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-emerald-700 px-2 py-1 text-[10px] font-bold text-white"><Check size={12}/> تصویر اصلی</span>}
              </div>
              <div className="space-y-2 p-2">
                {!isCover && <button type="button" onClick={() => makeCoverImage(url)} className="w-full rounded-lg bg-emerald-50 px-2 py-2 text-xs font-bold text-emerald-800"><Star size={13} className="ml-1 inline"/> انتخاب به‌عنوان تصویر اصلی</button>}
                <div className="flex items-center justify-between gap-1">
                  <button type="button" disabled={index === 0} onClick={() => moveGalleryImage(index, -1)} aria-label="انتقال تصویر به بالا" className="rounded-lg border p-2 disabled:opacity-30"><ArrowUp size={14}/></button>
                  <span className="text-[11px] text-slate-500">{index + 1} از {draft.gallery_urls.length}</span>
                  <button type="button" disabled={index === draft.gallery_urls.length - 1} onClick={() => moveGalleryImage(index, 1)} aria-label="انتقال تصویر به پایین" className="rounded-lg border p-2 disabled:opacity-30"><ArrowDown size={14}/></button>
                  <button type="button" onClick={() => removeGalleryImage(url)} aria-label="حذف تصویر از گالری" className="rounded-lg border border-rose-200 p-2 text-rose-600"><Trash2 size={14}/></button>
                </div>
              </div>
            </article>;
          })}
        </div>
      </section>}
      <div className="grid gap-4 md:grid-cols-2">
        <label className="block text-sm font-bold">آدرس ویدیوی معرفی (MP4/WebM)<input value={draft.video_url} onChange={(e) => setDraft({...draft, video_url:e.target.value})} dir="ltr" placeholder="https://..." className="mt-2 w-full rounded-xl border p-3 font-normal"/><span className="mt-2 block text-xs font-normal text-slate-500">ویدیو باید از طریق یک نشانی عمومی قابل دسترسی باشد.</span></label>
        <label className="block text-sm font-bold">ترتیب نمایش در صفحه اصلی<input type="number" min="0" value={draft.sort_order} onChange={(event) => setDraft({...draft, sort_order:Number(event.target.value) || 0})} className="mt-2 w-full rounded-xl border p-3 font-normal"/><span className="mt-2 block text-xs font-normal text-slate-500">عدد کمتر زودتر نمایش داده می‌شود.</span></label>
      </div>
      <div className="flex flex-wrap gap-5 text-sm"><label className="flex items-center gap-2"><input type="checkbox" checked={draft.is_featured} onChange={(e) => setDraft({...draft, is_featured:e.target.checked})}/> محصول ویژه</label><label className="flex items-center gap-2"><input type="checkbox" checked={draft.is_active} onChange={(e) => setDraft({...draft, is_active:e.target.checked})}/> انتشار در کاتالوگ</label></div>
      <div className="flex gap-2"><button disabled={saving || uploading} className="flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 font-black text-white disabled:opacity-50"><Save size={18}/>{saving ? "در حال ذخیره..." : "ذخیره محصول"}</button><button type="button" onClick={() => setEditing(null)} className="rounded-xl border px-5 py-3 font-bold">انصراف</button></div>
    </form>}
    <section className="overflow-hidden rounded-2xl border bg-white"><div className="flex items-center justify-between border-b p-5"><h2 className="font-black">فهرست محصولات</h2><span className="text-xs text-slate-500">{products.length.toLocaleString("fa-IR")} محصول</span></div>
      {loading ? <p className="p-10 text-center text-slate-500">در حال بارگذاری...</p> : products.length === 0 ? <p className="p-10 text-center text-slate-500">هنوز محصولی ثبت نشده است.</p> :
      <div className="divide-y">{products.map((product) => <article key={product.id} className="flex flex-col gap-4 p-4 md:flex-row md:items-center md:p-5">
        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">{product.cover_image ? <img src={product.cover_image} alt={product.name} className="h-full w-full object-cover"/> : <div className="grid h-full place-items-center text-2xl">🥜</div>}</div>
        <div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="font-black">{product.name}</h3><span className={`rounded-full px-2 py-1 text-[11px] ${product.is_active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{product.is_active ? "منتشر شده" : "پیش‌نویس"}</span></div><p className="mt-1 text-xs text-slate-500">{CATEGORIES.find(([value]) => value === product.category)?.[1]} • {(product.specifications || []).length} مشخصه • {(product.gallery_urls || []).length} تصویر • ترتیب {product.sort_order}</p><div className="mt-2 flex flex-wrap gap-2">{(product.specifications || []).map((spec) => <span key={spec} className="rounded-lg border bg-slate-50 px-2 py-1 text-[11px]">{spec}</span>)}</div></div>
        <div className="flex gap-2"><Link to={`/shop/${product.slug}`} target="_blank" className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-bold"><ExternalLink size={15}/> مشاهده</Link><button onClick={() => startEdit(product)} className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-bold"><Pencil size={15}/> ویرایش</button><button onClick={() => void remove(product)} className="rounded-lg border border-rose-200 px-3 py-2 text-rose-600"><Trash2 size={16}/></button></div>
      </article>)}</div>}
    </section>
  </div>;
}
