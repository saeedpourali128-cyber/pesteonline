import { useCallback, useEffect, useState } from "react";
import { RefreshCw, PackageCheck } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { formatToman } from "@/lib/shop-cart";

type Order = { id:string; order_number:string; customer_name:string; customer_phone:string; city:string; province:string; shipping_address:string; total_toman:number; order_status:string; payment_status:string; created_at:string; items:Array<{product_name:string;weight_grams:number;quantity:number;unit_price_toman:number}> };
const statusLabels:Record<string,string> = {pending_payment:"در انتظار پرداخت",paid:"پرداخت‌شده",processing:"در حال آماده‌سازی",shipped:"ارسال‌شده",delivered:"تحویل‌شده",cancelled:"لغوشده"};
export default function AdminOrders() {
  const [orders,setOrders]=useState<Order[]>([]);
  const [loading,setLoading]=useState(true);
  const [error,setError]=useState("");
  const updateOrderStatus=async(order:Order,nextStatus:string)=>{
    if(["processing","shipped","delivered"].includes(nextStatus) && order.payment_status!=="paid") { setError("فقط سفارش پرداخت‌شده وارد مرحله آماده‌سازی می‌شود."); return; }
    const {error}=await supabase.from("shop_orders").update({order_status:nextStatus}).eq("id",order.id);
    if(error) setError(error.message); else { setError(""); await load(); }
  };
  const load=useCallback(async()=>{setLoading(true);const {data,error}=await supabase.from("shop_orders").select("id,order_number,customer_name,customer_phone,city,province,shipping_address,total_toman,order_status,payment_status,created_at,items:shop_order_items(product_name,weight_grams,quantity,unit_price_toman)").order("created_at",{ascending:false});if(error)setError(error.message);else setOrders((data||[]) as Order[]);setLoading(false);},[]);
  useEffect(()=>{void load();},[load]);
  return <main dir="rtl" className="p-4 md:p-8 max-w-[1500px] mx-auto"><header className="flex items-center justify-between gap-3 mb-7"><div><p className="text-sm font-bold text-emerald-700">مدیریت فروشگاه</p><h1 className="text-3xl font-black mt-1">سفارش‌ها</h1><p className="text-sm text-slate-500 mt-2">مشاهده سفارش‌ها و وضعیت پرداخت و ارسال</p></div><button onClick={()=>void load()} className="rounded-xl bg-white border px-4 py-3 font-bold flex gap-2 items-center"><RefreshCw size={17}/> بروزرسانی</button></header>
    {error&&<div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm text-amber-900">جدول سفارش‌ها هنوز آماده نیست: {error}</div>}
    {loading?<p className="text-center p-12 text-slate-500">در حال دریافت سفارش‌ها...</p>:!orders.length?<div className="bg-white rounded-2xl border p-12 text-center"><PackageCheck className="mx-auto text-slate-300" size={40}/><h2 className="font-black mt-4">هنوز سفارشی ثبت نشده است</h2><p className="text-sm text-slate-500 mt-2">پس از اتصال درگاه و فعال‌شدن ثبت سفارش، سفارش‌های مشتریان در این بخش نمایش داده می‌شوند.</p></div>:<div className="space-y-4">{orders.map((order)=><article key={order.id} className="rounded-2xl bg-white border p-5"><div className="flex flex-wrap justify-between gap-3"><div><h2 className="font-black">سفارش {order.order_number}</h2><p className="text-xs text-slate-500 mt-1">{new Date(order.created_at).toLocaleString("fa-IR")}</p></div><div className="text-left"><select value={order.order_status} onChange={(e)=>void updateOrderStatus(order,e.target.value)} className="text-sm font-bold rounded-lg border p-2 bg-white">
          {Object.entries(statusLabels).map(([value,label])=><option key={value} value={value} disabled={value==="paid"}>{label}</option>)}
        </select><p className="text-xs text-slate-500 mt-1">وضعیت پرداخت: {order.payment_status==="paid"?"پرداخت‌شده":"پرداخت‌نشده / در انتظار تأیید"}</p></div></div><div className="grid md:grid-cols-2 gap-4 mt-4 text-sm"><div><p className="font-bold">{order.customer_name} · {order.customer_phone}</p><p className="text-slate-500 mt-1">{order.province}، {order.city}</p><p className="text-slate-500 mt-1">{order.shipping_address}</p></div><div>{order.items?.map((item,index)=><p key={index} className="text-slate-600">{item.product_name} · {item.weight_grams} گرم × {item.quantity}</p>)}</div></div><div className="border-t mt-4 pt-4 font-black text-emerald-700">مبلغ: {formatToman(order.total_toman)} تومان</div></article>)}</div>}
  </main>;
}
