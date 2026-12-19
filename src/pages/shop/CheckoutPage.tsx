import { Link } from "react-router-dom";
import { ArrowRight, CreditCard, ShieldCheck } from "lucide-react";
import { formatToman, useShopCart } from "@/lib/shop-cart";

export default function CheckoutPage() {
  const { items, subtotal } = useShopCart();
  return <main dir="rtl" className="min-h-screen bg-[#fafaf7] text-slate-900"><header className="bg-slate-950 text-white"><div className="max-w-4xl mx-auto px-4 py-5"><Link to="/" className="font-black text-xl">Peste<span className="text-emerald-400">Online</span></Link></div></header>
    <div className="max-w-4xl mx-auto px-4 py-10"><Link to="/cart" className="inline-flex items-center gap-2 text-sm text-slate-500"><ArrowRight size={16}/> بازگشت به سبد خرید</Link><h1 className="text-3xl font-black mt-5">تکمیل سفارش</h1>
      {!items.length ? <div className="mt-8 rounded-2xl bg-white border border-slate-200 p-8 text-center"><p className="font-bold">سبد خرید شما خالی است.</p><Link to="/shop" className="inline-block mt-4 text-emerald-700 font-bold">رفتن به فروشگاه</Link></div> :
      <div className="grid md:grid-cols-[1fr_320px] gap-6 mt-8"><section className="rounded-2xl bg-white border border-slate-200 p-6"><CreditCard className="text-emerald-600" size={30}/><h2 className="font-black text-xl mt-4">درگاه پرداخت اینترنتی</h2><p className="text-sm leading-8 text-slate-600 mt-3">ساختار فروشگاه و سبد خرید آماده شده است؛ برای فعال‌کردن پرداخت واقعی باید پذیرندگی یکی از درگاه‌های پرداخت ایرانی مشخص و اطلاعات اتصال آن در بخش امن سرور ثبت شود. در حال حاضر هیچ مبلغی دریافت نمی‌شود و سفارش پرداخت‌نشده ثبت نخواهد شد.</p><div className="mt-5 rounded-xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900">پرداخت آنلاین هنوز فعال نیست. این صفحه عمداً سفارش یا تراکنش آزمایشی ایجاد نمی‌کند.</div><div className="flex items-center gap-2 text-xs text-slate-500 mt-5"><ShieldCheck size={17} className="text-emerald-600"/> پس از انتخاب درگاه، اعتبارسنجی مبلغ و تأیید تراکنش در سمت سرور انجام می‌شود.</div></section>
      <aside className="rounded-2xl bg-white border border-slate-200 p-6 h-fit"><h2 className="font-black">خلاصه سبد</h2>{items.map((item) => <div key={item.variantId} className="flex justify-between gap-3 text-sm mt-4"><span>{item.name} × {item.quantity}</span><span className="whitespace-nowrap">{formatToman(item.priceToman*item.quantity)}</span></div>)}<div className="border-t mt-5 pt-4 flex justify-between font-black"><span>جمع کالاها</span><span className="text-emerald-700">{formatToman(subtotal)} تومان</span></div></aside></div>}
    </div></main>;
}
