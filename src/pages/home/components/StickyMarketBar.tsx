import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
export default function StickyMarketBar() {
 return <nav aria-label="ناوبری اصلی" className="fixed inset-x-0 top-0 z-50 border-b border-[#e8e5dc] bg-[#faf9f5]/95 backdrop-blur"><div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4"><Link to="/" className="text-lg font-black text-[#173c2e]">Peste<span className="text-[#b68a2b]">Online</span></Link><Link to="/shop" className="inline-flex items-center gap-2 rounded-full bg-[#176b4a] px-4 py-2 text-xs font-black text-white"><ShoppingBag size={15}/> فروشگاه</Link></div></nav>;
}
