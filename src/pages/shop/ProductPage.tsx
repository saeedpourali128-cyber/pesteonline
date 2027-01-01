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
 const language=languageOverride||languageFromUrl();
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
 const title=localizedProductName(language,product.category,product.name);
 const quoteMessages: Record<CatalogLanguage,string> = {
  fa: "سلام، برای استعلام قیمت عمده "+title+" پیام می‌دهم. لطفاً سایزها، مشخصات، درصد خندانی/دهان‌بستگی، نوع بسته‌بندی و قیمت را اعلام کنید.\nمقدار موردنیاز:\nکشور مقصد:",
  en: "Hello, I am interested in wholesale "+title+". Please share available sizes, specifications, open/closed-shell ratio, packaging options and quotation.\nRequired quantity:\nDestination country:",
  ar: "مرحباً، أرغب في الاستفسار عن سعر الجملة لـ "+title+". يرجى إرسال الأحجام والمواصفات ونسبة الحبات المفتوحة والمغلقة وخيارات التعبئة والأسعار.\nالكمية المطلوبة:\nبلد الوجهة:",
  ru: "Здравствуйте! Интересует оптовая цена на "+title+". Пришлите, пожалуйста, калибр, спецификацию, долю раскрытых и закрытых орехов, варианты упаковки и цену.\nКоличество:\nСтрана назначения:",
  zh: "您好，我想询价批发"+title+"。请提供规格、粒度、开口/闭口比例、包装方案及报价。\n需求数量：\n目的国家："
 };
 const sampleMessages: Record<CatalogLanguage,string> = {
  fa: "سلام، برای "+title+" درخواست نمونه دارم. لطفاً شرایط، وزن نمونه، هزینه ارسال و زمان آماده‌سازی را اعلام کنید.\nکشور مقصد:\nمشخصات موردنظر:",
  en: "Hello, I would like to request a sample of "+title+". Please advise sample size, preparation time, shipping cost and terms.\nDestination country:\nRequired specification:",
  ar: "مرحباً، أود طلب عينة من "+title+". يرجى توضيح حجم العينة ووقت التجهيز وتكلفة الشحن والشروط.\nبلد الوجهة:\nالمواصفات المطلوبة:",
  ru: "Здравствуйте! Хотел бы запросить образец "+title+". Сообщите, пожалуйста, размер образца, сроки подготовки, стоимость доставки и условия.\nСтрана назначения:\nТребуемая спецификация:",
  zh: "您好，我希望申请"+title+"样品。请告知样品规格、准备时间、运费及申请条件。\n目的国家：\n所需规格："
 };
 const sampleLabel: Record<CatalogLanguage,string> = { fa:"درخواست نمونه",en:"Request a sample",ar:"طلب عينة",ru:"Запросить образец",zh:"申请样品" };
 const message=quoteMessages[language];
 const sampleMessage=sampleMessages[language];

 const qualityPoints: Record<CatalogLanguage,string[]> = {
  fa:["سایزبندی و درصد خندانی/دهان‌بستگی طبق سفارش خریدار","امکان تأمین خام یا شور و تفکیک محموله بر اساس مشخصات","هماهنگی نمونه، سورتینگ و بسته‌بندی عمده یا اختصاصی","امکان انجام آزمایش آفلاتوکسین و ارائه گواهی آزمایش محموله","انبار و پایگاه آماده‌سازی در کاشمر، ایران؛ موجودی هر سفارش پیش از تأیید بررسی می‌شود"],
  en:["Size grades and open/closed-shell ratios agreed to buyer specification","Raw or salted supply, with lots separated by agreed parameters","Sample coordination, sorting and bulk or private-label packaging","Aflatoxin laboratory testing can be arranged with a lot-specific certificate","Warehouse and preparation base in Kashmar, Iran; availability is reconfirmed for each order"],
  ar:["تحديد الأحجام ونسبة الحبات المفتوحة والمغلقة وفق مواصفات المشتري","توريد نيئ أو مملح مع فرز الدفعات حسب المواصفات المتفق عليها","تنسيق العينات والفرز والتعبئة بالجملة أو بعلامة المشتري","إمكانية تنسيق فحص الأفلاتوكسين وتقديم شهادة خاصة بالدفعة","مستودع ومركز تجهيز في كاشمر، إيران؛ يتم تأكيد التوفر لكل طلب"],
  ru:["Калибр и доля раскрытых/закрытых орехов согласуются со спецификацией покупателя","Поставка сырого или солёного продукта с разделением партий по параметрам","Организация образцов, сортировки и оптовой или фирменной упаковки","Можно организовать лабораторный анализ афлатоксина с сертификатом партии","Склад и база подготовки в Кашмаре, Иран; наличие подтверждается для каждого заказа"],
  zh:["粒度及开口/闭口比例可按买方规格协商","可供应生果或盐焗产品，并按约定参数分批","可协调样品、分选及批量或买方品牌包装","可安排黄曲霉毒素实验室检测，并提供对应批次证明","仓储与备货基地位于伊朗卡什马尔；每笔订单均需重新确认库存"]
 };
 const buyerChecklist: Record<CatalogLanguage,{title:string;items:string[]}> = {
  fa:{title:"برای دریافت پیشنهاد قیمت چه اطلاعاتی ارسال کنید؟",items:["رقم و نوع محصول موردنظر","سایز یا مشخصات کیفی و درصد خندانی","مقدار سفارش و نوع بسته‌بندی","کشور مقصد و زمان‌بندی موردنظر"]},
  en:{title:"What to include in your quotation request",items:["Required variety and product form","Target size grade and quality parameters","Order quantity and packaging preference","Destination country and requested delivery schedule"]},
  ar:{title:"ما المعلومات المطلوبة لطلب عرض سعر؟",items:["الصنف ونوع المنتج المطلوب","الحجم ومعايير الجودة ونسبة الحبات المفتوحة","الكمية المطلوبة ونوع التعبئة","بلد الوجهة والموعد المطلوب للتسليم"]},
  ru:{title:"Что указать в запросе цены",items:["Нужный сорт и вид продукта","Калибр и параметры качества","Объём заказа и тип упаковки","Страна назначения и желаемые сроки поставки"]},
  zh:{title:"询价时请提供哪些信息？",items:["所需品种及产品形态","目标粒度和质量指标","订购数量及包装要求","目的国家和期望交货时间"]}
 };
 const checklist=buyerChecklist[language];
 return <main dir={dir} lang={language} className="min-h-screen bg-[#f7faf7] text-[#122b24]">
  <header className="sticky top-0 z-30 border-b border-[#e1ebe4] bg-white/95 backdrop-blur"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4">
   <Link to={catalogHomePath(language)} className="text-xl font-black text-[#123b2d]">PESTE<span className="text-[#20865c]">ONLINE</span></Link>
   <div className="flex items-center gap-2"><div className="flex items-center gap-1 rounded-full border border-[#dce8df] p-1"><Globe2 size={15} className="mx-2 text-[#527264]"/>{catalogLanguages.map(item=><Link key={item.code} to={catalogPath(item.code,slug)} className={"rounded-full px-2 py-1 text-xs font-bold "+(item.code===language?"bg-[#174d39] text-white":"text-[#587064]")}>{item.native}</Link>)}</div>
   <a data-cta-type="product-quote" href={WHATSAPP+"?text="+encodeURIComponent(message)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#176341] px-4 py-2.5 text-xs font-black text-white"><MessageCircle size={16}/>{t.request}</a></div>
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
     <div className="mt-8 rounded-[1.5rem] border border-[#dce9df] bg-white p-6 shadow-sm"><h2 className="text-lg font-black text-[#173c2d]">{t.request}</h2><p className="mt-3 text-sm leading-8 text-[#52675b]">{t.contact}</p><div className="mt-5 grid gap-3 sm:grid-cols-2"><a data-cta-type="product-quote" href={WHATSAPP+"?text="+encodeURIComponent(message)} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#176341] px-4 py-4 text-sm font-black text-white shadow-md"><MessageCircle size={18}/>{t.whatsapp}</a><a data-cta-type="product-sample" href={WHATSAPP+"?text="+encodeURIComponent(sampleMessage)} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#176341] bg-white px-4 py-4 text-sm font-black text-[#176341]"><MessageCircle size={18}/>{sampleLabel[language]}</a></div></div>
     {product.specifications?.length?<div className="mt-7"><h2 className="font-black text-[#173c2d]">{t.specs}</h2><div className="mt-3 flex flex-wrap gap-2">{product.specifications.map(spec=><span key={spec} className="inline-flex items-center gap-1 rounded-full border border-[#dce8df] bg-white px-4 py-2 text-sm text-[#466653]"><CheckCircle2 size={14} className="text-[#21865d]"/>{spec}</span>)}</div></div>:null}
    </section>
   </div>
   <section className="mt-12 grid gap-5 lg:grid-cols-[1.15fr_.85fr]"><article className="rounded-[1.6rem] border border-[#dfe9e2] bg-white p-7 md:p-9"><p className="text-xs font-black tracking-[.2em] text-[#168052]">PRODUCT STORY</p><h2 className="mt-3 text-2xl font-black text-[#123b2d]">{t.story}</h2><p className="mt-3 text-sm font-bold leading-8 text-[#345b45]">{t.storyLead}</p><p className="mt-4 text-sm leading-9 text-[#4e6256]">{narrative}</p><p className="mt-4 text-sm leading-9 text-[#64796d]">{t.storyText}</p></article><aside className="rounded-[1.6rem] bg-[#153d2d] p-7 text-white md:p-9"><Leaf size={26} className="text-[#a8d7b6]"/><h2 className="mt-4 text-xl font-black">{t.quality}</h2><ul className="mt-5 space-y-4 text-sm leading-7 text-white/75">{qualityPoints[language].map((point)=><li key={point}>• {point}</li>)}</ul></aside></section>
   <section className="mt-8 grid gap-5 lg:grid-cols-2"><article className="rounded-[1.5rem] border border-[#dce9df] bg-white p-6 md:p-8"><h2 className="text-xl font-black text-[#173c2d]">{checklist.title}</h2><ul className="mt-4 space-y-3 text-sm leading-7 text-[#52675b]">{checklist.items.map((item)=><li key={item} className="flex gap-2"><CheckCircle2 size={17} className="mt-1 shrink-0 text-[#21865d]"/><span>{item}</span></li>)}</ul></article><aside className="rounded-[1.5rem] border border-[#dce9df] bg-[#edf5ef] p-6 md:p-8"><h2 className="text-xl font-black text-[#173c2d]">{language==="fa"?"تأمین عمده از خراسان":language==="ar"?"توريد بالجملة من خراسان":language==="ru"?"Оптовые поставки из Хорасана":language==="zh"?"来自呼罗珊的批发供应":"Wholesale sourcing from Khorasan"}</h2><p className="mt-3 text-sm leading-8 text-[#52675b]">{language==="fa"?"تأمین مستقیم از کشاورزان منطقه خراسان؛ مقدار، سایز و بسته‌بندی هر سفارش پیش از نهایی‌شدن با خریدار هماهنگ می‌شود.":language==="ar"?"توريد مباشر من مزارعي خراسان، مع الاتفاق على الكمية والحجم والتعبئة قبل تأكيد الطلب.":language==="ru"?"Прямые закупки у фермеров Хорасана. Количество, калибр и упаковка согласуются до подтверждения заказа.":language==="zh"?"直接从呼罗珊农户采购；订单确认前与买方协商数量、粒度和包装。":"Direct sourcing from Khorasan farmers. Quantity, grade and packaging are agreed with the buyer before order confirmation."}</p><a data-cta-type="product-quote" href={WHATSAPP+"?text="+encodeURIComponent(message)} target="_blank" rel="noreferrer" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#176341] px-5 py-3 text-sm font-black text-white"><MessageCircle size={17}/>{t.whatsapp}</a></aside></section>
   {product.video_url&&<section className="mt-12"><h2 className="mb-4 flex items-center gap-2 text-xl font-black text-[#123b2d]"><Video className="text-[#21865d]"/>{t.video}</h2><video controls playsInline preload="metadata" className="max-h-[620px] w-full rounded-[1.6rem] border border-[#e0eae3] bg-black"><source src={product.video_url}/>Video playback is not supported.</video></section>}
   {product.description&&<section className="mt-12 rounded-[1.6rem] border border-[#e0eae3] bg-white p-7 md:p-9"><h2 className="flex items-center gap-2 text-xl font-black text-[#123b2d]"><Images className="text-[#21865d]"/>{t.description}</h2><p className="mt-4 whitespace-pre-line text-sm leading-9 text-[#64796d]">{localizedProductText(language,product.category,product.description)}</p></section>}
  </div>
 </main>;
}
