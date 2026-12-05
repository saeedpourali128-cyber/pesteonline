import { useEffect, useMemo, useState } from "react";
import { Save } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { DEFAULT_PRICE_TABLE_DESIGN, normalizePriceTableDesign, PRICE_TABLE_DESIGN_KEY, type PriceTableDesign } from "@/lib/price-table-design";

export default function PriceTableDesignPanel() {
  const [design, setDesign] = useState<PriceTableDesign>(DEFAULT_PRICE_TABLE_DESIGN);
  const [groups, setGroups] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    Promise.all([
      supabase.from("site_settings").select("setting_value").eq("setting_key", PRICE_TABLE_DESIGN_KEY).maybeSingle(),
      supabase.from("pistachio_prices").select("variety").order("sort_order", { ascending: true }),
    ]).then(([settings, products]) => {
      if (!settings.error) setDesign(normalizePriceTableDesign(settings.data?.setting_value));
      const names = Array.from(new Set((products.data || []).map((item: { variety: string }) => item.variety)));
      setGroups(names);
    });
  }, []);
  const orderedGroups = useMemo(() => {
    const saved = design.groupOrder.filter((name) => groups.includes(name));
    return [...saved, ...groups.filter((name) => !saved.includes(name))];
  }, [design.groupOrder, groups]);
  const move = (index: number, direction: -1 | 1) => {
    const next = [...orderedGroups];
    const target = index + direction;
    if (target < 0 || target >= next.length) return;
    [next[index], next[target]] = [next[target], next[index]];
    setDesign((current) => ({ ...current, groupOrder: next }));
  };
  const save = async () => {
    setSaving(true); setMessage("");
    const { error } = await supabase.from("site_settings").upsert({ setting_key: PRICE_TABLE_DESIGN_KEY, setting_value: normalizePriceTableDesign({ ...design, groupOrder: orderedGroups }), is_public: true }, { onConflict: "setting_key" });
    setMessage(error ? "ذخیره تنظیمات انجام نشد: " + error.message : "تنظیمات ظاهری جدول ذخیره شد.");
    setSaving(false);
  };
  return (
    <section className="mb-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-lg font-black">تنظیمات ظاهری جدول قیمت</h2><p className="mt-1 text-sm text-slate-500">گروه‌بندی، شکل باکس‌ها و ترتیب نمایش ارقام را کنترل کن.</p></div>
        <button onClick={() => void save()} disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 text-sm font-black text-white disabled:opacity-50"><Save size={17} />{saving ? "در حال ذخیره..." : "ذخیره ظاهر جدول"}</button>
      </div>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 p-4">
          <p className="mb-3 text-sm font-bold">چیدمان جدول</p>
          {[{ value: "grouped", label: "گروه‌بندی با تیتر جدا" }, { value: "cards", label: "هر رقم داخل باکس مستقل" }, { value: "flat", label: "نمایش ساده بدون گروه" }].map((option) => <label key={option.value} className="mb-2 flex cursor-pointer items-center gap-2 text-sm"><input type="radio" name="price-layout" checked={design.layout === option.value} onChange={() => setDesign((current) => ({ ...current, layout: option.value as PriceTableDesign["layout"] }))} className="accent-emerald-600" />{option.label}</label>)}
          <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm"><input type="checkbox" checked={design.showRepeatedVariety} onChange={(event) => setDesign((current) => ({ ...current, showRepeatedVariety: event.target.checked }))} className="h-4 w-4 accent-emerald-600" />تکرار نام رقم کنار هر انس</label>
          <label className="mt-2 flex cursor-pointer items-center gap-2 text-sm"><input type="checkbox" checked={design.showGroupCount} onChange={(event) => setDesign((current) => ({ ...current, showGroupCount: event.target.checked }))} className="h-4 w-4 accent-emerald-600" />نمایش تعداد انس در عنوان گروه</label>
        </div>
        <div className="rounded-xl border border-slate-200 p-4"><p className="mb-2 text-sm font-bold">ترتیب گروه‌های پسته</p><p className="mb-3 text-xs text-slate-500">با فلش‌ها ترتیب باکس‌ها را تغییر بده.</p><div className="space-y-2">{orderedGroups.map((name, index) => <div key={name} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-sm font-bold"><span>{name}</span><span className="flex gap-1"><button type="button" disabled={index === 0} onClick={() => move(index, -1)} className="rounded bg-white px-2 py-1 disabled:opacity-30">↑</button><button type="button" disabled={index === orderedGroups.length - 1} onClick={() => move(index, 1)} className="rounded bg-white px-2 py-1 disabled:opacity-30">↓</button></span></div>)}</div></div>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2"><div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4"><strong className="text-emerald-900">پسته اکبری</strong><div className="mt-2 flex gap-2 text-xs"><span className="rounded bg-white px-2 py-1">۲۰–۲۲</span><span className="rounded bg-white px-2 py-1">۲۲–۲۴</span><span className="rounded bg-white px-2 py-1">۲۴–۲۶</span></div></div><div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4"><strong className="text-emerald-900">پسته فندقی</strong><div className="mt-2 flex gap-2 text-xs"><span className="rounded bg-white px-2 py-1">۲۸–۳۰</span><span className="rounded bg-white px-2 py-1">۳۰–۳۲</span></div></div></div>
      {message && <p className="mt-3 text-sm font-bold text-emerald-700">{message}</p>}
      <p className="mt-2 text-xs text-slate-500">تغییرات فقط روی نحوه نمایش جدول اثر می‌گذارد و قیمت‌ها و تاریخچه را تغییر نمی‌دهد.</p>
    </section>
  );
}