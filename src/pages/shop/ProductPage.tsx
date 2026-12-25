import { useEffect,useState } from "react";
import { Link,useParams } from "react-router-dom";
import { ArrowRight,MessageCircle,Images,Video,Globe2,CheckCircle2,Leaf } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { catalogCopy,catalogLanguages,categoryName,catalogPath,catalogHomePath,languageDirection,languageFromUrl,productImage,productNarrative,localizedProductName,localizedProductText,type CatalogLanguage } from "@/lib/catalogLocale";
import { structuredDataScript } from "@/components/feature/StructuredData";
import { optimizedImageUrl, optimizedImageSrcSet } from "@/lib/optimizedImage";
type Product={id:string;name:string;slug:string;category:string;short_description:string;description:string;cover_image:string|null;gallery_urls:string[];video_url:string|null;specifications:string[]|null};
function readPrerenderProduct(slug:string): Product | null {
 try {
  const script=document.getElementById("peste-prerender-data");
  if(!script?.textContent)return null;
  const data=JSON.parse(script.textContent) as {type?:string;product?:Product;products?:Product[]};
  if(data.type==="product"&&data.product?.slug===slug)return data.product;
  if(data.type==="catalog"&&Array.isArray(data.products))return data.products.find((item)=>item.slug===slug)||null;
  return null;
 } catch { return null; }
}
const SITE_URL="https://www.pesteonline.com";
const WHATSAPP="https://wa.me/989300299373";
export default function ProductPage({languageOverride}:{languageOverride?:CatalogLanguage}={}) {
 const {slug=""}=useParams();
 const [initialProduct]=useState<Product|null>(()=>readPrerenderProduct(slug));
 const [product,setProduct]=useState<Product|null>(initialProduct);
 const [loading,setLoading]=useState(()=>initialProduct===null);
 const [error,setError]=useState("");
 const [activeImage,setActiveImage]=useState(initialProduct?.cover_image||initialProduct?.gallery_urls?.[0]||"");
 const [language]=useState<CatalogLanguage>(languageOverride||languageFromUrl);
 const t=catalogCopy(language);
 const dir=languageDirection(language);
 useEffect(()=>{
  let active=true;
  const cachedProduct=initialProduct?.slug===slug?initialProduct:null;
  if(!cachedProduct){setLoading(true);setProduct(null);}
  setError("");
  const productQuery = supabase.from("shop_products").select("id,name,slug,category,short_description,description,cover_image,gallery_urls,video_url,specifications")
   .eq("slug",slug).eq("is_active",true).maybeSingle();
  void Promise.resolve(productQuery).then(({data,error:queryError})=>{
    if(!active)return;
    if(queryError&&!cachedProduct)setError(queryError.message);
    else if(queryError&&cachedProduct)console.warn("Product refresh failed; showing prerendered product:",queryError.message);
    const next=(data as Product|null)||cachedProduct;
    setProduct(next);
    setActiveImage(next?.cover_image||next?.gallery_urls?.[0]||"");
    const setMeta=(attribute:"name"|"property",key:string,value:string)=>{
     let tag=document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
     if(!tag){tag=document.createElement("meta");tag.setAttribute(attribute,key);document.head.appendChild(tag);}
     tag.content=value;
    };
    if(next){
     const title=localizedProductName(language,next.category,next.name)+" | Peste Online";
     const description=localizedProductText(language,next.category,next.short_description||next.description||next.name);
     const canonicalUrl=SITE_URL+catalogPath(language,next.slug);
     const images=Array.from(new Set([next.cover_image,...(next.gallery_urls||[])].filter((value):value is string=>Boolean(value))));
     document.title=title;document.documentElement.lang=language;document.documentElement.dir=dir;
     setMeta("name","description",description);setMeta("name","robots","index,follow,max-image-preview:large");
     setMeta("property","og:title",title);setMeta("property","og:description",description);setMeta("property","og:url",canonicalUrl);setMeta("property","og:type","product");
     if(images[0])setMeta("property","og:image",images[0]);
     setMeta("name","twitter:card","summary_large_image");setMeta("name","twitter:title",title);setMeta("name","twitter:description",description);
     if(images[0])setMeta("name","twitter:image",images[0]);
     let canonical=document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
     if(!canonical){canonical=document.createElement("link");canonical.rel="canonical";document.head.appendChild(canonical);}
     canonical.href=canonicalUrl;
     document.querySelectorAll('link[data-product-hreflang="true"]').forEach((item)=>item.remove());
     catalogLanguages.forEach(({code})=>{const link=document.createElement("link");link.rel="alternate";link.hreflang=code;link.href=SITE_URL+catalogPath(code,next.slug);link.dataset.productHreflang="true";document.head.appendChild(link);});
     const fallback=document.createElement("link");fallback.rel="alternate";fallback.hreflang="x-default";fallback.href=SITE_URL+catalogPath("en",next.slug);fallback.dataset.productHreflang="true";document.head.appendChild(fallback);
     const structured={"@context":"https://schema.org","@graph":[
      {"@type":"Product",name:localizedProductName(language,next.category,next.name),description,image:images,category:categoryName(language,next.category),brand:{"@type":"Brand",name:"Peste Online"},manufacturer:{"@type":"Organization",name:"Peste Online",url:SITE_URL},url:canonicalUrl},
      {"@type":"BreadcrumbList",itemListElement:[
       {"@type":"ListItem",position:1,name:language==="fa"?"صفحه اصلی":"Home",item:SITE_URL+catalogHomePath(language)},
       {"@type":"ListItem",position:2,name:t.catalog,item:SITE_URL+catalogPath(language)},
       {"@type":"ListItem",position:3,name:localizedProductName(language,next.category,next.name),item:canonicalUrl}
      ]}
     ]};
     let jsonLd=document.getElementById("peste-shop-product-jsonld") as HTMLScriptElement|null;
     if(!jsonLd){jsonLd=document.createElement("script");jsonLd.id="peste-shop-product-jsonld";jsonLd.type="application/ld+json";document.head.appendChild(jsonLd);}
     jsonLd.textContent=structuredDataScript(structured);
    }else{
     setMeta("name","robots","noindex,follow");
     document.getElementById("peste-shop-product-jsonld")?.remove();
    }
    setLoading(false);
   }).catch((reason)=>{
    if(!active)return;
    if(cachedProduct){setProduct(cachedProduct);setActiveImage(cachedProduct.cover_image||cachedProduct.gallery_urls?.[0]||"");console.warn("Product refresh failed; keeping prerendered data:",reason);}
    else {
     setError(reason instanceof Error?reason.message:"Product could not be loaded");
     setProduct(null);
     const robots=document.querySelector<HTMLMetaElement>('meta[name="robots"]');
     if(robots)robots.content="noindex,follow";else{const tag=document.createElement("meta");tag.name="robots";tag.content="noindex,follow";document.head.appendChild(tag);}
    }
    setLoading(false);
   });
  return ()=>{active=false;document.querySelectorAll('link[data-product-hreflang="true"]').forEach((item)=>item.remove());document.getElementById("peste-shop-product-jsonld")?.remove();};
 },[slug,language,dir,t.catalog,initialProduct]);
 useEffect(()=>{document.documentElement.lang=language;document.documentElement.dir=dir;return()=>{document.documentElement.lang="fa";document.documentElement.dir="rtl";};},[language,dir]);
 if(loading)return <div dir={dir} className="grid min-h-screen place-items-center bg-[#f7faf7] text-[#174d39]">{t.loading}</div>;
 if(error||!product)return <main dir={dir} className="grid min-h-screen place-items-center bg-[#f7faf7] p-6 text-[#173c2d]"><div className="text-center"><h1 className="text-2xl font-black">{t.notFound}</h1><p className="mt-2 text-sm text-[#789084]">{error}</p><Link to={catalogPath(language)} className="mt-5 inline-block font-bold text-[#168052]">{t.back}</Link></div></main>;
 const images=Array.from(new Set([product.cover_image,...(product.gallery_urls||[])].filter((value):value is string=>Boolean(value))));
 const narrative=productNarrative(language,product.category);
 const message="Hello, I am interested in wholesale "+product.name+". Please share available grades, specifications, MOQ, stock, packaging and quotation.";
 const title=localizedProductName(language,product.category,product.name);
 return <main dir={dir} lang={language} className="min-h-screen bg-[#f7faf7] text-[#122b24]">
  <header className="sticky top-0 z-30 border-b border-[#e1ebe4] bg-white/95 backdrop-blur"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4">
   <Link to={catalogHomePath(language)} className="text-xl font-black text-[#123b2d]">PESTE<span className="text-[#20865c]">ONLINE</span></Link>
   <div className="flex items-center gap-2"><div className="flex items-center gap-1 rounded-full border border-[#dce8df] p-1"><Globe2 size={15} className="mx-2 text-[#527264]"/>{catalogLanguages.map(item=><Link key={item.code} to={catalogPath(item.code,slug)} className={"rounded-full px-2 py-1 text-xs font-bold "+(item.code===language?"bg-[#174d39] text-white":"text-[#587064]")}>{item.native}</Link>)}</div>
   <a href={WHATSAPP+"?text="+encodeURIComponent(message)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#176341] px-4 py-2.5 text-xs font-black text-white"><MessageCircle size={16}/>{t.request}</a></div>
  </div></header>
  <div className="mx-auto max-w-7xl px-4 py-8 md:py-12">
   <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm font-bold text-[#52675b]"><Link to={catalogPath(language)} className="hover:text-[#168052]"><ArrowRight size={16} className="inline"/>{t.back}</Link><span aria-hidden="true">/</span><span>{title}</span></nav>
   <div className="mt-7 grid items-start gap-10 lg:grid-cols-[1.05fr_.95fr]">
    <section>
     <div className="aspect-square overflow-hidden rounded-[1.8rem] border border-[#e0eae3] bg-[#edf3ed] shadow-lg"><img src={optimizedImageUrl(activeImage||productImage(product.category))} srcSet={optimizedImageSrcSet(activeImage||productImage(product.category))} sizes="(min-width: 1024px) 50vw, 100vw" alt={title} width="1200" height="1200" fetchPriority="high" className="h-full w-full object-cover"/></div>
     <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">{(images.length?images:[productImage(product.category)]).map((url,index)=><button key={url} type="button" onClick={()=>setActiveImage(url)} aria-label={`View product image ${index+1}`} className={"aspect-square overflow-hidden rounded-xl border-2 "+(activeImage===url?"border-[#21865d]":"border-[#e0eae3]")}><img src={optimizedImageUrl(url)} srcSet={optimizedImageSrcSet(url)} sizes="(min-width: 640px) 25vw, 50vw" alt={title+" "+(index+1)} width="320" height="320" loading="lazy" className="h-full w-full object-cover"/></button>)}</div>
    </section>
    <section className="py-2">
     <p className="text-xs font-black tracking-[.2em] text-[#168052]">{categoryName(language,product.category)}</p>
     <h1 className="mt-4 text-4xl font-black leading-tight text-[#123b2d] md:text-5xl">{title}</h1>
     <p className="mt-5 text-sm leading-8 text-[#4e6256]">{localizedProductText(language,product.category,product.short_description)}</p>
     <div className="mt-8 rounded-[1.5rem] border border-[#dce9df] bg-white p-6 shadow-sm"><h2 className="text-lg font-black text-[#173c2d]">{t.request}</h2><p className="mt-3 text-sm leading-8 text-[#52675b]">{t.contact}</p><a href={WHATSAPP+"?text="+encodeURIComponent(message)} target="_blank" rel="noreferrer" className="mt-5 inline-flex w-full items-center justify-center gap-3 rounded-xl bg-[#176341] px-6 py-4 font-black text-white shadow-md"><MessageCircle size={19}/>{t.whatsapp}</a></div>
     {product.specifications?.length?<div className="mt-7"><h2 className="font-black text-[#173c2d]">{t.specs}</h2><div className="mt-3 flex flex-wrap gap-2">{product.specifications.map(spec=><span key={spec} className="inline-flex items-center gap-1 rounded-full border border-[#dce8df] bg-white px-4 py-2 text-sm text-[#466653]"><CheckCircle2 size={14} className="text-[#21865d]"/>{spec}</span>)}</div></div>:null}
    </section>
   </div>
   <section className="mt-12 grid gap-5 lg:grid-cols-[1.15fr_.85fr]"><article className="rounded-[1.6rem] border border-[#dfe9e2] bg-white p-7 md:p-9"><p className="text-xs font-black tracking-[.2em] text-[#168052]">PRODUCT STORY</p><h2 className="mt-3 text-2xl font-black text-[#123b2d]">{t.story}</h2><p className="mt-3 text-sm font-bold leading-8 text-[#345b45]">{t.storyLead}</p><p className="mt-4 text-sm leading-9 text-[#4e6256]">{narrative}</p><p className="mt-4 text-sm leading-9 text-[#64796d]">{t.storyText}</p></article><aside className="rounded-[1.6rem] bg-[#153d2d] p-7 text-white md:p-9"><Leaf size={26} className="text-[#a8d7b6]"/><h2 className="mt-4 text-xl font-black">{t.quality}</h2><ul className="mt-5 space-y-4 text-sm leading-7 text-white/75"><li>• {t.appearance}: size, shape and visual uniformity</li><li>• {t.quality}: open-shell ratio, closed shells and defects</li><li>• {t.sourcing}: sample approval, sorting and packaging</li></ul></aside></section>
   {product.video_url&&<section className="mt-12"><h2 className="mb-4 flex items-center gap-2 text-xl font-black text-[#123b2d]"><Video className="text-[#21865d]"/>{t.video}</h2><video controls playsInline preload="metadata" className="max-h-[620px] w-full rounded-[1.6rem] border border-[#e0eae3] bg-black"><source src={product.video_url}/>Video playback is not supported.</video></section>}
   {product.description&&<section className="mt-12 rounded-[1.6rem] border border-[#e0eae3] bg-white p-7 md:p-9"><h2 className="flex items-center gap-2 text-xl font-black text-[#123b2d]"><Images className="text-[#21865d]"/>{t.description}</h2><p className="mt-4 whitespace-pre-line text-sm leading-9 text-[#64796d]">{localizedProductText(language,product.category,product.description)}</p></section>}
  </div>
 </main>;
}
