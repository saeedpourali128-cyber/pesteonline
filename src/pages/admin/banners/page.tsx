import { useCallback, useEffect, useRef, useState, type ChangeEvent } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Loader2, RefreshCw, Trash2, Upload } from "lucide-react";
import { supabase } from "@/lib/supabase";

const SETTING_KEY = "banner_gallery";
type Banner = { id: string; path: string; url: string; name: string; created_at: string };
const MAX_FILES = 12;
const MAX_FILE_SIZE = 15 * 1024 * 1024;

async function optimizeBanner(file: File): Promise<File> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("فقط فایل‌های JPG، PNG و WebP پذیرفته می‌شوند.");
  }
  if (file.size > MAX_FILE_SIZE) throw new Error("حجم هر تصویر باید حداکثر ۱۵ مگابایت باشد.");
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 2000 / bitmap.width, 1200 / bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) { bitmap.close(); throw new Error("مرورگر امکان پردازش تصویر را ندارد."); }
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const blob = await new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((value) => value ? resolve(value) : reject(new Error("فشرده‌سازی تصویر ناموفق بود.")), "image/webp", 0.84)
  );
  return new File([blob], file.name.replace(/\.[^.]+$/u, "") + ".webp", { type: "image/webp" });
}

export default function AdminBanners() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase.from("site_settings").select("setting_value").eq("setting_key", SETTING_KEY).maybeSingle();
    if (error) setNotice("دریافت گالری بنرها ناموفق بود: " + error.message);
    else setBanners(Array.isArray(data?.setting_value) ? data.setting_value as Banner[] : []);
    setLoading(false);
  }, []);

  useEffect(() => { void load(); }, [load]);

  const persist = async (next: Banner[]) => {
    const { error } = await supabase.from("site_settings").upsert(
      { setting_key: SETTING_KEY, setting_value: next, is_public: true },
      { onConflict: "setting_key" },
    );
    if (error) throw new Error(error.message);
    setBanners(next);
  };

  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const files = Array.from(input.files ?? []);
    input.value = "";
    if (!files.length) return;
    if (files.length > MAX_FILES) { setNotice("در هر نوبت حداکثر ۱۲ تصویر انتخاب کنید."); return; }

    setUploading(true);
    setNotice("");
    const added: Banner[] = [];
    try {
      for (const file of files) {
        const optimized = await optimizeBanner(file);
        const path = `site-banners/${crypto.randomUUID()}.webp`;
        const { error } = await supabase.storage.from("site-assets").upload(path, optimized, {
          cacheControl: "31536000", upsert: false, contentType: "image/webp",
        });
        if (error) throw new Error(error.message);
        const { data } = supabase.storage.from("site-assets").getPublicUrl(path);
        added.push({
          id: crypto.randomUUID(), path, url: data.publicUrl,
          name: file.name, created_at: new Date().toISOString(),
        });
      }
      await persist([...banners, ...added]);
      setNotice(`${added.length} تصویر با موفقیت در گالری مستقل بنرها بارگذاری شد.`);
    } catch (error) {
      setNotice("بارگذاری کامل نشد: " + (error instanceof Error ? error.message : "خطای نامشخص"));
    } finally {
      setUploading(false);
    }
  };

  const move = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= banners.length) return;
    const next = [...banners];
    [next[index], next[target]] = [next[target], next[index]];
    try { await persist(next); setNotice("ترتیب گالری ذخیره شد."); }
    catch (error) { setNotice("ذخیره ترتیب ناموفق بود: " + (error instanceof Error ? error.message : "خطا")); }
  };

  const remove = async (banner: Banner) => {
    if (!window.confirm(`تصویر «${banner.name}» از گالری بنرها حذف شود؟`)) return;
    const next = banners.filter((item) => item.id !== banner.id);
    try {
      await persist(next);
      const { error } = await supabase.storage.from("site-assets").remove([banner.path]);
      setNotice(error ? "تصویر از گالری جدا شد، اما حذف فایل ذخیره‌شده ناموفق بود: " + error.message : "تصویر از گالری و فضای ذخیره‌سازی حذف شد.");
    } catch (error) {
      setNotice("حذف تصویر ناموفق بود: " + (error instanceof Error ? error.message : "خطا"));
    }
  };

  return <div dir="rtl" className="mx-auto max-w-[1500px] p-4 md:p-8">
    <header className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-center">
      <div>
        <p className="text-sm font-bold text-emerald-700">مدیریت رسانه‌های سایت</p>
        <h1 className="mt-1 text-3xl font-black">گالری مستقل تصاویر بنر</h1>
        <p className="mt-2 text-sm leading-7 text-slate-500">این گالری کاملاً جدا از تصاویر و گالری محصولات ذخیره می‌شود. بارگذاری در فضای ذخیره‌سازی سایت انجام می‌شود.</p>
      </div>
      <div className="flex gap-2">
        <button onClick={() => void load()} className="flex items-center gap-2 rounded-xl border bg-white px-4 py-3 font-bold"><RefreshCw size={17}/> بروزرسانی</button>
        <button onClick={() => inputRef.current?.click()} disabled={uploading} className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-black text-white disabled:opacity-50"><Upload size={18}/>{uploading ? "در حال بارگذاری..." : "بارگذاری تصاویر بنر"}</button>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => void upload(event)} className="hidden" />
      </div>
    </header>

    {notice && <div role="status" className="mb-5 rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900">{notice}</div>}

    <section className="mb-6 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-5">
      <div className="flex items-start gap-3">
        <ImagePlus className="mt-1 text-emerald-700" size={22}/>
        <div><h2 className="font-black text-emerald-950">راهنمای بارگذاری</h2><p className="mt-1 text-sm leading-7 text-emerald-900">تا ۱۲ تصویر در هر نوبت انتخاب کن. فرمت JPG، PNG یا WebP و حداکثر حجم اولیه هر فایل ۱۵ مگابایت است. تصاویر به WebP و ابعاد مناسب بنر تبدیل می‌شوند. ترتیب نمایش را با فلش‌ها تغییر بده.</p></div>
      </div>
    </section>

    {loading ? <div className="flex items-center justify-center gap-3 rounded-2xl border bg-white p-12 text-slate-500"><Loader2 className="animate-spin"/> در حال دریافت تصاویر...</div>
      : banners.length === 0 ? <div className="rounded-2xl border-2 border-dashed bg-white p-12 text-center"><ImagePlus className="mx-auto text-slate-300" size={42}/><h2 className="mt-4 font-black">گالری بنرها هنوز خالی است</h2><p className="mt-2 text-sm text-slate-500">برای شروع، تصاویر بنر سایت را بارگذاری کن.</p><button onClick={() => inputRef.current?.click()} className="mt-5 rounded-xl bg-emerald-600 px-5 py-3 font-bold text-white">انتخاب تصاویر</button></div>
      : <><div className="mb-3 flex items-center justify-between"><h2 className="font-black">تصاویر بارگذاری‌شده</h2><span className="text-sm text-slate-500">{banners.length} تصویر</span></div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {banners.map((banner, index) => <article key={banner.id} className="overflow-hidden rounded-2xl border bg-white shadow-sm">
            <div className="relative aspect-[16/9] bg-slate-100"><img src={banner.url} alt={banner.name} loading="lazy" className="h-full w-full object-cover"/><span className="absolute right-3 top-3 rounded-lg bg-slate-950/75 px-2 py-1 text-xs font-bold text-white">بنر {index + 1}</span></div>
            <div className="space-y-3 p-4"><p className="truncate text-sm font-bold" title={banner.name}>{banner.name}</p><div className="flex items-center justify-between gap-2"><div className="flex gap-2"><button type="button" disabled={index === 0} onClick={() => void move(index, -1)} aria-label="انتقال به بالا" className="rounded-lg border p-2 disabled:opacity-30"><ArrowUp size={16}/></button><button type="button" disabled={index === banners.length - 1} onClick={() => void move(index, 1)} aria-label="انتقال به پایین" className="rounded-lg border p-2 disabled:opacity-30"><ArrowDown size={16}/></button></div><button type="button" onClick={() => void remove(banner)} className="flex items-center gap-2 rounded-lg border border-rose-200 px-3 py-2 text-sm font-bold text-rose-600"><Trash2 size={15}/> حذف</button></div></div>
          </article>)}
        </div></>}
  </div>;
}
