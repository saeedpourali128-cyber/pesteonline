import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { RefreshCw, Save, Eye, Globe2 } from "lucide-react";
import { Link } from "react-router-dom";
import { supabase } from "@/lib/supabase";

const pages = [
  ["about", "درباره مجموعه"], ["quality", "کنترل کیفیت"], ["sourcing", "تأمین و آماده‌سازی"],
  ["export", "خدمات صادرات"], ["contact", "تماس با ما"],
] as const;
const languages = [
  ["fa", "فارسی"], ["en", "English"], ["ar", "العربية"], ["ru", "Русский"], ["zh", "中文"],
] as const;
type Block = { title: string; text: string };
type Draft = {
  title: string; intro: string; blocks: Block[]; cta: string;
  products_label: string; footer_text: string; is_published: boolean;
  hero_image_url: string; gallery_urls: string[]; video_url: string;
};
const emptyDraft = (): Draft => ({
  title: "", intro: "", blocks: [], cta: "", products_label: "", footer_text: "", is_published: false,
  hero_image_url: "", gallery_urls: [], video_url: "",
});
const pagePath: Record<string, string> = {
  about: "about", quality: "quality", sourcing: "sourcing",
  export: "export-services", contact: "contact",
};

export default function AdminSiteContent() {
  const [pageKey, setPageKey] = useState("about");
  const [language, setLanguage] = useState("fa");
  const [draft, setDraft] = useState<Draft>(emptyDraft());
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setNotice("");
    const { data, error } = await supabase.from("site_content")
      .select("title,intro,blocks,cta,products_label,footer_text,is_published,hero_image_url,gallery_urls,video_url")
      .eq("page_key", pageKey).eq("language_code", language).maybeSingle();
    if (error) {
      setNotice(`دریافت محتوا ناموفق بود: ${error.message}`);
      setDraft(emptyDraft());
    } else if (data) {
      setDraft({
        title: data.title || "", intro: data.intro || "",
        blocks: Array.isArray(data.blocks) ? data.blocks as Block[] : [],
        cta: data.cta || "", products_label: data.products_label || "",
        footer_text: data.footer_text || "", is_published: Boolean(data.is_published),
        hero_image_url: data.hero_image_url || "", gallery_urls: Array.isArray(data.gallery_urls) ? data.gallery_urls : [],
        video_url: data.video_url || "",
      });
      setNotice("محتوای ذخیره‌شده بارگذاری شد.");
    } else {
      setDraft(emptyDraft());
      setNotice("برای این زبان و صفحه هنوز محتوای اختصاصی ذخیره نشده است؛ نسخه پیش‌فرض سایت نمایش داده می‌شود.");
    }
    setLoading(false);
  }, [pageKey, language]);

  useEffect(() => { void load(); }, [load]);

  const update = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (draft.title.trim().length < 2 || !draft.intro.trim()) {
      setNotice("عنوان و متن معرفی صفحه الزامی است.");
      return;
    }
    setSaving(true);
    const payload = {
      page_key: pageKey, language_code: language,
      title: draft.title.trim(), intro: draft.intro.trim(),
      blocks: draft.blocks.filter((block) => block.title.trim() && block.text.trim()),
      cta: draft.cta.trim(), products_label: draft.products_label.trim(),
      footer_text: draft.footer_text.trim(), is_published: draft.is_published,
      hero_image_url: draft.hero_image_url.trim() || null, gallery_urls: draft.gallery_urls,
      video_url: draft.video_url.trim() || null,
    };
    const { error } = await supabase.from("site_content")
      .upsert(payload, { onConflict: "page_key,language_code" });
    setSaving(false);
    setNotice(error ? `ذخیره انجام نشد: ${error.message}` : "محتوا با موفقیت ذخیره شد.");
  };


  const uploadMedia = async (event: ChangeEvent<HTMLInputElement>, kind: "hero" | "gallery" | "video") => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;
    const allowed = kind === "video" ? ["video/mp4", "video/webm"] : ["image/jpeg", "image/png", "image/webp"];
    const maxSize = kind === "video" ? 50 * 1024 * 1024 : 5 * 1024 * 1024;
    const invalid = files.find((file) => !allowed.includes(file.type) || file.size > maxSize);
    if (invalid) {
      setNotice(kind === "video" ? "فقط MP4 یا WebM تا سقف ۵۰ مگابایت مجاز است." : "فقط JPG، PNG یا WebP تا سقف ۵ مگابایت مجاز است.");
      event.target.value = "";
      return;
    }
    setUploading(true);
    setNotice("");
    const urls: string[] = [];
    for (const file of files) {
      const ext = file.name.split(".").pop()?.toLowerCase() || (kind === "video" ? "mp4" : "jpg");
      const path = `corporate-pages/${pageKey}/${language}/${kind}-${crypto.randomUUID()}.${ext}`;
      const { error } = await supabase.storage.from("site-assets").upload(path, file, { cacheControl: "3600", upsert: false });
      if (error) {
        setNotice(`بارگذاری فایل ناموفق بود: ${error.message}`);
        break;
      }
      urls.push(supabase.storage.from("site-assets").getPublicUrl(path).data.publicUrl);
    }
    if (urls.length) {
      if (kind === "hero") update("hero_image_url", urls[0]);
      if (kind === "video") update("video_url", urls[0]);
      if (kind === "gallery") update("gallery_urls", [...draft.gallery_urls, ...urls]);
      setNotice(kind === "gallery" ? `${urls.length} تصویر به گالری اضافه شد؛ برای ثبت نهایی ذخیره را بزنید.` : "فایل بارگذاری شد؛ برای ثبت نهایی ذخیره را بزنید.");
    }
    setUploading(false);
    event.target.value = "";
  };

  const addBlock = () => update("blocks", [...draft.blocks, { title: "", text: "" }]);
  const editBlock = (index: number, key: keyof Block, value: string) =>
    update("blocks", draft.blocks.map((block, i) => i === index ? { ...block, [key]: value } : block));

  return <div dir="rtl" className="mx-auto max-w-[1250px] p-4 md:p-8">
    <header className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-center">
      <div>
        <p className="text-sm font-bold text-emerald-700">مدیریت محتوای سایت</p>
        <h1 className="mt-1 text-3xl font-black">ویرایش صفحات شرکتی</h1>
        <p className="mt-2 text-sm text-slate-500">متن هر صفحه را جداگانه برای پنج زبان ویرایش و منتشر کنید.</p>
      </div>
      <Link to={`/${language === "fa" ? "" : language + "/"}${pagePath[pageKey]}`} target="_blank"
        className="inline-flex items-center gap-2 rounded-xl border bg-white px-4 py-3 text-sm font-bold">
        <Eye size={17}/> مشاهده صفحه
      </Link>
    </header>

    <section className="mb-5 grid gap-4 rounded-2xl border bg-white p-5 md:grid-cols-2">
      <label className="text-sm font-bold">صفحه موردنظر
        <select value={pageKey} onChange={(e) => setPageKey(e.target.value)}
          className="mt-2 w-full rounded-xl border p-3 font-normal">
          {pages.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
      <label className="text-sm font-bold"><span className="inline-flex items-center gap-2"><Globe2 size={16}/> زبان محتوا</span>
        <select value={language} onChange={(e) => setLanguage(e.target.value)}
          className="mt-2 w-full rounded-xl border p-3 font-normal">
          {languages.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </label>
    </section>

    {notice && <div className="mb-5 rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900">{notice}</div>}

    <form onSubmit={(e) => void save(e)} className="space-y-5 rounded-2xl border bg-white p-5 shadow-sm md:p-7">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-black">متن اصلی صفحه</h2>
        <button type="button" onClick={() => void load()} disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-bold disabled:opacity-50">
          <RefreshCw size={14}/> بارگذاری مجدد
        </button>
      </div>
      <label className="block text-sm font-bold">عنوان اصلی
        <input value={draft.title} onChange={(e) => update("title", e.target.value)}
          className="mt-2 w-full rounded-xl border p-3 font-normal" required/>
      </label>
      <label className="block text-sm font-bold">متن معرفی
        <textarea rows={4} value={draft.intro} onChange={(e) => update("intro", e.target.value)}
          className="mt-2 w-full rounded-xl border p-3 font-normal" required/>
      </label>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-black">بخش‌های محتوایی صفحه</h2>
        <button type="button" onClick={addBlock}
          className="rounded-lg bg-emerald-50 px-4 py-2 text-sm font-bold text-emerald-800">افزودن بخش</button>
      </div>
      {draft.blocks.length === 0 && <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">هنوز بخشی ثبت نشده است. می‌توانید بخش جدید اضافه کنید؛ در غیر این صورت نسخه پیش‌فرض سایت نمایش داده می‌شود.</p>}
      {draft.blocks.map((block, index) => <div key={index} className="grid gap-3 rounded-xl border border-slate-200 p-4 md:grid-cols-[1fr_2fr_auto]">
        <label className="text-xs font-bold">عنوان بخش
          <input value={block.title} onChange={(e) => editBlock(index, "title", e.target.value)}
            className="mt-2 w-full rounded-lg border p-3 text-sm font-normal"/>
        </label>
        <label className="text-xs font-bold">توضیح بخش
          <textarea rows={3} value={block.text} onChange={(e) => editBlock(index, "text", e.target.value)}
            className="mt-2 w-full rounded-lg border p-3 text-sm font-normal"/>
        </label>
        <button type="button" onClick={() => update("blocks", draft.blocks.filter((_, i) => i !== index))}
          className="self-end rounded-lg border border-rose-200 px-3 py-3 text-xs font-bold text-rose-600">حذف</button>
      </div>)}
      <div className="grid gap-4 md:grid-cols-2">
        <label className="text-sm font-bold">متن دکمه واتساپ
          <input value={draft.cta} onChange={(e) => update("cta", e.target.value)}
            className="mt-2 w-full rounded-xl border p-3 font-normal"/>
        </label>
        <label className="text-sm font-bold">متن لینک محصولات
          <input value={draft.products_label} onChange={(e) => update("products_label", e.target.value)}
            className="mt-2 w-full rounded-xl border p-3 font-normal"/>
        </label>
      </div>
      <label className="block text-sm font-bold">متن پایین صفحه
        <input value={draft.footer_text} onChange={(e) => update("footer_text", e.target.value)}
          className="mt-2 w-full rounded-xl border p-3 font-normal"/>
      </label>
      <section className="space-y-5 rounded-2xl border border-emerald-100 bg-emerald-50/40 p-5">
        <div>
          <h2 className="text-lg font-black">تصاویر و ویدیوی صفحه</h2>
          <p className="mt-1 text-xs text-slate-500">رسانه‌ها برای همین صفحه و همین زبان ذخیره می‌شوند.</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="block text-sm font-bold">تصویر اصلی صفحه
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => void uploadMedia(e, "hero")} className="mt-2 block w-full rounded-xl border bg-white p-3 text-xs"/>
            <input value={draft.hero_image_url} onChange={(e) => update("hero_image_url", e.target.value)} placeholder="یا آدرس مستقیم تصویر" className="mt-2 w-full rounded-xl border bg-white p-3 text-xs font-normal"/>
            {draft.hero_image_url && <img src={draft.hero_image_url} alt="پیش‌نمایش تصویر اصلی" className="mt-3 h-36 w-full rounded-xl object-cover"/>}
          </label>
          <label className="block text-sm font-bold">ویدیوی معرفی
            <input type="file" accept="video/mp4,video/webm" onChange={(e) => void uploadMedia(e, "video")} className="mt-2 block w-full rounded-xl border bg-white p-3 text-xs"/>
            <input value={draft.video_url} onChange={(e) => update("video_url", e.target.value)} placeholder="یا آدرس مستقیم ویدیو" className="mt-2 w-full rounded-xl border bg-white p-3 text-xs font-normal"/>
            {draft.video_url && <video src={draft.video_url} controls className="mt-3 max-h-40 w-full rounded-xl bg-black"/>}
          </label>
        </div>
        <label className="block text-sm font-bold">تصاویر گالری (امکان انتخاب چند فایل)
          <input type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={(e) => void uploadMedia(e, "gallery")} className="mt-2 block w-full rounded-xl border bg-white p-3 text-xs"/>
        </label>
        {draft.gallery_urls.length > 0 && <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {draft.gallery_urls.map((url, index) => <div key={url} className="relative">
            <img src={url} alt={`تصویر گالری ${index + 1}`} className="h-28 w-full rounded-lg object-cover"/>
            <button type="button" onClick={() => update("gallery_urls", draft.gallery_urls.filter((_, i) => i !== index))} className="mt-1 w-full rounded-lg border border-rose-200 py-1 text-xs text-rose-700">حذف تصویر</button>
          </div>)}
        </div>}
      </section>
      <label className="flex items-center gap-3 rounded-xl bg-slate-50 p-4 text-sm font-bold">
        <input type="checkbox" checked={draft.is_published}
          onChange={(e) => update("is_published", e.target.checked)} className="h-4 w-4"/>
        انتشار این نسخه زبانی در سایت (در صورت خاموش بودن، نسخه پیش‌فرض نمایش داده می‌شود)
      </label>
      <div className="flex flex-wrap gap-3">
        <button disabled={saving || loading || uploading}
          className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 font-black text-white disabled:opacity-50">
          <Save size={18}/>{uploading ? "در حال بارگذاری رسانه..." : saving ? "در حال ذخیره..." : "ذخیره و انتشار"}
        </button>
      </div>
    </form>
  </div>;
}
