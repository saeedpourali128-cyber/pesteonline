import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, MessageCircle, ArrowLeft, Leaf, Globe2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { catalogCopy, catalogLanguages, categoryLabels, categoryName, catalogPath, catalogHomePath, languageDirection, languageFromUrl, productImage, localizedProductName, localizedProductText, type CatalogLanguage } from "@/lib/catalogLocale";
import { structuredDataScript } from "@/components/feature/StructuredData";
import { optimizedImageUrl, optimizedImageSrcSet } from "@/lib/optimizedImage";
type Product = { id:string; name:string; slug:string; category:string; short_description:string; cover_image:string|null; is_featured:boolean };
function readPrerenderCatalog(): Product[] | null {
 try {
  const script=document.getElementById("peste-prerender-data");
  if(!script?.textContent)return null;
  const data=JSON.parse(script.textContent) as {type?:string;products?:Product[]};
  return data.type==="catalog"&&Array.isArray(data.products)?data.products:null;
 } catch { return null; }
}
const WHATSAPP = "https://wa.me/989300299373";
const SITE_URL = "https://www.pesteonline.com";
const categories = ["all","akbari","ahmad-aghaei","fandoghi","kaleh-ghouchi","badami","pistachio-kernels","other"];
export default function ShopPage({languageOverride}:{languageOverride?:CatalogLanguage}={}) {
 const [initialCatalog]=useState<Product[]|null>(()=>readPrerenderCatalog());
 const [products,setProducts]=useState<Product[]>(()=>initialCatalog||[]);
 const [loading,setLoading]=useState(()=>initialCatalog===null);
 const [error,setError]=useState("");
 const [category,setCategory]=useState("all");
 const [search,setSearch]=useState("");
 const language=languageOverride||languageFromUrl();
 const t=catalogCopy(language);
 const dir=languageDirection(language);
 useEffect(()=>{
  document.title=t.catalog+" | Peste Online";
  document.documentElement.lang=language;
  document.documentElement.dir=dir;
  const canonicalUrl=SITE_URL+catalogPath(language);
  const description=t.intro;
  const setMeta=(attribute:"name"|"property",key:string,value:string)=>{
   let tag=document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
   if(!tag){tag=document.createElement("meta");tag.setAttribute(attribute,key);document.head.appendChild(tag);}
   tag.content=value;
  };
  setMeta("name","description",description);
  setMeta("name","robots","index,follow,max-image-preview:large");
  setMeta("property","og:title",t.catalog+" | Peste Online");
  setMeta("property","og:description",description);
  setMeta("property","og:type","website");
  setMeta("property","og:url",canonicalUrl);
  setMeta("property","og:image",productImage("akbari"));
  setMeta("name","twitter:card","summary_large_image");
  setMeta("name","twitter:title",t.catalog+" | Peste Online");
  setMeta("name","twitter:description",description);
  setMeta("name","twitter:image",productImage("akbari"));
  let canonical=document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if(!canonical){canonical=document.createElement("link");canonical.rel="canonical";document.head.appendChild(canonical);}
  canonical.href=canonicalUrl;
  document.querySelectorAll('link[data-shop-hreflang="true"]').forEach((item)=>item.remove());
  catalogLanguages.forEach(({code})=>{
   const link=document.createElement("link");link.rel="alternate";link.hreflang=code;link.href=SITE_URL+catalogPath(code);
   link.dataset.shopHreflang="true";document.head.appendChild(link);
  });
  const fallback=document.createElement("link");fallback.rel="alternate";fallback.hreflang="x-default";fallback.href=SITE_URL+"/en/shop/";fallback.dataset.shopHreflang="true";document.head.appendChild(fallback);
  const requested=new URLSearchParams(window.location.search).get("category");
  if(requested&&categories.includes(requested))setCategory(requested);
  let active=true;
  supabase.from("shop_products").select("id,name,slug,category,short_description,cover_image,is_featured").eq("is_active",true).order("sort_order",{ascending:true})
   .then(({data,error:queryError})=>{if(!active)return;if(queryError){if(!initialCatalog)setError(queryError.message);else console.warn("Catalog refresh failed; showing prerendered catalog:",queryError.message);}else setProducts((data||[]) as Product[]);setLoading(false);});
  return ()=>{active=false;document.querySelectorAll('link[data-shop-hreflang="true"]').forEach((item)=>item.remove());document.documentElement.lang="fa";document.documentElement.dir="rtl";};
 },[dir,language,t.catalog,t.intro,initialCatalog]);
 const collectionJsonLd={"@context":"https://schema.org","@type":"CollectionPage",name:t.catalog,description:t.intro,url:SITE_URL+catalogPath(language),inLanguage:language,
  mainEntity:{"@type":"ItemList",itemListElement:products.map((product,index)=>({"@type":"ListItem",position:index+1,name:localizedProductName(language,product.category,product.name),url:SITE_URL+catalogPath(language,product.slug),image:product.cover_image||productImage(product.category)}))}};
 const filtered=useMemo(()=>products.filter(p=>(category==="all"||p.category===category)&&(p.name.toLowerCase().includes(search.trim().toLowerCase())||(p.short_description||"").toLowerCase().includes(search.trim().toLowerCase()))),[products,category,search]);
 return <>
 <script id="peste-shop-collection-jsonld" type="application/ld+json" dangerouslySetInnerHTML={{__html:structuredDataScript(collectionJsonLd)}}/>
 <main dir={dir} lang={language} data-active-category={category} data-visible-products={filtered.length} className="min-h-screen bg-[#f7faf7] text-[#122b24]">
  <header className="sticky top-0 z-30 border-b border-[#e1ebe4] bg-white/95 backdrop-blur"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4">
   <Link to={catalogHomePath(language)} className="text-xl font-black text-[#123b2d]">PESTE<span className="text-[#20865c]">ONLINE</span></Link>
   <div className="flex flex-wrap items-center gap-2"><div className="flex items-center gap-1 rounded-full border border-[#dce8df] bg-[#f5f8f5] p-1"><Globe2 size={15} className="mx-2 text-[#527264]"/>{catalogLanguages.map(item=><Link key={item.code} to={catalogPath(item.code)+(category!=="all"?"?category="+category:"")} className={"rounded-full px-2.5 py-1.5 text-xs font-bold "+(item.code===language?"bg-[#174d39] text-white":"text-[#587064]")}>{item.native}</Link>)}</div><a href={WHATSAPP} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#176341] px-4 py-2.5 text-xs font-black text-white"><MessageCircle size={16}/>{t.inquire}</a></div>
  </div></header>
  <section className="relative isolate overflow-hidden border-b border-[#e1ebe4] bg-white"><div className="absolute inset-y-0 left-0 hidden w-[48%] md:block"><img src={optimizedImageUrl(productImage("akbari"))} srcSet={optimizedImageSrcSet(productImage("akbari"))} sizes="48vw" width="640" height="640" alt="Iranian pistachios" className="h-full w-full object-cover"/><div className="absolute inset-0 bg-gradient-to-l from-white via-white/20 to-transparent"/></div><div className="relative mx-auto max-w-7xl px-4 py-16 md:py-24"><div className="max-w-2xl"><p className="text-xs font-black tracking-[.25em] text-[#178253]">IRANIAN PISTACHIO • WHOLESALE & EXPORT</p><h1 className="mt-4 text-4xl font-black leading-tight text-[#123b2d] md:text-6xl">{t.catalog}</h1><p className="mt-5 text-sm leading-8 text-[#5b7165] md:text-base">{t.intro}</p><div className="mt-7 flex flex-wrap gap-2 text-xs font-bold text-[#3d6652]"><span className="rounded-full bg-[#edf5ef] px-4 py-2">Wholesale supply</span><span className="rounded-full bg-[#edf5ef] px-4 py-2">Export inquiries</span><span className="rounded-full bg-[#edf5ef] px-4 py-2">Direct sourcing</span></div></div></div></section>
  <section className="mx-auto max-w-7xl px-4 py-12 md:py-16">
   <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-end"><div><p className="text-[10px] font-black tracking-[.3em] text-[#168052]">PRODUCT COLLECTION</p><h2 className="mt-2 text-3xl font-black text-[#123b2d]">{t.products}</h2></div><label className="flex w-full items-center gap-3 rounded-xl border border-[#dce8df] bg-white px-4 py-3 shadow-sm md:max-w-sm"><Search size={18} className="text-[#6b8878]"/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder={t.search} className="w-full bg-transparent text-sm outline-none placeholder:text-[#52675b]"/></label></div>
   <div className="mb-7 flex gap-2 overflow-x-auto pb-2">{categories.map(value=><button key={value} onClick={()=>setCategory(value)} className={"shrink-0 rounded-full px-4 py-2.5 text-sm font-bold "+(category===value?"bg-[#174d39] text-white shadow-md":"border border-[#dce8df] bg-white text-[#567163]")}>{categoryLabels[language][value]}</button>)}</div>
   {loading?<p className="py-20 text-center text-[#52675b]">{t.loading}</p>:error?<div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 text-amber-900">Catalog could not be loaded: {error}</div>:filtered.length===0?<div className="rounded-2xl border border-[#e1ebe4] bg-white p-12 text-center"><Leaf className="mx-auto text-[#21865d]" size={34}/><p className="mt-4 font-bold text-[#234a38]">{t.noProducts}</p><a href={WHATSAPP} className="mt-3 inline-block text-sm font-bold text-[#16794d]">{t.inquire}</a></div>:<div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{filtered.map((product,index)=><Link key={product.id} to={catalogPath(language,product.slug)} className="group overflow-hidden rounded-[1.6rem] border border-[#e0eae3] bg-white shadow-[0_8px_28px_rgba(16,54,36,.06)] transition duration-300 hover:-translate-y-1 hover:border-[#8cbea0] hover:shadow-[0_18px_40px_rgba(16,54,36,.12)]"><div className="relative aspect-square overflow-hidden bg-[#edf3ed]"><img src={optimizedImageUrl(product.cover_image||productImage(product.category))} srcSet={optimizedImageSrcSet(product.cover_image||productImage(product.category))} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" alt={product.name} width="640" height="640" loading={index<2?"eager":"lazy"} fetchPriority={index<2?"high":"auto"} decoding="async" className="h-full w-full object-cover transition duration-700 group-hover:scale-105"/><span className="absolute bottom-4 right-4 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-black text-[#1b5b3e] shadow">{categoryName(language,product.category)}</span></div><div className="p-6"><p className="text-[10px] font-black tracking-[.2em] text-[#168052]">{categoryName(language,product.category)}</p><h3 className="mt-3 text-2xl font-black text-[#153b2d]">{localizedProductName(language,product.category,product.name)}</h3><p className="mt-3 min-h-14 text-sm leading-7 text-[#52675b]">{localizedProductText(language,product.category,product.short_description)}</p><div className="mt-6 flex items-center justify-between border-t border-[#edf1ed] pt-4"><span className="text-xs font-bold text-[#16794d]">{t.details}</span><ArrowLeft size={18} className="text-[#16794d]"/></div></div></Link>)}</div>}
  </section>
  <footer className="border-t border-[#e0eae3] bg-[#f0f5f0] py-8 text-center text-xs text-[#52675b]">{t.footer} • Peste Online</footer>
 </main></>;
}
