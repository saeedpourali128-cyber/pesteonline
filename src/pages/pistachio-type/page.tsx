import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpLeft, BadgeCheck, Instagram, MessageCircle, PackageCheck, ShieldCheck } from "lucide-react";
import { supabase } from "@/lib/supabase";

type PistachioType = "akbari" | "ahmad-aghaei" | "fandoghi" | "kaleh-ghouchi" | "badami" | "kernel";
const products: Record<PistachioType,{name:string;english:string;summary:string;details:string[]}> = {
 akbari:{name:"پسته اکبری",english:"Akbari Pistachio",summary:"پسته اکبری با ظاهر کشیده و دانه‌های درشت، یکی از گزینه‌های ممتاز برای بسته‌بندی لوکس و بازارهای صادراتی است.",details:["ظاهر کشیده و اندازه درشت","قابل عرضه بر اساس سایز و درجه‌بندی سفارش","مناسب بازارهای ممتاز و بسته‌بندی صادراتی"]},
 "ahmad-aghaei":{name:"پسته احمدآقایی",english:"Ahmad Aghaei Pistachio",summary:"پسته احمدآقایی با فرم کشیده و ظاهر روشن، از ارقام پرکاربرد در تجارت عمده و بازارهای صادراتی است.",details:["فرم کشیده و ظاهر روشن","قابل بررسی بر اساس سایز، درصد خندان و دهن‌بست","مناسب بازارهای گوناگون و سفارش‌های عمده"]},
 fandoghi:{name:"پسته فندقی",english:"Fandoghi Pistachio",summary:"پسته فندقی با دانه‌های گردتر و اندازه متداول، گزینه‌ای چندمنظوره برای سفارش‌های حجمی و کاربردهای فرآوری است.",details:["دانه‌های گرد و اندازه متداول","مناسب آجیل و مصارف فرآوری","قابل عرضه بر اساس مشخصات توافق‌شده"]},
 "kaleh-ghouchi":{name:"پسته کله‌قوچی",english:"Kaleh Ghouchi Pistachio",summary:"پسته کله‌قوچی به دانه‌های درشت و گرد شناخته می‌شود و برای عرضه ممتاز و بازارهای مختلف کاربرد دارد.",details:["دانه‌های درشت و گرد","مناسب بسته‌بندی ممتاز","تعیین مشخصات نهایی بر اساس نمونه و سفارش"]},
 badami:{name:"پسته بادامی",english:"Badami Pistachio",summary:"پسته بادامی با فرم کشیده و اندازه متنوع، برای مصارف گوناگون و برخی کاربردهای فرآوری عرضه می‌شود.",details:["فرم کشیده و اندازه متنوع","مناسب مصارف مختلف","هماهنگی مشخصات فنی پیش از سفارش"]},
 kernel:{name:"مغز پسته",english:"Pistachio Kernels",summary:"مغز پسته برای شیرینی‌پزی، شکلات‌سازی، بستنی و صنایع غذایی عرضه می‌شود؛ رنگ، سایز و درجه‌بندی بر اساس نیاز خریدار هماهنگ خواهد شد.",details:["مناسب صنایع غذایی و شیرینی‌پزی","انتخاب بر اساس رنگ و درجه‌بندی","امکان هماهنگی مشخصات فنی و نمونه"]},
};
const SITE_URL="https://www.pesteonline.com";
const whatsapp="https://wa.me/989300299373";
const mediaBase="https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/";
// Reference product photos for the preview. Replace with Peste Online's own licensed product photos before production.
const defaultGallery: Record<PistachioType,string[]> = {
 akbari:[mediaBase+"03-products/akbari/akbari-pistachio.webp"],
 "ahmad-aghaei":[mediaBase+"03-products/pistachio-in-shell/in-shell-pistachio-01.webp"],
 fandoghi:["https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/Untitled%20folder/fandoghi%20pistachio.jpg"],
 "kaleh-ghouchi":[mediaBase+"03-products/pistachio-in-shell/in-shell-pistachio-01.webp"],
 badami:[mediaBase+"03-products/pistachio-in-shell/in-shell-pistachio-01.webp"],
 kernel:[mediaBase+"03-products/pistachio-kernels/kernel-bowl-01.webp",mediaBase+"03-products/pistachio-kernels/kernel-bowl-02.webp"],
};
const instagram="https://instagram.com/saeedpourali10";
type Media={cover_image:string|null;gallery_urls:string[];video_url?:string|null;description?:string};
export default function PistachioTypePage({pistachioType}:{pistachioType:PistachioType}) {
 const item=products[pistachioType];
 const [media,setMedia]=useState<Media>({cover_image:null,gallery_urls:[]});
 const [active,setActive]=useState("");
 const [videoError,setVideoError]=useState(false);
 useEffect(()=>{
  let alive=true;
  supabase.from("shop_products").select("cover_image,gallery_urls,video_url,description").eq("slug",pistachioType).eq("is_active",true).maybeSingle().then(({data})=>{
   if(!alive)return;
   const next=(data||{}) as Media;
   const fallback=defaultGallery[pistachioType];
   const gallery=next.gallery_urls?.length?next.gallery_urls:fallback;
   const cover=next.cover_image||gallery[0]||"";
   setMedia({...next,cover_image:cover,gallery_urls:gallery});
   setActive(cover);

   const title=`${item.name} | Peste Online Wholesale`;
   const description=next.description||item.summary;
   document.title=title;document.documentElement.lang="fa";document.documentElement.dir="rtl";
   let descriptionTag=document.querySelector<HTMLMetaElement>('meta[name="description"]');
   if(!descriptionTag){descriptionTag=document.createElement("meta");descriptionTag.name="description";document.head.appendChild(descriptionTag);}
   descriptionTag.content=description;
   let canonical=document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
   if(!canonical){canonical=document.createElement("link");canonical.rel="canonical";document.head.appendChild(canonical);}
   canonical.href=`${SITE_URL}/${pistachioType}`;
   const setMeta=(attribute:"name"|"property",key:string,value:string)=>{
    let tag=document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
    if(!tag){tag=document.createElement("meta");tag.setAttribute(attribute,key);document.head.appendChild(tag);}
    tag.content=value;
   };
   setMeta("property","og:title",title);setMeta("property","og:description",description);setMeta("property","og:url",canonical.href);setMeta("property","og:type","product");setMeta("property","og:image",cover);
   setMeta("name","twitter:card","summary_large_image");setMeta("name","twitter:title",title);setMeta("name","twitter:description",description);setMeta("name","twitter:image",cover);
   document.getElementById("peste-product-jsonld")?.remove();
   const jsonLd=document.createElement("script");jsonLd.id="peste-product-jsonld";jsonLd.type="application/ld+json";
   jsonLd.textContent=JSON.stringify({"@context":"https://schema.org","@type":"Product","name":item.english,"alternateName":item.name,"description":description,"category":"Iranian Pistachio","brand":{"@type":"Brand","name":"Peste Online"},"image":cover||undefined,"url":canonical.href});
   document.head.appendChild(jsonLd);
  });
  return()=>{alive=false;document.getElementById("peste-product-jsonld")?.remove();};
 },[pistachioType,item.name,item.english,item.summary]);
 const images=[...new Set([media.cover_image,...(media.gallery_urls||[])].filter((x):x is string=>!!x))];
 const message=encodeURIComponent(`سلام، برای خرید عمده ${item.name} درخواست اطلاعات دارم. لطفاً مشخصات فنی، سایزهای موجود، حداقل حجم سفارش و شرایط همکاری را ارسال کنید.`);
 return <main dir="rtl" className="min-h-screen bg-[#101b17] text-[#f4f0e5]">
  <header className="sticky top-0 z-40 border-b border-white/10 bg-[#101b17]/95 backdrop-blur"><div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-5"><Link to="/" className="text-xl font-black">PESTE<span className="text-[#d7b86e]">ONLINE</span></Link><div className="flex items-center gap-3"><a href={instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="rounded-full border border-white/15 p-3"><Instagram size={17}/></a><a href={whatsapp} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#d7b86e] px-5 py-3 text-xs font-black text-[#17231b]"><MessageCircle size={16}/> استعلام عمده</a></div></div></header>
  <section className="border-b border-white/10 bg-[radial-gradient(ellipse_at_80%_10%,rgba(188,155,83,.2),transparent_40%),linear-gradient(110deg,#15241c,#101b17)]"><div className="mx-auto max-w-7xl px-4 py-16 md:py-24"><Link to="/" className="inline-flex items-center gap-2 text-xs text-white/45 hover:text-[#d7b86e]"><ArrowRight size={14}/> بازگشت به کاتالوگ</Link><p className="mt-10 text-[10px] font-black tracking-[.3em] text-[#d7b86e]">{item.english.toUpperCase()} • WHOLESALE PRODUCT</p><h1 className="mt-4 text-4xl font-black md:text-6xl">{item.name}</h1><p className="mt-5 max-w-3xl text-base leading-9 text-white/60">{item.summary}</p><a href={`${whatsapp}?text=${message}`} target="_blank" rel="noreferrer" className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#d7b86e] px-7 py-4 font-black text-[#17231b]"><MessageCircle size={18}/> استعلام این محصول <ArrowUpLeft size={17}/></a></div></section>
  <section className="mx-auto grid max-w-7xl gap-12 px-4 py-16 lg:grid-cols-[1.1fr_.9fr]">
   <div><div className="relative aspect-[4/3] overflow-hidden rounded-[1.7rem] border border-white/10 bg-gradient-to-br from-[#8e8153] to-[#1d3a29]">{active?<img src={active} width={1200} height={900} alt={["ahmad-aghaei","kaleh-ghouchi","badami"].includes(pistachioType) ? `تصویر نمونه عمومی پسته ایرانی برای ${item.name}` : item.name} loading="lazy" decoding="async" className="h-full w-full object-cover"/>:<div className="grid h-full place-items-center p-8 text-center"><div><p className="text-7xl">🥜</p><p className="mt-5 text-sm font-bold text-white/65">گالری تصاویر این محصول</p><p className="mt-2 text-xs text-white/40">تصاویر واقعی محصول از پنل مدیریت اضافه می‌شوند.</p></div></div>}<span className="absolute bottom-5 right-5 rounded-full border border-white/20 bg-black/35 px-4 py-2 text-[10px] font-bold tracking-widest">PRODUCT GALLERY</span></div>
    {images.length>1&&<div className="mt-4 grid grid-cols-4 gap-3">{images.map((url,i)=><button key={url} onClick={()=>setActive(url)} className={`aspect-square overflow-hidden rounded-xl border ${active===url?"border-[#d7b86e]":"border-white/10"}`}><img src={url} width={400} height={400} alt={`${item.name} - ${i+1}`} className="h-full w-full object-cover"/></button>)}</div>}
    {media.video_url&&!videoError&&<div className="mt-5 overflow-hidden rounded-2xl border border-white/10 bg-black"><video controls playsInline preload="metadata" className="aspect-video w-full" onError={()=>setVideoError(true)}><source src={media.video_url}/></video></div>}
    {!media.video_url&&<div className="mt-5 rounded-2xl border border-dashed border-white/15 bg-white/[.03] p-6"><p className="text-xs font-bold tracking-widest text-[#d7b86e]">PRODUCT VIDEO</p><p className="mt-2 text-sm text-white/55">ویدیوی باکیفیت معرفی، فرآوری یا بسته‌بندی محصول از پنل مدیریت قابل افزودن خواهد بود.</p></div>}
   </div>
   <div className="py-2"><p className="text-[10px] font-black tracking-[.3em] text-[#d7b86e]">PRODUCT PROFILE</p><h2 className="mt-4 text-3xl font-black">مشخصات و ویژگی‌ها</h2><ul className="mt-7 space-y-3">{item.details.map(d=><li key={d} className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/[.03] p-4 text-sm leading-7 text-white/75"><BadgeCheck className="mt-1 shrink-0 text-[#d7b86e]" size={18}/>{d}</li>)}</ul>{media.description&&<p className="mt-6 whitespace-pre-line text-sm leading-8 text-white/60">{media.description}</p>}<div className="mt-8 rounded-2xl border border-[#d7b86e]/20 bg-[#1b2b21] p-6"><h3 className="text-lg font-black">برای دریافت پیشنهاد همکاری</h3><p className="mt-3 text-sm leading-8 text-white/55">نوع محصول، سایز موردنیاز، درصد خندان و دهن‌بست، حجم سفارش و مقصد را در واتساپ ارسال کنید تا مشخصات و شرایط عرضه بررسی شود.</p><div className="mt-5 flex flex-wrap gap-3"><a href={`${whatsapp}?text=${message}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#d7b86e] px-5 py-3 text-sm font-black text-[#17231b]"><MessageCircle size={16}/> ارسال درخواست واتساپ</a><a href={instagram} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-3 text-sm font-bold"><Instagram size={16}/> اینستاگرام</a></div></div><div className="mt-7 grid grid-cols-2 gap-3 text-xs text-white/50"><span className="flex items-center gap-2"><ShieldCheck size={16} className="text-[#d7b86e]"/> بررسی مشخصات کیفی</span><span className="flex items-center gap-2"><PackageCheck size={16} className="text-[#d7b86e]"/> آماده‌سازی سفارش</span></div></div>
  </section>
  <footer className="border-t border-white/10 bg-[#0b1411] py-8 text-center text-xs text-white/35">PESTE ONLINE • IRANIAN PISTACHIO WHOLESALE</footer>
 </main>;
}
