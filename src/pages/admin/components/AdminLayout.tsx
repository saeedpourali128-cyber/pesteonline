import { useState } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { ChevronLeft, FileText, LayoutDashboard, LogOut, Menu, Palette, Settings, X, ShoppingBag, ClipboardList, BarChart3 } from "lucide-react";
import { supabase } from "@/lib/supabase";
const items = [
 {to:"/admin",label:"داشبورد فروشگاه",icon:LayoutDashboard,end:true},
 {to:"/admin/shop",label:"محصولات فروشگاه",icon:ShoppingBag},
 {to:"/admin/orders",label:"سفارش‌های فروشگاه",icon:ClipboardList},
 {to:"/admin/articles",label:"مقالات و اخبار",icon:FileText},
 {to:"/admin/design",label:"طراحی و ظاهر",icon:Palette},
 {to:"/admin/analytics",label:"آمار سایت",icon:BarChart3},
 {to:"/admin/settings",label:"تنظیمات",icon:Settings},
];
export default function AdminLayout() {
 const [open,setOpen]=useState(false);
 return <div dir="rtl" className="min-h-screen bg-slate-100 text-slate-900"><button onClick={()=>setOpen(true)} className="fixed right-4 top-4 z-50 rounded-xl bg-slate-950 p-3 text-white shadow-lg lg:hidden"><Menu size={20}/></button>{open&&<div onClick={()=>setOpen(false)} className="fixed inset-0 z-40 bg-black/40 lg:hidden"/>}<aside className={`fixed right-0 top-0 z-50 h-screen w-72 bg-slate-950 text-white transition-transform duration-300 ${open?"translate-x-0":"translate-x-full lg:translate-x-0"}`}><div className="flex h-20 items-center justify-between border-b border-white/10 px-6"><div><div className="text-xl font-black">Peste<span className="text-emerald-400">Online</span></div><div className="mt-1 text-[11px] text-slate-400">مدیریت فروشگاه و محتوا</div></div><button onClick={()=>setOpen(false)} className="lg:hidden"><X/></button></div><nav className="h-[calc(100vh-160px)] space-y-1 overflow-y-auto p-4">{items.map(({to,label,icon:Icon,end})=><NavLink key={to} to={to} end={end} onClick={()=>setOpen(false)} className={({isActive})=>`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold transition ${isActive?"bg-emerald-500 text-slate-950":"text-slate-300 hover:bg-white/10 hover:text-white"}`}><Icon size={19}/><span className="flex-1">{label}</span><ChevronLeft size={16} className="opacity-50"/></NavLink>)}</nav><div className="absolute inset-x-0 bottom-0 border-t border-white/10 p-4"><button onClick={()=>supabase.auth.signOut()} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold text-rose-300 hover:bg-rose-500/10"><LogOut size={18}/> خروج از حساب</button></div></aside><main className="min-h-screen lg:mr-72"><Outlet/></main></div>;
}
