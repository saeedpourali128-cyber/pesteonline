import fs from "node:fs/promises";
import path from "node:path";
import ts from "typescript";

const SITE_URL = (process.env.VITE_SITE_URL || "https://www.pesteonline.com").replace(/\/+$/u, "");
const OUTPUT = path.resolve("out");
const languages = ["fa", "en", "ar", "ru", "zh"];
const localized = {
  fa: {
    dir:"rtl", home:"صفحه اصلی", catalog:"کاتالوگ عمده‌فروشی پسته ایرانی", intro:"انواع پسته و مغز پسته ایرانی را بررسی کنید. برای سایزبندی، مشخصات فنی، نمونه و شرایط خرید عمده با ما در ارتباط باشید.",
    contact:"استعلام خرید عمده در واتساپ", categories:{akbari:"پسته اکبری","ahmad-aghaei":"پسته احمدآقایی",fandoghi:"پسته فندقی","kaleh-ghouchi":"پسته کله‌قوچی",badami:"پسته بادامی","pistachio-kernels":"مغز پسته",other:"سایر محصولات"},
    descriptions:{
      akbari:"پسته اکبری با فرم کشیده و دانه‌های درشت شناخته می‌شود. سایزبندی، یکنواختی و مشخصات کیفی هر محموله باید با نمونه و سفارش خریدار تطبیق داده شود.",
      "ahmad-aghaei":"پسته احمدآقایی به‌خاطر ظاهر کشیده شناخته می‌شود. سایز و مشخصات محموله بر اساس نمونه واقعی و نیاز خریدار انتخاب می‌شود.",
      fandoghi:"پسته فندقی با فرم گردتر شناخته می‌شود و برای سفارش‌های عمده و کاربردهای گوناگون غذایی عرضه می‌شود.",
      "kaleh-ghouchi":"پسته کله‌قوچی با دانه‌های درشت و گرد شناخته می‌شود. یکنواختی سایز و مشخصات کیفی هر محموله باید بر اساس نمونه بررسی شود.",
      badami:"پسته بادامی فرم کشیده‌تری دارد. انتخاب محموله بر اساس سایز و مشخصات کیفی مورد توافق خریدار انجام می‌شود.",
      "pistachio-kernels":"مغز پسته برای صنایع غذایی و فرآوری عرضه می‌شود. رنگ، اندازه، درصد شکستگی و خلوص باید با کاربرد موردنظر خریدار تطبیق داشته باشد."
    },
    homeTitle:"تأمین عمده پسته ایرانی و صادرات | Peste Online",
    homeIntro:"تأمین عمده پسته اکبری، احمدآقایی، فندقی و مغز پسته از کاشمر ایران؛ بررسی نمونه، مشخصات فنی، سورتینگ، بسته‌بندی و هماهنگی صادرات.",
  },
  en: {
    dir:"ltr", home:"Home", catalog:"Iranian Pistachio Wholesale Catalog", intro:"Explore Iranian pistachio varieties and kernels. Contact Peste Online for grades, technical specifications, samples and wholesale supply inquiries.",
    contact:"Send a wholesale inquiry on WhatsApp", categories:{akbari:"Akbari pistachios","ahmad-aghaei":"Ahmad Aghaei pistachios",fandoghi:"Fandoghi pistachios","kaleh-ghouchi":"Kaleh Ghouchi pistachios",badami:"Badami pistachios","pistachio-kernels":"Pistachio kernels",other:"Other products"},
    descriptions:{
      akbari:"Akbari pistachios are recognized for their elongated shape and large appearance. Grade consistency should be confirmed against the buyer-approved sample.",
      "ahmad-aghaei":"Ahmad Aghaei pistachios are known for their elongated appearance. Size grades and lot specifications are selected according to the buyer's requirements.",
      fandoghi:"Fandoghi pistachios have a rounder shape and are a versatile option for wholesale food-market requirements.",
      "kaleh-ghouchi":"Kaleh Ghouchi pistachios are known for their large, rounded nuts. Size distribution and lot uniformity should be checked against a sample.",
      badami:"Badami pistachios have a slimmer, elongated shape. Each lot is selected according to agreed size and quality parameters.",
      "pistachio-kernels":"Pistachio kernels are supplied for food manufacturing and ingredient applications. Color, size, breakage and purity should match the buyer's intended use."
    },
    homeTitle:"Iranian Pistachio Wholesale Supplier & Export | Peste Online",
    homeIntro:"Wholesale Iranian pistachios and kernels from Kashmar, Iran. Explore varieties, grades, samples, packaging and export supply inquiries.",
  },
  ar: {
    dir:"rtl", home:"الرئيسية", catalog:"كتالوج الفستق الإيراني بالجملة", intro:"تعرّف على أصناف الفستق الإيراني ولب الفستق. تواصل معنا للحصول على الأحجام والمواصفات والعينات ومعلومات التوريد بالجملة.",
    contact:"إرسال طلب شراء بالجملة عبر واتساب", categories:{akbari:"فستق أكبري","ahmad-aghaei":"فستق أحمد آقايي",fandoghi:"فستق فندقي","kaleh-ghouchi":"فستق کله قوچي",badami:"فستق بادامي","pistachio-kernels":"لب الفستق",other:"منتجات أخرى"},
    descriptions:{
      akbari:"يتميز فستق أكبري بشكله الطويل وحجمه الكبير. يجب مطابقة تجانس الحجم مع العينة والمواصفات المعتمدة.",
      "ahmad-aghaei":"يُعرف فستق أحمد آقايي بشكله الطويل، ويتم اختيار الحجم ومواصفات الدفعة وفق متطلبات المشتري.",
      fandoghi:"يتميز الفستق الفندقي بشكله المستدير، وهو خيار مناسب لمتطلبات أسواق الأغذية والشراء بالجملة.",
      "kaleh-ghouchi":"يتميز فستق کله قوچي بحبات كبيرة ومستديرة، ويجب فحص توزيع الأحجام وتجانس الدفعة وفق العينة.",
      badami:"يتميز فستق بادامي بشكله النحيف والطويل، ويتم اختيار كل دفعة وفق الحجم والجودة المتفق عليهما.",
      "pistachio-kernels":"يستخدم لب الفستق في الصناعات الغذائية. يجب أن يتناسب اللون والحجم ونسبة الكسر والنقاء مع استخدام المشتري."
    },
    homeTitle:"مورد الفستق الإيراني بالجملة والتصدير | Peste Online",
    homeIntro:"توريد الفستق الإيراني ولب الفستق بالجملة من كاشمر، إيران، مع تنسيق العينات والمواصفات والفرز والتعبئة وطلبات التصدير.",
  },
  ru: {
    dir:"ltr", home:"Главная", catalog:"Каталог иранских фисташек оптом", intro:"Ознакомьтесь с сортами иранских фисташек и ядрами. Свяжитесь с Peste Online для уточнения калибра, спецификаций, образцов и оптовых поставок.",
    contact:"Отправить оптовый запрос в WhatsApp", categories:{akbari:"Фисташки Акбари","ahmad-aghaei":"Фисташки Ахмад-Акаи",fandoghi:"Фисташки Фандоги","kaleh-ghouchi":"Фисташки Калле-Гучи",badami:"Фисташки Бадами","pistachio-kernels":"Ядра фисташек",other:"Другие продукты"},
    descriptions:{
      akbari:"Акбари отличается вытянутой формой и крупными орехами. Однородность калибра проверяется по утвержденному образцу.",
      "ahmad-aghaei":"Ахмад-Акаи известен вытянутой формой. Калибр и параметры партии подбираются по требованиям покупателя.",
      fandoghi:"Фандоги имеет округлую форму и подходит для различных оптовых требований пищевого рынка.",
      "kaleh-ghouchi":"Калле-Гучи отличается крупными округлыми орехами. Важны распределение по калибру и однородность партии.",
      badami:"Бадами имеет более узкую вытянутую форму. Партия подбирается по согласованным параметрам размера и качества.",
      "pistachio-kernels":"Ядра фисташек используются в пищевом производстве. Цвет, размер, лом и чистота должны соответствовать назначению."
    },
    homeTitle:"Иранские фисташки оптом — поставщик и экспорт | Peste Online",
    homeIntro:"Оптовые поставки иранских фисташек и ядер из Кашмара, Иран. Спецификации, образцы, сортировка, упаковка и координация экспортных запросов.",
  },
  zh: {
    dir:"ltr", home:"首页", catalog:"伊朗开心果批发目录", intro:"了解伊朗开心果品种及果仁批发目录，查询阿克巴里、艾哈迈德阿盖伊、圆粒及卡莱古奇等品种，以及粒度、开口率、果仁等级、样品和包装供应信息。",
    contact:"通过 WhatsApp 发送批发询价", categories:{akbari:"阿克巴里开心果","ahmad-aghaei":"艾哈迈德阿盖伊开心果",fandoghi:"圆粒开心果","kaleh-ghouchi":"卡莱古奇开心果",badami:"巴达米开心果","pistachio-kernels":"开心果仁",other:"其他产品"},
    descriptions:{
      akbari:"阿克巴里开心果以细长外形和较大颗粒为特点。粒度均匀性应依据确认样品和订单规格核验。",
      "ahmad-aghaei":"艾哈迈德阿盖伊开心果外形细长，具体粒度和批次规格根据买方要求确定。",
      fandoghi:"圆粒开心果外形较圆，可满足不同食品市场的批发需求。",
      "kaleh-ghouchi":"卡莱古奇开心果颗粒较大且圆润，选择时应关注粒度分布和批次均匀性。",
      badami:"巴达米开心果外形较细长，每批产品根据约定的粒度和质量指标选择。",
      "pistachio-kernels":"开心果仁用于食品制造和配料。颜色、大小、破碎率和纯度应符合买方用途。"
    },
    homeTitle:"伊朗开心果批发供应商与出口 | Peste Online",
    homeIntro:"Peste Online 从伊朗卡什马尔批发供应开心果及果仁，面向进口商和食品制造商提供品种选择、粒度与批次规格沟通、样品协调、分选、包装及出口询价服务。",
  },
};
const optimizedImageAssets = [
  ["fandoghi pistachio.jpg", "/images/optimized/fandoghi.webp", [480,800,1200]],
  ["fandoghi.webp", "/images/optimized/fandoghi.webp", [480,800,1200]],
  ["akbari-pistachio.webp", "/images/optimized/akbari-pistachio.webp", [480,800,1200]],
  ["in-shell-pistachio-01.webp", "/images/optimized/in-shell-pistachio-01.webp", [480,800,1000]],
  ["in-shell-pistachio-02.webp", "/images/optimized/in-shell-pistachio-02.webp", [480,800,1000]],
  ["kernel-bowl-01.webp", "/images/optimized/kernel-bowl-01.webp", [480,800,1000]],
  ["kernel-bowl-02.webp", "/images/optimized/kernel-bowl-02.webp", [480,800,1000]],
  ["laboratory.webp", "/images/optimized/laboratory.webp", [480,800,1000]],
  ["saeed-pourali.webp", "/images/optimized/saeed-pourali.webp", [480,512]],
];
function findOptimizedImage(url) {
  if (!url) return undefined;
  let decoded = url;
  try { decoded = decodeURIComponent(url); } catch {}
  return optimizedImageAssets.find(([filename]) => decoded.toLowerCase().includes(filename.toLowerCase()));
}
function optimizedImage(url) { return findOptimizedImage(url)?.[1] || url; }
function optimizedImageSet(url) {
  const match = findOptimizedImage(url);
  if (!match) return "";
  const stem = match[1] === "fandoghi pistachio.jpg" ? "fandoghi" : match[1].replace(/\.[^.]+$/u, "");
  return match[2].map((width) => `${stem}-${width}.webp ${width}w`).join(", ");
}
function escapeHtml(value){return String(value??"").replace(/[&<>"']/gu,(c)=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function jsonForHtml(value){return JSON.stringify(value).replace(/</gu,"\\u003c").replace(/>/gu,"\\u003e").replace(/&/gu,"\\u0026");}
function catalogPath(language,slug=""){const route=(language==="fa"?"":"/"+language)+"/shop"+(slug?"/"+encodeURIComponent(slug):"");return route+"/";}
function absolute(route){const normalized=route.startsWith("/")?route:"/"+route;const clean=normalized==="/" ? "/" : (normalized.endsWith("/") ? normalized.slice(0,-1) : normalized);return SITE_URL+(clean==="/"?"/":clean+"/");}
function metaTag(attribute,key,value){return `<meta ${attribute}="${key}" content="${escapeHtml(value)}">`;}
function replaceMeta(html,attribute,key,tag){const safe=key.replace(/[.*+?^$()|[\]\\]/gu,"\\$&");const pattern=new RegExp('<meta\\s+'+attribute+'="'+safe+'"[^>]*>\\s*\\n?',"giu");const without=html.replace(pattern,"");return without.replace("</head>",tag+"\n</head>");}
function alternateLinks(routeForLanguage){return [...languages.map((lang)=>`<link rel="alternate" hreflang="${lang}" href="${escapeHtml(absolute(routeForLanguage(lang)))}">`),`<link rel="alternate" hreflang="x-default" href="${escapeHtml(absolute(routeForLanguage("en")))}">`].join("\n");}
function buildHtml(baseHtml,{title,description,language,canonical,body,image,imageSizes="100vw",structuredData,alternates,data,modulePreloads=[],preserveSnapshot=false,robots="index,follow,max-image-preview:large"}) {
 const dir=localized[language]?.dir || "ltr";
 let html=baseHtml.replace(/<html\s+lang="[^"]*"\s+dir="[^"]*">/iu,`<html lang="${language}" dir="${dir}">`);
 html=html.replace(/<title>[\s\S]*?<\/title>/iu,`<title>${escapeHtml(title)}</title>`);
 html=replaceMeta(html,"name","description",metaTag("name","description",description));
 html=replaceMeta(html,"name","robots",metaTag("name","robots",robots));
 for(const key of ["og:title","og:description","og:url","og:type","og:image","og:image:alt","og:locale"])html=replaceMeta(html,"property",key,metaTag("property",key,key==="og:locale"?({fa:"fa_IR",en:"en_US",ar:"ar",ru:"ru_RU",zh:"zh_CN",tr:"tr_TR"})[language]:key==="og:title"?title:key==="og:description"?description:key==="og:url"?canonical:key==="og:type"?"website":optimizedImage(image)||title));
 for(const key of ["twitter:card","twitter:title","twitter:description","twitter:image"])html=replaceMeta(html,"name",key,metaTag("name",key,key==="twitter:card"?"summary_large_image":key==="twitter:title"?title:key==="twitter:description"?description:optimizedImage(image)||""));
 html=html.replace(/<link\s+rel="canonical"[^>]*>\s*/iu,"");
  html=html.replace("</head>",`${modulePreloads.map((url)=>`<link rel="modulepreload" href="${escapeHtml(url)}">`).join("\n")}\n${image?`<link rel="preload" as="image" href="${escapeHtml(optimizedImage(image))}"${optimizedImageSet(image)?` imagesrcset="${escapeHtml(optimizedImageSet(image))}" imagesizes="${escapeHtml(imageSizes)}"`:""} fetchpriority="high">\n`:""}<link rel="canonical" href="${escapeHtml(canonical)}">\n${alternates}\n${structuredData?`<script type="application/ld+json">${jsonForHtml(structuredData)}</script>`:""}\n${data?`<script id="peste-prerender-data" type="application/json">${jsonForHtml(data)}</script>`:""}\n</head>`);
 const appMarkup=preserveSnapshot
  ? `<div id="peste-prerender-root">${body}</div><div id="root" hidden aria-hidden="true"></div>`
  : `<div id="root">${body}</div>`;
 html=html.replace('<div id="root"></div>',appMarkup);
 return html;
}
async function loadEnv(){
 try{const source=await fs.readFile(".env.example","utf8");for(const line of source.split(/\r?\n/u)){const m=line.match(/^([A-Z0-9_]+)=(.*)$/u);if(m&&!process.env[m[1]])process.env[m[1]]=m[2].trim().replace(/^["']|["']$/gu,"");}}catch{}
}
async function getProducts(){
 await loadEnv();
 const url=process.env.VITE_PUBLIC_SUPABASE_URL,key=process.env.VITE_PUBLIC_SUPABASE_ANON_KEY;
 if(!url||!key){console.warn("SEO prerender: Supabase public variables missing; product pages not prerendered.");return [];}
 try{
  const endpoint=new URL("/rest/v1/shop_products",url);
  endpoint.searchParams.set("select","id,name,slug,category,short_description,description,cover_image,gallery_urls,specifications,is_active,sort_order");
  endpoint.searchParams.set("is_active","eq.true");endpoint.searchParams.set("order","sort_order.asc");endpoint.searchParams.set("limit","1000");
  const response=await fetch(endpoint,{headers:{apikey:key,Authorization:`Bearer ${key}`,Accept:"application/json"},signal:AbortSignal.timeout(15000)});
  if(!response.ok)throw new Error(`Supabase returned ${response.status} ${response.statusText}`);
  return await response.json();
 }catch(error){console.warn(`SEO prerender: product query failed: ${error instanceof Error?error.message:String(error)}`);return [];}
}
async function loadMockArticleModule(filePath) {
 const source = await fs.readFile(filePath, "utf8");
 const javascript = ts.transpile(source, { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 });
 const encoded = Buffer.from(javascript, "utf8").toString("base64");
 return import(`data:text/javascript;base64,${encoded}`);
}
async function getArticles() {
 const [newsModule, analysisModule] = await Promise.all([
  loadMockArticleModule("src/mocks/newsArticles.ts"),
  loadMockArticleModule("src/mocks/analysisArticles.ts"),
 ]);
 const records = [
  ...(newsModule.allNewsArticles || []).map((article) => ({
   slug: article.slug, title: article.title, excerpt: article.summary, content: article.content,
   content_type: "news", published_at: null, author: article.source, meta_title: null,
   meta_description: article.summary, canonical_url: null, is_indexable: true, cover_image: null,
  })),
  ...(analysisModule.allAnalysisArticles || []).map((article) => ({
   slug: article.slug, title: `${article.analyst}: ${article.title}`, excerpt: article.content, content: article.content,
   content_type: "analysis", published_at: null, author: article.analyst, meta_title: null,
   meta_description: article.content.slice(0, 165), canonical_url: null, is_indexable: false, cover_image: null,
  })),
 ];
 await loadEnv();
 const url = process.env.VITE_PUBLIC_SUPABASE_URL, key = process.env.VITE_PUBLIC_SUPABASE_ANON_KEY;
 if (url && key) {
  try {
   const endpoint = new URL("/rest/v1/admin_articles", url);
   endpoint.searchParams.set("select", "slug,title,excerpt,content,cover_image,content_type,meta_title,meta_description,canonical_url,is_indexable,published_at,created_at,updated_at");
   endpoint.searchParams.set("status", "eq.published");
   endpoint.searchParams.set("order", "published_at.desc");
   endpoint.searchParams.set("limit", "1000");
   const response = await fetch(endpoint, { headers: { apikey: key, Authorization: `Bearer ${key}`, Accept: "application/json" }, signal: AbortSignal.timeout(15000) });
   if (!response.ok) throw new Error(`Supabase returned ${response.status} ${response.statusText}`);
   const databaseRecords = await response.json();
   const bySlug = new Map(records.map((article) => [article.slug, article]));
   for (const article of databaseRecords) bySlug.set(article.slug, article);
   return [...bySlug.values()];
  } catch (error) {
   console.warn(`SEO prerender: database articles could not be loaded: ${error instanceof Error ? error.message : String(error)}`);
  }
 }
 return records;
}
async function writeRoute(baseHtml,route,config){
 const file=route==="/"?path.join(OUTPUT,"index.html"):path.join(OUTPUT,route.replace(/^\/+|\/+$/gu,""),"index.html");
 await fs.mkdir(path.dirname(file),{recursive:true});await fs.writeFile(file,buildHtml(baseHtml,config),"utf8");return file;
}
function localizedName(product,language){
 if(language==="fa")return product.name;
 const grade=String(product.name||"").match(/\d{1,2}\s*[-–/]\s*\d{1,2}/);
 return localized[language].categories[product.category]||localized[language].categories.other ? (localized[language].categories[product.category]||localized[language].categories.other)+(grade?" "+grade[0]:"") : product.name;
}
function productCard(product,language,index){
 const name=localizedName(product,language),route=catalogPath(language,product.slug),desc=localized[language].descriptions[product.category]||localized[language].intro;
 const imagePriority=index<2?'loading="eager" fetchpriority="high"':'loading="lazy"';
 const image=product.cover_image?`<img src="${escapeHtml(optimizedImage(product.cover_image))}" alt="${escapeHtml(name)}" width="640" height="640" srcset="${escapeHtml(optimizedImageSet(product.cover_image))}" sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" decoding="async" ${imagePriority}>`:"";
 return `<article><a href="${escapeHtml(route)}">${image}<h2>${escapeHtml(name)}</h2></a><p>${escapeHtml(desc)}</p></article>`;
}
await fs.access(path.join(OUTPUT,"index.html"));
const baseHtml=await fs.readFile(path.join(OUTPUT,"index.html"),"utf8");
const products=await getProducts();
const firstCatalogImage=optimizedImage(products.find((product)=>Boolean(product.cover_image))?.cover_image);
const generated=[];
const manifestPath=path.join(OUTPUT,".vite","manifest.json");
let viteManifest={};
try { viteManifest=JSON.parse(await fs.readFile(manifestPath,"utf8")); }
catch { console.warn("SEO prerender: Vite manifest was not found; route chunk preloads are skipped."); }

function getModulePreloads(entryKey) {
 const visited=new Set();
 const files=[];
 const visit=(key)=>{
  if(visited.has(key))return;
  visited.add(key);
  const entry=viteManifest[key];
  if(!entry)return;
  for(const dependency of entry.imports||[])visit(dependency);
  if(entry.file&&entry.file.endsWith(".js"))files.push("/"+entry.file);
 };
 visit(entryKey);
 return [...new Set(files)];
}
const catalogModulePreloads=getModulePreloads("src/pages/shop/ShopPage.tsx");
const productModulePreloads=getModulePreloads("src/pages/shop/ProductPage.tsx");
console.log(`SEO prerender: preloading ${catalogModulePreloads.length} catalog and ${productModulePreloads.length} product JS module(s).`);

const homeTitle=localized.fa.homeTitle;
const homeBody=`<main lang="fa" dir="rtl"><nav><a href="/">Peste Online</a> · <a href="/shop">کاتالوگ محصولات</a> · <a href="/about">درباره مجموعه</a> · <a href="/contact">تماس</a></nav><header><p>PESTE ONLINE · IRANIAN PISTACHIO WHOLESALE</p><h1>تأمین عمده پسته ایرانی و صادرات</h1><p>${escapeHtml(localized.fa.homeIntro)}</p></header><section><h2>محصولات قابل تأمین</h2><p>${escapeHtml(localized.fa.intro)}</p><ul>${products.map((p)=>`<li><a href="${escapeHtml(catalogPath("fa",p.slug))}">${escapeHtml(p.name)}</a></li>`).join("")}</ul></section><section><h2>تأمین، کنترل کیفیت و آماده‌سازی سفارش</h2><p>هر سفارش بر اساس رقم پسته، سایز، درصد خندانی و دهان‌بستگی، نوع فرآوری و حجم موردنیاز بررسی می‌شود. پسته با پوست به‌صورت خام یا شور قابل سفارش است. مغز پسته نیز در انواع دست‌شکن، دستگاه‌شکن، گندمی، لپه و کالک یا مغز سبز و در گریدهای رنگی مختلف قابل بررسی است.</p><p>پیش از نهایی‌شدن سفارش، مشخصات محموله و نمونه با خریدار هماهنگ می‌شود. در صورت توافق، آزمایش آفلاتوکسین از طریق آزمایشگاه مرجعان خاتم تهران انجام می‌شود و گواهی مربوط به نمونه یا محموله بررسی‌شده ارائه خواهد شد. بسته‌بندی می‌تواند به‌صورت کیسه فله، کیسه، کارتن یا بسته‌بندی اختصاصی با برند خریدار باشد.</p><p>برای استعلام، رقم یا نوع مغز، سایز یا گرید، مقدار، نوع بسته‌بندی و کشور مقصد را ارسال کنید. امور حمل و گمرک از طریق شرکت حمل‌ونقل همکار هماهنگ می‌شود و شرایط تحویل بر اساس مقصد و توافق تجاری تعیین خواهد شد.</p></section><section><h2>صفحات اختصاصی بازارهای هدف صادرات</h2><ul><li><a href="/ru/markets/russia/">روسیه</a></li><li><a href="/markets/turkey/">ترکیه</a></li><li><a href="/zh/markets/china/">چین</a></li><li><a href="/en/markets/india/">هند</a></li><li><a href="/en/markets/europe/">اروپا</a></li></ul></section></main>`;
const homeSchema={"@context":"https://schema.org","@graph":[{"@type":"WebPage","name":homeTitle,"description":localized.fa.homeIntro,"url":absolute("/"),"inLanguage":"fa"},{"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"صفحه اصلی","item":absolute("/") }]}]};
generated.push(await writeRoute(baseHtml,"/",{title:homeTitle,description:localized.fa.homeIntro,language:"fa",canonical:absolute("/"),body:homeBody,image:firstCatalogImage,structuredData:homeSchema,imageSizes:"100vw",alternates:alternateLinks((lang)=>lang==="fa"?"/":"/"+lang)}));

// Generate a distinct crawlable homepage for every non-default language.
for (const language of languages.filter((item) => item !== "fa")) {
 const copy = localized[language];
 const route = "/" + language;
 const title = copy.homeTitle;
 const cards = products.map((product, index) => productCard(product, language, index)).join("");
 const body = `<main lang="${language}" dir="${copy.dir}"><nav><a href="/${language}/">Peste Online</a> · <a href="${catalogPath(language)}">${escapeHtml(copy.catalog)}</a> · <a href="/${language}/about/">${escapeHtml(language === "en" ? "About us" : language === "ar" ? "من نحن" : language === "ru" ? "О компании" : "关于我们")}</a> · <a href="/${language}/contact/">${escapeHtml(language === "en" ? "Contact" : language === "ar" ? "اتصل بنا" : language === "ru" ? "Контакты" : "联系")}</a></nav><header><p>PESTE ONLINE · IRANIAN PISTACHIO WHOLESALE</p><h1>${escapeHtml(title)}</h1><p>${escapeHtml(copy.homeIntro)}</p></header><section><h2>${escapeHtml(copy.catalog)}</h2><p>${escapeHtml(copy.intro)}</p><div>${cards}</div></section><section><h2>${escapeHtml(language === "en" ? "Sourcing, quality and export preparation" : language === "ar" ? "التوريد والجودة وتجهيز التصدير" : language === "ru" ? "Поставки, качество и подготовка к экспорту" : "采购、质量与出口准备")}</h2><p>${escapeHtml(copy.homeIntro)}</p><p><a href="/${language}/sourcing/">${escapeHtml(language === "en" ? "Direct sourcing" : language === "ar" ? "التوريد المباشر" : language === "ru" ? "Прямые поставки" : "直接采购")}</a> · <a href="/${language}/quality/">${escapeHtml(language === "en" ? "Quality control" : language === "ar" ? "مراقبة الجودة" : language === "ru" ? "Контроль качества" : "质量控制")}</a> · <a href="/${language}/export-services/">${escapeHtml(language === "en" ? "Export services" : language === "ar" ? "خدمات التصدير" : language === "ru" ? "Экспортные услуги" : "出口服务")}</a></p></section><footer><a href="https://wa.me/989300299373">${escapeHtml(copy.contact)}</a> · <a href="mailto:saeedpourali128@gmail.com">saeedpourali128@gmail.com</a></footer></main>`;
 const schema = {"@context":"https://schema.org","@graph":[{"@type":"WebPage","name":title,"description":copy.homeIntro,"url":absolute(route),"inLanguage":language},{"@type":"Organization","name":"Peste Online","url":SITE_URL,"address":{"@type":"PostalAddress","addressLocality":"Kashmar","addressCountry":"IR"}}]};
 generated.push(await writeRoute(baseHtml, route, {title,description:copy.homeIntro,language,canonical:absolute(route),body,image:firstCatalogImage,structuredData:schema,alternates:alternateLinks((lang)=>lang==="fa"?"/":"/"+lang),data:{type:"home",products},preserveSnapshot:false}));
}

for(const language of languages){
 const copy=localized[language],route=catalogPath(language),title=copy.catalog+" | Peste Online";
 const cards=products.map((p,index)=>productCard(p,language,index)).join("");
 const body=`<main lang="${language}" dir="${copy.dir}"><nav><a href="${language==="fa"?"/":"/"+language}">Peste Online</a> · <a href="${escapeHtml(route)}">${escapeHtml(copy.catalog)}</a></nav><header><p>IRANIAN PISTACHIO · WHOLESALE & EXPORT</p><h1>${escapeHtml(copy.catalog)}</h1><p>${escapeHtml(copy.intro)}</p></header><section><h2>${escapeHtml(copy.catalog)}</h2><div>${cards}</div></section><footer><a href="https://wa.me/989300299373">${escapeHtml(copy.contact)}</a></footer></main>`;
 const schema={"@context":"https://schema.org","@type":"CollectionPage","name":title,"description":copy.intro,"url":absolute(route),"inLanguage":language,"mainEntity":{"@type":"ItemList","itemListElement":products.map((p,index)=>({"@type":"ListItem","position":index+1,"name":localizedName(p,language),"url":absolute(catalogPath(language,p.slug))}))}};
 generated.push(await writeRoute(baseHtml,route,{title,description:copy.intro,language,canonical:absolute(route),body,image:firstCatalogImage,structuredData:schema,alternates:alternateLinks((lang)=>catalogPath(lang)),data:{type:"catalog",products},modulePreloads:catalogModulePreloads,imageSizes:"(min-width: 1024px) 48vw, 100vw",preserveSnapshot:false}));
}

for(const product of products){
 for(const language of languages){
  const copy=localized[language],slug=product.slug,route=catalogPath(language,slug),name=localizedName(product,language);
  const baseDescription=language==="fa"?(product.short_description||localized.fa.descriptions[product.category]):localized[language].descriptions[product.category];
  const descriptionSuffix={
   fa:"برای سفارش عمده، گرید، یکنواختی محموله، نوع بسته‌بندی و مشخصات موردنیاز خریدار پیش از تأیید نمونه هماهنگ می‌شود.",
   en:"For wholesale orders, grade, lot consistency, packaging and buyer specifications can be agreed before sample approval.",
   ar:"للطلبات بالجملة، يمكن الاتفاق على الدرجة وتجانس الدفعة والتعبئة ومواصفات المشتري قبل اعتماد العينة.",
   ru:"Для оптовых заказов калибр, однородность партии, упаковка и спецификации согласуются до утверждения образца.",
   zh:"批量采购可在样品确认前协商产品等级、批次均匀度、包装方式及买方规格。"
  }[language];
  const description=(baseDescription.length<70?(baseDescription+" "+descriptionSuffix):baseDescription).slice(0,160);
  const fullDescription=language==="fa"?(product.description||description):description;
  const images=[product.cover_image,...(product.gallery_urls||[])].filter(Boolean);
  const specs=(product.specifications||[]).length?`<section><h2>${language==="fa"?"سایزبندی و مشخصات قابل عرضه":"Available sizes & specifications"}</h2><ul>${product.specifications.map((spec)=>`<li>${escapeHtml(spec)}</li>`).join("")}</ul></section>`:"";
  const image=images[0]?`<img src="${escapeHtml(optimizedImage(images[0]))}" alt="${escapeHtml(name)}" width="1200" height="1200" srcset="${escapeHtml(optimizedImageSet(images[0]))}" sizes="(min-width: 1024px) 50vw, 100vw" fetchpriority="high" decoding="async">`:"";
  const gallery=images.slice(1).map((src,i)=>`<img src="${escapeHtml(optimizedImage(src))}" alt="${escapeHtml(name+" "+(i+2))}" width="640" height="640" srcset="${escapeHtml(optimizedImageSet(src))}" sizes="(min-width: 640px) 25vw, 50vw" loading="lazy">`).join("");
  const inquiry="https://wa.me/989300299373?text="+encodeURIComponent("Hello, I am interested in "+name+". Please share wholesale specifications and availability.");
  const body=`<main lang="${language}" dir="${copy.dir}"><nav><a href="${language==="fa"?"/":"/"+language}">${escapeHtml(copy.home)}</a> · <a href="${escapeHtml(catalogPath(language))}">${escapeHtml(copy.catalog)}</a> · <span>${escapeHtml(name)}</span></nav><header><p>PESTE ONLINE · WHOLESALE PRODUCT</p><h1>${escapeHtml(name)}</h1><p>${escapeHtml(description)}</p></header><section>${image}<div>${gallery}</div></section><section><h2>${language==="fa"?"مشخصات و معرفی محصول":"Product profile and specifications"}</h2><p>${escapeHtml(fullDescription)}</p>${specs}</section><section><h2>${escapeHtml(copy.contact)}</h2><a href="${escapeHtml(inquiry)}">${escapeHtml(copy.contact)}</a></section></main>`;
  const schema={"@context":"https://schema.org","@graph":[
   {"@type":"Product","name":name,"description":fullDescription,"image":images,"category":copy.categories[product.category]||copy.categories.other,"brand":{"@type":"Brand","name":"Peste Online"},"manufacturer":{"@type":"Organization","name":"Peste Online","url":SITE_URL},"url":absolute(route)},
   {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":copy.home,"item":absolute(language==="fa"?"/":"/"+language)},{"@type":"ListItem","position":2,"name":copy.catalog,"item":absolute(catalogPath(language))},{"@type":"ListItem","position":3,"name":name,"item":absolute(route)}]}
  ]};
  generated.push(await writeRoute(baseHtml,route,{title:name+" | Peste Online",description,language,canonical:absolute(route),body,image:optimizedImage(images[0]),imageSizes:"(min-width: 1024px) 50vw, 100vw",structuredData:schema,alternates:alternateLinks((lang)=>catalogPath(lang,slug)),data:{type:"product",product},modulePreloads:productModulePreloads,preserveSnapshot:false}));
 }
}

const corporateSeo = {
 fa: {
  about:["درباره Peste Online | تأمین‌کننده عمده پسته ایرانی","تأمین عمده پسته ایرانی از کاشمر؛ خرید مستقیم از کشاورزان خراسان، بررسی مشخصات هر محموله و هماهنگی سفارش‌های مستمر برای خریداران عمده.","Peste Online یک کسب‌وکار مستقل در زمینه تأمین و تجارت عمده پسته ایرانی است. انبار و فعالیت مجموعه در کاشمر قرار دارد. تأمین مستقیماً از کشاورزان منطقه خراسان انجام می‌شود. ظرفیت تأمین هر یک از چهار رقم فندقی، اکبری، احمدآقایی و کله‌قوچی تا ۱۰۰ تن در ماه است."],
  quality:["کنترل کیفیت و آزمایش آفلاتوکسین پسته ایرانی | Peste Online","بررسی نمونه، تعیین مشخصات محموله و هماهنگی آزمایش آفلاتوکسین پسته ایرانی در آزمایشگاه مرجعان خاتم تهران پیش از ارسال.","پسته با پوست به‌صورت خام یا شور و بر اساس سایز، درصد خندانی و دهان‌بستگی قابل سفارش است. آزمایش آفلاتوکسین در آزمایشگاه مرجعان خاتم تهران انجام می‌شود و گواهی آزمایش محموله ارائه می‌شود."],
  sourcing:["تأمین مستقیم پسته از خراسان | Peste Online","تأمین عمده پسته فندقی، اکبری، احمدآقایی و کله‌قوچی از کشاورزان خراسان، با انتخاب سایز، درصد خندانی و مشخصات مغز بر اساس سفارش خریدار.","تأمین مستقیماً از کشاورزان خراسان انجام می‌شود. ظرفیت هر یک از چهار رقم اصلی تا ۱۰۰ تن در ماه است. انواع مغز شامل دست‌شکن، دستگاه‌شکن، گندمی، لپه و کالک (مغز سبز) در گریدهای رنگی مختلف قابل سفارش است."],
  "export-services":["بسته‌بندی و هماهنگی صادرات پسته ایرانی | Peste Online","بسته‌بندی عمده پسته ایرانی در کیسه و کارتن، بسته‌بندی اختصاصی با برند خریدار و هماهنگی حمل و امور گمرکی از طریق شرکت همکار.","بسته‌بندی در کیسه فله، کیسه، کارتن و بسته‌بندی اختصاصی با برند خریدار (Private Label) قابل هماهنگی است. امور گمرکی از طریق شرکت حمل‌ونقل همکار انجام می‌شود."],
  contact:["تماس با تأمین‌کننده عمده پسته ایرانی | Peste Online","برای استعلام عمده پسته و مغز پسته ایرانی از کاشمر، نوع محصول، سایز، حجم موردنیاز، نوع بسته‌بندی و کشور مقصد را ارسال کنید.","واتساپ: +98 930 029 9373. ایمیل: saeedpourali128@gmail.com. نشانی: کاشمر، کیلومتر ۳ جاده کاشمر به خلیل‌آباد، ایران. برای استعلام، نوع محصول، سایز، حجم و کشور مقصد را ارسال کنید."]
 },
 en: {
  about:["About Peste Online | Iranian Pistachio Wholesale Supplier","Independent Iranian pistachio wholesale supplier in Kashmar. Direct farmer sourcing, buyer-defined grades, sample review and recurring supply inquiries.","Peste Online is an independent wholesale Iranian pistachio sourcing and trading business based in Kashmar, Iran. We source directly from farmers in Khorasan. Monthly supply capacity is up to 100 metric tons for each of the four main varieties: Fandoghi, Akbari, Ahmad Aghaei and Kaleh Ghouchi."],
  quality:["Pistachio Quality Control & Aflatoxin Testing | Peste Online","Review samples and lot specifications, and arrange pre-shipment aflatoxin testing through Marja'an Khatam laboratory in Tehran.","In-shell pistachios can be supplied raw or salted, with size grades and open-shell/closed-shell ratios agreed against the buyer specification. Aflatoxin testing is conducted by Marja'an Khatam reference laboratory in Tehran, and a laboratory certificate is provided for the tested lot."],
  sourcing:["Iranian Pistachio Sourcing from Khorasan | Peste Online","Wholesale Fandoghi, Akbari, Ahmad Aghaei and Kaleh Ghouchi pistachios sourced from Khorasan farmers to buyer-defined size and lot specifications.","We source directly from farmers in Khorasan. Monthly supply capacity is up to 100 metric tons for each of the four main varieties. Kernel options include hand-cracked, machine-cracked, broken wheat-grade, split kernels and green kernels (Kaalak), with different color grades."],
  "export-services":["Pistachio Export Packaging | Peste Online","Bulk bags, cartons and buyer-branded private-label packaging for Iranian pistachios, with export transport and customs coordination.","Packaging can be arranged in bulk bags, bags, cartons and buyer-branded private-label formats. Customs procedures are coordinated through a partner logistics company."],
  contact:["Contact Peste Online | Iranian Pistachio Wholesale","Contact our Kashmar team for wholesale Iranian pistachios and kernels. Share the variety, size, volume, packaging and destination for a focused quotation.","WhatsApp: +98 930 029 9373. Email: saeedpourali128@gmail.com. Address: 3 km on Kashmar–Khalilabad Road, Kashmar, Iran. Please share the variety, size, required quantity and destination country."]
 },
 ar: {
  about:["من نحن | Peste Online لتوريد الفستق الإيراني بالجملة","شركة مستقلة لتوريد الفستق الإيراني في كاشمر مع الشراء المباشر من مزارعي خراسان.","Peste Online شركة مستقلة لتوريد وتجارة الفستق الإيراني بالجملة ومقرها كاشمر. يتم التوريد مباشرة من مزارعي خراسان، وتصل القدرة إلى 100 طن شهريًا لكل صنف من الأصناف الأربعة الرئيسية: فندقي وأكبري وأحمد آقايي وكله قوچي."],
  quality:["مراقبة جودة الفستق وفحص الأفلاتوكسين | Peste Online","مراجعة العينات وتأكيد مواصفات الدفعة، مع تنسيق فحص الأفلاتوكسين في مختبر مرجعان خاتم بطهران قبل الشحن وتقديم شهادة الفحص للمشتري.","يتوفر الفستق بقشره نيئًا أو مملحًا، مع الاتفاق على الحجم ونسبة الحبات المفتوحة والمغلقة. يُجرى فحص الأفلاتوكسين في مختبر مرجعان خاتم المرجعي في طهران، وتُقدم شهادة المختبر للشحنة التي تم فحصها."],
  sourcing:["توريد الفستق الإيراني مباشرة من خراسان | Peste Online","توريد أصناف فندقي وأكبري وأحمد آقايي وكله قوچي مباشرة من مزارعي خراسان.","يتم التوريد مباشرة من مزارعي خراسان، بقدرة تصل إلى 100 طن شهريًا لكل صنف من الأصناف الأربعة الرئيسية. تشمل أنواع اللب: المقشور يدويًا وآليًا، والمكسر، والمجروش، واللب الأخضر كالاك بدرجات لونية مختلفة."],
  "export-services":["تعبئة وتنسيق تصدير الفستق الإيراني | Peste Online","تعبئة الفستق الإيراني بالجملة في أكياس وكراتين، وتعبئة خاصة بعلامة المشتري، مع تجهيز الطلب وتنسيق النقل والإجراءات الجمركية عبر شركة شريكة.","يمكن ترتيب التعبئة في أكياس سائبة وأكياس وكراتين وتعبئة خاصة بعلامة المشتري. تُنسق الإجراءات الجمركية عبر شركة نقل شريكة."],
  contact:["اتصل بـ Peste Online | توريد الفستق الإيراني بالجملة","تواصل مع فريقنا في كاشمر، إيران للاستفسار عن توريد الفستق ولب الفستق بالجملة. أرسل الصنف والحجم والكمية المطلوبة وبلد الوجهة للحصول على رد مناسب.","واتساب: +98 930 029 9373. البريد: saeedpourali128@gmail.com. العنوان: كاشمر، الكيلومتر 3 على طريق كاشمر إلى خليل آباد، إيران."]
 },
 ru: {
  about:["О Peste Online | Иранские фисташки оптом","Независимый поставщик иранских фисташек из Кашмара с прямыми закупками у фермеров Хорасана.","Peste Online — независимая компания по оптовым поставкам иранских фисташек из Кашмара. Мы закупаем продукцию напрямую у фермеров Хорасана. Мощность поставок — до 100 тонн в месяц для каждого из четырех основных сортов: Фандоги, Акбари, Ахмад-Акаи и Калле-Гучи."],
  quality:["Контроль качества и анализ афлатоксина | Peste Online","Проверка образцов и организация лабораторного анализа афлатоксина до отгрузки.","Фисташки в скорлупе доступны сырыми или солеными; калибр и доля раскрытых и закрытых орехов согласуются с покупателем. Анализ афлатоксина проводит референсная лаборатория Marja'an Khatam в Тегеране; для проверенной партии предоставляется сертификат."],
  sourcing:["Поставки иранских фисташек из Хорасана | Peste Online","Прямые закупки Фандоги, Акбари, Ахмад-Акаи и Калле-Гучи у фермеров Хорасана.","Мы закупаем фисташки напрямую у фермеров Хорасана. Мощность — до 100 тонн в месяц для каждого из четырех основных сортов. Варианты ядра: ручной и машинный раскол, дробленое ядро, половинки и зеленое ядро Калак разных цветовых категорий."],
  "export-services":["Упаковка фисташек и экспорт | Peste Online","Оптовая и фирменная упаковка, подготовка заказов и координация экспорта.","Доступна упаковка в мешки навалом, мешки, коробки и индивидуальная упаковка под брендом покупателя. Таможенные процедуры координируются через партнерскую транспортную компанию."],
  contact:["Контакты Peste Online | Иранские фисташки оптом","Свяжитесь с командой Peste Online в Кашмаре по вопросам оптовых поставок иранских фисташек и ядер. Укажите сорт, калибр, объем, упаковку и страну назначения.","WhatsApp: +98 930 029 9373. Email: saeedpourali128@gmail.com. Адрес: Кашмар, 3-й км дороги Кашмар–Халил-Абад, Иран."]
 },
 zh: {
  about:["关于 Peste Online | 伊朗开心果批发供应","Peste Online 位于伊朗卡什马尔，直接从呼罗珊农户采购开心果，面向进口商和食品企业提供批发供应、批次规格沟通及持续采购协调服务。","Peste Online 是一家位于伊朗卡什马尔的独立开心果批发供应与贸易企业，直接从呼罗珊地区农户采购。四个主要品种——圆粒、阿克巴里、艾哈迈德阿盖伊和卡莱古奇——每个品种月供应能力最高可达100公吨。"],
  quality:["开心果质量控制与黄曲霉毒素检测 | Peste Online","可安排样品核验和批次规格确认，并在发货前协调德黑兰 Marja'an Khatam 实验室进行黄曲霉毒素检测，向买方提供对应批次的检测证明。","带壳开心果可供应生果或盐焗产品，粒度、开口率和闭口率按买方规格协商。黄曲霉毒素检测由德黑兰 Marja'an Khatam 参考实验室进行，并向买方提供该批次的实验室检测证明。"],
  sourcing:["呼罗珊伊朗开心果直接采购 | Peste Online","Peste Online 直接从伊朗呼罗珊地区农户采购开心果，主要供应圆粒、阿克巴里、艾哈迈德阿盖伊和卡莱古奇品种，并按买方要求确认粒度、批次规格、数量和交付安排。","我们直接从呼罗珊农户采购。四个主要品种每个品种月供应能力最高可达100公吨。果仁类型包括手工开壳、机器开壳、碎仁、半仁及绿色果仁 Kaalak，并可按不同颜色等级供应。"],
  "export-services":["伊朗开心果出口包装与协调 | Peste Online","提供伊朗开心果散装袋、普通袋、纸箱及买方自有品牌包装方案，并根据订单数量和目的地协调出口运输与合作物流公司的清关手续。","可按订单安排散装袋、袋装、纸箱及买方自有品牌包装。海关手续通过合作物流公司协调。"],
  contact:["联系 Peste Online | 伊朗开心果批发","联系位于伊朗卡什马尔的 Peste Online 团队，咨询伊朗带壳开心果及开心果仁批发。请提供品种、粒度、采购数量、包装方式和目的地，以便沟通报价。","WhatsApp：+98 930 029 9373。邮箱：saeedpourali128@gmail.com。地址：伊朗卡什马尔，卡什马尔至哈利勒阿巴德公路3公里处。"]
 }
};
const corporateExtra = {
 fa: {
  about:"مدل همکاری بر پایه مشخصات روشن هر سفارش است. خریدار می‌تواند رقم پسته، سایز، درصد خندانی و دهان‌بستگی، نوع فرآوری و حجم موردنیاز را اعلام کند. پس از بررسی امکان تأمین، نمونه و مشخصات محموله برای تأیید هماهنگ می‌شود. چهار رقم اصلی فندقی، اکبری، احمدآقایی و کله‌قوچی عرضه می‌شوند و برای هر رقم ظرفیت تأمین تا ۱۰۰ تن در ماه قابل برنامه‌ریزی است. سفارش‌های مستمر ماهانه نیز با توجه به فصل، موجودی و توافق تجاری بررسی می‌شوند.",
  quality:"کنترل کیفیت بر اساس مشخصات مورد توافق و نمونه واقعی انجام می‌شود. برای پسته با پوست می‌توان سایز، درصد خندانی، دهان‌بستگی، عیوب ظاهری و خام یا شور بودن را مشخص کرد. برای مغز پسته نیز نوع مغز، رنگ، اندازه و میزان شکستگی اهمیت دارد. در صورت توافق، نمونه یا محموله برای آزمایش آفلاتوکسین به آزمایشگاه مرجعان خاتم تهران ارسال می‌شود و گواهی مربوط به همان نمونه یا محموله در اختیار خریدار قرار می‌گیرد. معیار پذیرش و روش نمونه‌برداری باید پیش از ارسال هماهنگ شود.",
  sourcing:"تأمین از کشاورزان منطقه خراسان انجام می‌شود و انتخاب محموله با توجه به نوع پسته و نیاز بازار مقصد صورت می‌گیرد. چهار رقم اصلی شامل فندقی، اکبری، احمدآقایی و کله‌قوچی هستند؛ بادامی نیز در صورت موجودی قابل بررسی است. پسته با پوست می‌تواند خام یا شور باشد و سایزبندی، درصد خندانی و دهان‌بستگی بر اساس سفارش تفکیک شود. در بخش مغز، گزینه‌ها شامل دست‌شکن، دستگاه‌شکن، گندمی، لپه و کالک یا مغز سبز هستند. گرید رنگی، اندازه و میزان شکستگی باید در نمونه و مشخصات مکتوب سفارش ثبت شود.",
  "export-services":"نوع بسته‌بندی با توجه به محصول، حجم سفارش، شیوه حمل و الزامات خریدار تعیین می‌شود. گزینه‌ها شامل کیسه فله، کیسه‌های بسته‌بندی، کارتن و بسته‌بندی اختصاصی با برند خریدار است. پیش از آماده‌سازی سفارش، وزن خالص هر بسته، تعداد بسته‌ها، علامت‌گذاری و اطلاعات موردنیاز روی کارتن باید مشخص شود. هماهنگی حمل صادراتی و امور گمرکی از طریق شرکت حمل‌ونقل همکار انجام می‌شود؛ مسیر حمل، اسناد، زمان‌بندی و شرایط تحویل به کشور مقصد و توافق تجاری بستگی دارد.",
  contact:"برای دریافت پاسخ دقیق، نوع محصول، سایز یا گرید، خام یا شور بودن، مقدار موردنیاز، نوع بسته‌بندی، کشور و شهر مقصد و زمان تقریبی تحویل را ارسال کنید. در صورت داشتن مشخصات فنی یا عکس نمونه مرجع، آن را نیز ضمیمه کنید. ارتباط فروش از طریق واتساپ با شماره +98 930 029 9373 و ایمیل saeedpourali128@gmail.com انجام می‌شود. نشانی انبار و فعالیت مجموعه: کاشمر، کیلومتر ۳ جاده کاشمر به خلیل‌آباد، ایران."
 },
 en: {
  about:"The supply process is specification-led. Buyers can identify variety, size, open-shell and closed-shell ratios, processing preference and required volume. Availability is checked before a representative sample and lot specification are agreed. The four main varieties are Fandoghi, Akbari, Ahmad Aghaei and Kaleh Ghouchi, with planning capacity of up to 100 metric tons per month for each variety. Recurring monthly programs can be discussed subject to crop, availability and commercial agreement.",
  quality:"Quality is assessed against a written specification and an actual sample. For in-shell pistachios, buyers may define size, open-shell ratio, closed-shell ratio, visible defects and whether the product is raw or salted. Kernel orders may specify kernel type, color grade, size and breakage level. When agreed, a sample or lot can be submitted for aflatoxin testing through Marja'an Khatam laboratory in Tehran, with the corresponding certificate shared with the buyer. Sampling method and acceptance limits should be agreed before shipment.",
  sourcing:"Peste Online sources pistachios directly from farmers in Khorasan and selects lots according to the destination market and buyer specification. The four main varieties are Fandoghi, Akbari, Ahmad Aghaei and Kaleh Ghouchi; Badami can also be discussed subject to availability. In-shell products can be supplied raw or salted, with size and open-shell or closed-shell ratios graded to order. Kernel options include hand-cracked, machine-cracked, Gandomi, split kernels and Kalak green kernels. Color grade, size and breakage should be recorded in the approved sample and order specification.",
  "export-services":"Packaging is selected according to product type, order volume, transport method and buyer requirements. Available formats include bulk sacks, bags, cartons and buyer-branded private-label packaging. Before an order is prepared, the parties should confirm net weight per pack, pack count, carton markings and label information. Export transport and customs procedures are coordinated through a partner logistics company. The route, documents, schedule and delivery terms depend on destination and commercial agreement.",
  contact:"For a useful quotation, include the variety or kernel type, target size or grade, raw or salted preference, required quantity, packaging format, destination country and expected delivery window. A technical specification or reference sample photo can help clarify the request. Contact the sales team on WhatsApp at +98 930 029 9373 or email saeedpourali128@gmail.com. The warehouse and operating location is Kashmar, 3 km on Kashmar–Khalilabad Road, Iran."
 },
 ar: {
  about:"تعتمد آلية التوريد على مواصفات واضحة لكل طلب. يمكن للمشتري تحديد الصنف والحجم ونسبة الحبات المفتوحة والمغلقة ونوع المعالجة والكمية المطلوبة. يتم التحقق من التوفر ثم تنسيق العينة ومواصفات الدفعة للموافقة. تشمل الأصناف الرئيسية فندقي وأكبري وأحمد آقايي وكله قوچي، مع إمكانية التخطيط لتوريد يصل إلى 100 طن شهرياً لكل صنف. ويمكن مناقشة برامج التوريد المتكررة وفق الموسم والتوفر والاتفاق التجاري.",
  quality:"يتم تقييم الجودة وفق مواصفات مكتوبة وعينة فعلية. يمكن تحديد الحجم ونسبة الحبات المفتوحة والمغلقة والعيوب الظاهرة وما إذا كان المنتج نيئاً أو مملحاً. وبالنسبة إلى اللب، يمكن تحديد النوع واللون والحجم ونسبة الكسر. عند الاتفاق، يمكن إرسال العينة أو الدفعة لفحص الأفلاتوكسين لدى مختبر مرجعان خاتم في طهران، وتقديم شهادة المختبر الخاصة بالعينة أو الدفعة التي تم فحصها. يجب الاتفاق مسبقاً على طريقة أخذ العينة وحدود القبول.",
  sourcing:"يتم توريد الفستق مباشرة من مزارعي منطقة خراسان، واختيار الدفعات وفق سوق الوجهة ومواصفات المشتري. تشمل الأصناف الرئيسية فندقي وأكبري وأحمد آقايي وكله قوچي، ويمكن بحث صنف بادامي حسب التوفر. يتوفر الفستق بقشره نيئاً أو مملحاً، مع فرز الحجم ونسبة الحبات المفتوحة والمغلقة وفق الطلب. تشمل أنواع اللب المكسر يدوياً وآلياً وغندمي والمقسم وكالاك الأخضر. ينبغي تسجيل اللون والحجم ونسبة الكسر في العينة المعتمدة ومواصفات الطلب.",
  "export-services":"يتم اختيار التعبئة وفق نوع المنتج وحجم الطلب ووسيلة النقل ومتطلبات المشتري. تشمل الخيارات الأكياس السائبة والأكياس والكراتين والتعبئة الخاصة بعلامة المشتري. قبل تجهيز الطلب، يجب تأكيد الوزن الصافي لكل عبوة وعدد العبوات وعلامات الكراتين ومعلومات الملصق المطلوبة. يتم تنسيق النقل التصديري والإجراءات الجمركية عبر شركة لوجستية شريكة. يعتمد المسار والمستندات والجدول وشروط التسليم على بلد الوجهة والاتفاق التجاري.",
  contact:"للحصول على رد مناسب، يرجى إرسال نوع الفستق أو اللب، والحجم أو الدرجة المطلوبة، وما إذا كان المنتج نيئاً أو مملحاً، والكمية ونوع التعبئة وبلد ومدينة الوجهة وموعد التسليم المتوقع. يمكن إرفاق المواصفات الفنية أو صورة عينة مرجعية. للتواصل مع المبيعات عبر واتساب: +98 930 029 9373 أو البريد الإلكتروني: saeedpourali128@gmail.com. يقع المستودع في كاشمر، الكيلومتر الثالث من طريق كاشمر إلى خليل آباد، إيران."
 },
 ru: {
  about:"Работа строится вокруг спецификации каждой заявки. Покупатель указывает сорт, калибр, долю раскрытых и закрытых орехов, вид обработки и объем. После проверки наличия согласуются образец и параметры партии. Основные сорта: Фандоги, Акбари, Ахмад-Акаи и Калле-Гучи; планируемая мощность может достигать 100 тонн в месяц по каждому сорту. Регулярные поставки обсуждаются с учетом урожая, наличия и коммерческих условий.",
  quality:"Качество оценивается по письменной спецификации и физическому образцу. Для фисташек в скорлупе согласуются калибр, доля раскрытых и закрытых орехов, видимые дефекты и состояние продукта: сырой или соленый. Для ядра указываются тип, цветовая категория, размер и уровень дробления. По согласованию образец или партия направляется на анализ афлатоксина в лабораторию Marja'an Khatam в Тегеране; покупателю предоставляется сертификат на проверенный образец или партию. Метод отбора проб и критерии приемки согласуются заранее.",
  sourcing:"Фисташки закупаются напрямую у фермеров Хорасана, а партии подбираются с учетом рынка назначения и требований покупателя. Основные сорта: Фандоги, Акбари, Ахмад-Акаи и Калле-Гучи; Бадами можно рассмотреть при наличии. Фисташки в скорлупе доступны сырыми или солеными, с сортировкой по калибру и доле раскрытых и закрытых орехов. Варианты ядра: ручной и машинный раскол, Gandomi, половинки и зеленое ядро Kalak. Цвет, размер и доля дробленого ядра фиксируются в образце и спецификации заказа.",
  "export-services":"Упаковка подбирается с учетом продукта, объема заказа, способа перевозки и требований покупателя. Возможны мешки навалом, фасованные мешки, картонные коробки и упаковка под брендом покупателя. До подготовки заказа необходимо подтвердить вес нетто одной упаковки, количество мест, маркировку коробок и данные этикетки. Экспортная перевозка и таможенные процедуры координируются через партнерскую логистическую компанию. Маршрут, документы, график и условия поставки зависят от страны назначения и коммерческого соглашения.",
  contact:"Для предметного ответа укажите сорт или тип ядра, нужный калибр или категорию, сырой или соленый продукт, объем, вид упаковки, страну и город назначения и желаемый срок поставки. Техническую спецификацию или фото образца можно приложить к запросу. Связаться с отделом продаж можно через WhatsApp: +98 930 029 9373 или email: saeedpourali128@gmail.com. Склад находится в Кашмаре, 3-й км дороги Кашмар–Халил-Абад, Иран."
 },
 zh: {
  about:"Peste Online 采用按订单规格沟通的批发采购方式。买方可说明品种、粒度、开口率、闭口率、加工方式和需求数量。确认供应可能性后，再安排样品和批次规格供买方审核。主要品种包括圆粒、阿克巴里、艾哈迈德阿盖伊和卡莱古奇，每个主要品种的月度计划供应能力最高可达100公吨。持续月度采购可根据产季、实际供应情况和双方商业协议讨论。买方可先发送目标规格和预计采购周期，以便核对不同品种的可供数量。订单确认前，双方应明确样品确认方式、批次识别、包装要求、交付地点和文件清单。",
  quality:"产品质量应依据书面规格和实物样品评估。带壳开心果可确认粒度、开口率、闭口率、外观缺陷以及生果或盐焗状态。果仁订单可说明果仁类型、颜色等级、尺寸和碎仁比例。经双方确认后，可将样品或批次送往德黑兰 Marja'an Khatam 实验室进行黄曲霉毒素检测，并向买方提供对应样品或批次的检测证明。抽样方法和验收标准应在发货前协商确定。检测报告应注明对应样品或批次，不应将单个样品的结果直接延伸到未检测的其他批次。买方还应确认所需检测项目、实验室资质、报告语言以及目的市场对文件格式的要求。",
  sourcing:"产品直接从伊朗呼罗珊地区农户采购，并根据目的市场和买方规格选择批次。主要品种包括圆粒、阿克巴里、艾哈迈德阿盖伊和卡莱古奇；如有供应，也可讨论巴达米。带壳开心果可提供生果或盐焗产品，并按订单要求分级粒度、开口率和闭口率。果仁类型包括手工开壳仁、机器开壳仁、Gandomi、半仁和 Kalak 绿色果仁。颜色等级、尺寸和碎仁比例应在确认样品及订单规格中明确记录。对于食品加工用途，建议买方说明最终产品类型和生产工艺，以便选择适合的果仁形态。不同批次的规格和供应数量需分别核实，不能仅凭品种名称推定完全相同的产品特征。",
  "export-services":"包装方案根据产品类型、订单数量、运输方式和买方要求确定。可协调散装袋、普通袋、纸箱以及买方自有品牌包装。订单准备前，双方应确认每包净重、包装数量、纸箱标记及标签所需信息。出口运输和清关手续通过合作物流公司协调。运输路线、文件、时间安排和交货条件取决于目的国家及商业协议，订单确认前会核实执行可行性。买方应提前提供目的港、进口商信息、标签语言、每件净重和外箱标识要求。包装方案、装箱数量和运输条件应在样品及合同规格确认后安排。",
  contact:"为便于准确回复，请说明开心果品种或果仁类型、目标粒度或等级、生果或盐焗要求、采购数量、包装方式、目的国家和城市以及预计交货时间。也可附上技术规格或参考样品照片。销售联系：WhatsApp +98 930 029 9373，邮箱 saeedpourali128@gmail.com。仓库及业务地点位于伊朗卡什马尔至哈利勒阿巴德公路第3公里处。供应安排以实际库存和双方确认的规格为准。收到询价后，可先核对产品类型、规格和数量，再讨论样品、实验室检测、包装方式及运输安排。若买方有固定的采购标准或检验清单，请在首次联系时一并发送，以减少往返确认并提高报价准确性。"
 }
};
const corporateSlugs = {about:"about",quality:"quality",sourcing:"sourcing", "export-services":"export-services", contact:"contact"};
const languageHome = {fa:"صفحه اصلی",en:"Home",ar:"الرئيسية",ru:"Главная",zh:"首页"};
for (const language of languages) {
 const copy=localized[language];
 for (const section of ["about","quality","sourcing","export-services","contact"]) {
  const values=corporateSeo[language][section];
  const route=(language==="fa"?"":"/"+language)+"/"+corporateSlugs[section]+"/";
  const body='<main lang="'+language+'" dir="'+copy.dir+'"><nav><a href="'+(language==="fa"?"/":"/"+language)+'">'+languageHome[language]+'</a> · <a href="'+route+'">'+escapeHtml(values[0])+'</a> · <a href="'+catalogPath(language)+'">'+escapeHtml(copy.catalog)+'</a></nav><header><p>PESTE ONLINE · IRANIAN PISTACHIO WHOLESALE</p><h1>'+escapeHtml(values[0])+'</h1><p>'+escapeHtml(values[1])+'</p></header><section><h2>'+escapeHtml(values[0])+'</h2><p>'+escapeHtml(values[2])+'</p><p>'+escapeHtml(corporateExtra[language][section])+'</p></section><section><h2>'+escapeHtml(copy.catalog)+'</h2><ul>'+products.map(p=>'<li><a href="'+escapeHtml(catalogPath(language,p.slug))+'">'+escapeHtml(localizedName(p,language))+'</a></li>').join("")+'</ul></section><footer><a href="https://wa.me/989300299373">WhatsApp: +98 930 029 9373</a> · <a href="mailto:saeedpourali128@gmail.com">saeedpourali128@gmail.com</a></footer></main>';
  const schema={"@context":"https://schema.org","@type":"WebPage","name":values[0],"description":values[1],"url":absolute(route),"inLanguage":language,"isPartOf":{"@type":"WebSite","name":"Peste Online","url":SITE_URL}};
  generated.push(await writeRoute(baseHtml,route,{title:values[0],description:values[1],language,canonical:absolute(route),body,image:firstCatalogImage,structuredData:schema,alternates:alternateLinks(lang=>(lang==="fa"?"":"/"+lang)+"/"+corporateSlugs[section]),imageSizes:"(min-width: 1024px) 50vw, 100vw",preserveSnapshot:false}));
 }
}


const marketPages = [
 {key:"russia",language:"ru",route:"/ru/markets/russia/",title:"Иранские фисташки оптом для России | Peste Online",description:"Оптовый поставщик иранских фисташек и фисташкового ядра из Кашмара. Сорта, калибр, образцы, упаковка и запрос экспортного предложения для российского рынка.",intro:"Peste Online предлагает российским импортёрам, дистрибьюторам и производителям продуктов питания возможность запросить оптовые партии иранских фисташек и ядер из Кашмара, Хорасан. Параметры каждой партии согласуются отдельно.",buyerTitle:"Для российских импортёров и пищевых производств",buyerText:"Запросите информацию о сорте, калибре, доле раскрытых и закрытых орехов, цвете и характеристиках ядра. Мы можем обсудить образцы, сортировку, упаковку и документы, необходимые для предварительной оценки поставки.",specsTitle:"Что указать в запросе",specs:["Сорт и требуемый калибр","Доля раскрытых и закрытых орехов или характеристики ядра","Сырая или солёная продукция","Объём, тип упаковки и маркировка","Город назначения и требования к импортным документам"],processTitle:"Образцы, проверка и подготовка заказа",processText:"Перед заказом можно согласовать образец и спецификацию. Сортировка, упаковка и лабораторное исследование на афлатоксин могут быть организованы по отдельному согласованию. Сертификат относится к проверенному образцу или партии.",complianceTitle:"Импортные и платёжные требования",complianceText:"До оформления сделки стороны должны независимо проверить действующие санкционные ограничения, допустимость товара, банковских и платёжных маршрутов, таможенные правила и требования к маркировке в России и транзитных странах. Peste Online не предлагает обход ограничений; возможность законной поставки подтверждается до принятия заказа.",contactTitle:"Запросить оптовое предложение",contactText:"Укажите сорт, объём, требования к партии и город назначения. Наличие, параметры и законная логистическая возможность подтверждаются отдельно.",cta:"Отправить запрос в WhatsApp",products:[["Акбари","akbari","Удлинённый сорт; калибр и соотношение раскрытых и закрытых орехов уточняются для партии."],["Ахмад-Акаи","ahmad-aghaei","Удлинённый сорт; спецификация и однородность проверяются по образцу."],["Фандоги","fandoghi","Округлый сорт для различных оптовых и пищевых применений."],["Ядра фисташек","pistachio-kernels","Варианты ядра, цвет и доля фрагментов согласуются с назначением покупателя."]]},
 {key:"turkey",language:"en",route:"/markets/turkey/",title:"İran Antep fıstığı toptan | Peste Online",description:"Kaşmar, İran merkezli toptan İran Antep fıstığı ve iç fıstık tedariki. Akbari, Ahmad Aghaei, Fandoghi, numune, kalibre ve ambalaj seçenekleri.",intro:"Peste Online, Türkiye'deki ithalatçılar, kuruyemiş toptancıları ve gıda üreticileri için İran menşeli Antep fıstığı ve iç fıstık tedarik taleplerini değerlendirir. Ürün özellikleri ve parti uygunluğu her sipariş için ayrıca teyit edilir.",buyerTitle:"Türkiye'deki ithalatçılar ve gıda üreticileri için",buyerText:"Çeşit, kalibre, açık/kapalı tane oranı, iç fıstık rengi, kırık oranı ve ambalaj gereksinimlerinizi paylaşın. Numune ve parti şartları sipariş öncesinde birlikte netleştirilebilir.",specsTitle:"Teklif talebinde paylaşılması gerekenler",specs:["Çeşit ve istenen kalibre","Açık/kapalı tane oranı veya iç fıstık özellikleri","Çiğ ya da kavrulmuş/tuzlu ürün tercihi","Miktar, ambalaj ve etiketleme","Varış şehri ve ithalat için gereken belgeler"],processTitle:"Numune, kalite kontrolü ve sipariş hazırlığı",processText:"Sipariş öncesinde numune ve ürün spesifikasyonu üzerinde anlaşılabilir. Ayıklama, ambalaj ve aflatoksin laboratuvar testi ayrıca kararlaştırılabilir. Laboratuvar belgesi yalnızca test edilen numune veya parti için geçerlidir.",complianceTitle:"İthalat ve lojistik uygunluğu",complianceText:"Sipariş onayından önce taraflar güncel ithalat, gıda güvenliği, etiketleme, gümrük, yaptırım ve ödeme kurallarını kontrol etmelidir. Taşıma rotası ve yasal tedarik imkânı her işlem için ayrıca doğrulanır.",contactTitle:"Toptan fiyat teklifi isteyin",contactText:"Çeşidi, miktarı, parti özelliklerini ve varış şehrini gönderin. Güncel bulunabilirlik ve sevkiyat seçenekleri ayrıca teyit edilir.",cta:"WhatsApp üzerinden talep gönderin",products:[["Akbari Antep fıstığı","akbari","Uzun şekilli çeşit. Kalibre ve açık/kapalı tane oranı parti bazında teyit edilir."],["Ahmad Aghaei","ahmad-aghaei","Uzun görünümlü çeşit; boyut ve parti homojenliği numuneye göre değerlendirilir."],["Fandoghi","fandoghi","Yuvarlak taneli çeşit; farklı toptan ve gıda kullanım talepleri için."],["Antep fıstığı içi","pistachio-kernels","İç fıstık türü, renk ve kırık oranı kullanım amacına göre belirlenir."]]},
 {key:"china",language:"zh",route:"/zh/markets/china/",title:"伊朗开心果批发供应商｜面向中国进口商 | Peste Online",description:"面向中国进口商批发供应伊朗开心果及果仁，可咨询阿克巴里、艾哈迈德阿盖伊和圆粒品种，并沟通粒度、开口率、样品、分选、包装及进口文件要求。",intro:"Peste Online 面向中国进口商、坚果分销商和食品生产企业，提供伊朗开心果及果仁的批发询价与订单协调。每批产品的规格、可供数量和出口安排均需单独确认。",buyerTitle:"面向中国进口商与食品生产企业",buyerText:"请说明品种、粒度、开口率与闭口率、果仁颜色、碎仁比例、用途及包装要求。订单前可沟通样品和批次验收标准。",specsTitle:"询价时请提供",specs:["品种与目标粒度","开口率、闭口率或果仁规格","生果或盐焗产品要求","采购数量、包装和标签要求","目的港及进口文件要求"],processTitle:"样品、质量核验与订单准备",processText:"订单前可协商样品和书面规格。分选、包装及黄曲霉毒素实验室检测可按订单另行安排。检测证明仅对应实际检测的样品或批次。",complianceTitle:"进口合规与物流确认",complianceText:"交易前，买卖双方应核实中国现行食品进口、检验检疫、标签、海关、制裁及付款要求。目的港、运输路线和合法交易可行性须逐单确认，不应将未经核实的路线或许可视为已获批准。",contactTitle:"获取开心果批发报价",contactText:"请发送品种、数量、批次规格和目的港。产品供应情况及出口安排将在确认后回复。",cta:"通过 WhatsApp 发送询价",products:[["阿克巴里开心果","akbari","细长型品种；具体粒度和开口率按批次确认。"],["艾哈迈德阿盖伊开心果","ahmad-aghaei","外形细长；规格和批次均匀度以确认样品为准。"],["圆粒开心果","fandoghi","圆形颗粒，适用于不同批发和食品加工需求。"],["开心果仁","pistachio-kernels","果仁类型、颜色和碎仁比例根据买方用途协商。"]]},
 {key:"india",language:"en",route:"/en/markets/india/",title:"Iranian Pistachio Supplier for India | Wholesale & Kernels",description:"Request wholesale Iranian pistachios and kernels for India from Peste Online in Kashmar. Discuss Akbari, Ahmad Aghaei, Fandoghi, grades, samples and packaging.",intro:"Peste Online works with buyers seeking wholesale Iranian pistachios and pistachio kernels for the Indian market. Importers, ingredient manufacturers and nut distributors can request product specifications, sample coordination and a quotation for a defined lot.",buyerTitle:"For Indian importers and food manufacturers",buyerText:"Share your intended application and required product details: variety, size grade, open-shell ratio, kernel colour, broken percentage, raw or salted format, packaging and target quantity. We can discuss a sample and written lot specification before an order is confirmed.",specsTitle:"Information to include in an RFQ",specs:["Variety and required size grade","Open-shell/closed-shell ratio or kernel grade","Raw or salted product preference","Quantity, packaging and private-label requirements","Destination port and applicable import documentation"],processTitle:"Samples, quality review and order preparation",processText:"A sample and written specification can be discussed before an order. Sorting, packaging and aflatoxin laboratory testing may be coordinated by agreement. Any laboratory certificate applies to the sample or lot actually tested.",complianceTitle:"Import requirements",complianceText:"Before contracting, the buyer and seller should verify current Indian food-import, plant-quarantine, labelling, customs, sanctions and payment requirements with the relevant authorities and qualified import partners. Product admissibility and shipment arrangements must be confirmed for the specific transaction.",contactTitle:"Request a wholesale quotation",contactText:"Send the variety, target quantity, grade requirements and destination port. Availability, specifications and lawful shipment options are confirmed separately.",cta:"Request a quotation on WhatsApp",products:[["Akbari pistachios","akbari","An elongated variety. Size grade and open/closed-shell ratios are confirmed for each lot."],["Ahmad Aghaei pistachios","ahmad-aghaei","An elongated Iranian variety; lot consistency is checked against the approved sample."],["Fandoghi pistachios","fandoghi","A rounder variety for different wholesale and food-industry requirements."],["Iranian pistachio kernels","pistachio-kernels","Kernel type, colour grade and broken percentage should match the buyer's application."]]},
 {key:"europe",language:"en",route:"/en/markets/europe/",title:"Iranian Pistachios for Europe | Peste Online",description:"Iranian pistachios and kernels for European importers. Discuss grades, lot specifications, samples, packaging and export feasibility.",intro:"Peste Online supports enquiries from European importers, ingredient suppliers and food manufacturers looking for Iranian pistachios and pistachio kernels. Each enquiry is assessed against the buyer's product specification, destination country and applicable trade requirements.",buyerTitle:"For European importers and food-industry buyers",buyerText:"Define the variety, size grade, open-shell ratio, kernel colour, broken percentage, intended application and packaging format. A sample and lot specification can be discussed before any order is accepted.",specsTitle:"What to include in a wholesale enquiry",specs:["Variety and size grade","Open-shell/closed-shell ratio or kernel specification","Raw or salted format","Quantity, packaging and private-label needs","Destination country and required food-safety documentation"],processTitle:"Samples, testing and shipment preparation",processText:"Samples and written specifications can be agreed before an order. Sorting, packaging and aflatoxin testing may be coordinated by agreement; a laboratory certificate applies only to the sample or lot tested.",complianceTitle:"Destination-market compliance",complianceText:"EU and UK requirements are not identical. Buyers must confirm current food-safety, pesticide-residue, aflatoxin, traceability, labelling, customs, sanctions and payment rules for the destination country before contracting. Export feasibility and logistics are checked for each transaction; no blanket compliance or shipment guarantee is implied.",contactTitle:"Discuss a wholesale order",contactText:"Send your variety, target quantity, grade specification and destination country. We will review the request and confirm what can be offered for the specific lot.",cta:"Request a quotation on WhatsApp",products:[["Akbari pistachios","akbari","Elongated nuts; size and open/closed-shell ratios are confirmed for each lot."],["Ahmad Aghaei pistachios","ahmad-aghaei","Elongated variety; lot uniformity is checked against the approved sample."],["Fandoghi pistachios","fandoghi","Rounder variety for wholesale and ingredient applications."],["Pistachio kernels","pistachio-kernels","Kernel type, colour, size and breakage are matched to the buyer's use."]]}
];
for (const market of marketPages) {
 const base = market.language==="ru" ? "/ru" : market.language==="zh" ? "/zh" : market.language==="en" ? "/en" : "";
 const catalog = market.language==="ru" || market.language==="zh" ? `/${market.language}/shop/` : "/en/shop/";
 const dir = market.language==="zh" || market.language==="en" ? "ltr" : "ltr";
 const cards = market.products.map(([name,slug,detail])=>`<article><h3>${escapeHtml(name)}</h3><p>${escapeHtml(detail)}</p><a href="${catalog}${slug}/">${escapeHtml(name)} — ${market.language==="ru"?"Каталог":market.language==="zh"?"产品目录":market.language==="en"?"Product details":"Ürün detayları"}</a></article>`).join("");
 const bullets = market.specs.map((item)=>`<li>${escapeHtml(item)}</li>`).join("");
 const homeLabel = market.language==="ru"?"Главная":market.language==="zh"?"首页":market.language==="tr"?"Ana sayfa":"Home";
 const contactLabel = market.language==="ru"?"Контакты":market.language==="zh"?"联系我们":market.language==="tr"?"İletişim":"Contact";
 const body = `<main lang="${market.language}" dir="${dir}"><nav><a href="${base||"/"}">${homeLabel}</a> · <a href="${catalog}">${market.language==="ru"?"Каталог продукции":market.language==="zh"?"产品目录":market.language==="tr"?"Ürün kataloğu":"Product catalogue"}</a></nav><header><p>PESTE ONLINE · IRANIAN PISTACHIO WHOLESALE</p><h1>${escapeHtml(market.title)}</h1><p>${escapeHtml(market.intro)}</p></header><section><h2>${escapeHtml(market.buyerTitle)}</h2><p>${escapeHtml(market.buyerText)}</p></section><section><h2>${market.language==="ru"?"Ассортимент иранских фисташек":market.language==="zh"?"伊朗开心果产品":market.language==="tr"?"İran Antep fıstığı çeşitleri":"Iranian pistachio varieties and kernels"}</h2><div>${cards}</div></section><section><h2>${escapeHtml(market.specsTitle)}</h2><ul>${bullets}</ul></section><section><h2>${escapeHtml(market.processTitle)}</h2><p>${escapeHtml(market.processText)}</p></section><section><h2>${escapeHtml(market.complianceTitle)}</h2><p>${escapeHtml(market.complianceText)}</p></section><section><h2>${escapeHtml(market.contactTitle)}</h2><p>${escapeHtml(market.contactText)}</p><p><a href="https://wa.me/989300299373?text=${encodeURIComponent("Hello, I am interested in wholesale Iranian pistachios for this market. Please share available varieties, specifications and sample options.")}">${market.language==="ru"?"Отправить запрос в WhatsApp":market.language==="zh"?"通过 WhatsApp 发送询价":market.language==="tr"?"WhatsApp üzerinden talep gönderin":"Request a quotation on WhatsApp"}</a> · <a href="mailto:saeedpourali128@gmail.com">saeedpourali128@gmail.com</a></p></section><footer>PESTE ONLINE · Kashmar, Iran</footer></main>`;
 const schema={"@context":"https://schema.org","@type":"WebPage","name":market.title,"description":market.description,"url":absolute(market.route),"inLanguage":market.language,"isPartOf":{"@type":"WebSite","name":"Peste Online","url":SITE_URL}};
 generated.push(await writeRoute(baseHtml,market.route,{title:market.title,description:market.description,language:market.language,canonical:absolute(market.route),body,image:firstCatalogImage,structuredData:schema,alternates:"",data:{type:"market",market:market.key},preserveSnapshot:false}));
}

const articles = await getArticles();
const persianArticles = articles.filter((article) => article.is_indexable !== false && !String(article.slug || "").startsWith("en-")).slice(0, 18);
const newsTitle = "مقالات پسته ایران؛ بازار، فرآوری و صادرات | Peste Online";
const newsDescription = "مقالات تخصصی درباره ارقام پسته ایرانی، خرید عمده، مشخصات محموله، فرآوری، کنترل کیفیت، آفلاتوکسین و تجارت صادراتی.";
const newsBody = `<main lang="fa" dir="rtl"><nav><a href="/">صفحه اصلی</a> · <a href="/news/">مقالات پسته ایران</a> · <a href="/shop/">کاتالوگ محصولات</a></nav><header><p>PESTE ONLINE · KNOWLEDGE & TRADE</p><h1>${escapeHtml(newsTitle)}</h1><p>${escapeHtml(newsDescription)} این بخش برای خریداران عمده، واردکنندگان، تولیدکنندگان مواد غذایی و فعالان زنجیره تأمین تهیه شده است.</p></header><section><h2>راهنمای خرید و تجارت پسته</h2><p>در انتخاب پسته ایرانی، نام رقم به‌تنهایی کافی نیست. سایز، درصد خندانی و دهان‌بستگی، یکنواختی، خام یا شور بودن، نوع مغز، گرید رنگی، بسته‌بندی و کشور مقصد باید در مشخصات سفارش ثبت شوند. برای بررسی کیفیت، نمونه فیزیکی و معیار پذیرش مکتوب مبنای دقیق‌تری از عکس یا عبارت‌های کلی مانند درجه یک هستند.</p><p>مقالات این بخش موضوعاتی مانند انتخاب رقم فندقی، اکبری، احمدآقایی و کله‌قوچی، گریدهای مغز پسته، آماده‌سازی و سورتینگ، الزامات ایمنی غذایی و تنظیم درخواست خرید عمده را پوشش می‌دهند. الزامات واردات و مقررات آزمایشگاهی ممکن است با توجه به کشور مقصد و زمان تغییر کنند؛ بنابراین اطلاعات هر معامله باید پیش از سفارش از واردکننده و مراجع رسمی مقصد بررسی شود.</p><ul>${persianArticles.map((article) => `<li><a href="/articles/${encodeURIComponent(article.slug)}/">${escapeHtml(article.title)}</a><p>${escapeHtml(article.excerpt || article.meta_description || "")}</p></li>`).join("")}</ul></section><section><h2>موضوعات مرتبط با سفارش عمده</h2><ul><li><a href="/shop/">کاتالوگ عمده‌فروشی پسته و مغز پسته</a></li><li><a href="/quality/">کنترل کیفیت و آزمایش آفلاتوکسین</a></li><li><a href="/sourcing/">تأمین پسته از کشاورزان خراسان</a></li><li><a href="/export-services/">بسته‌بندی و هماهنگی صادرات</a></li></ul></section><footer><a href="https://wa.me/989300299373">استعلام عمده در واتساپ</a> · <a href="mailto:saeedpourali128@gmail.com">saeedpourali128@gmail.com</a></footer></main>`;
const newsSchema = {"@context":"https://schema.org","@type":"CollectionPage","name":newsTitle,"description":newsDescription,"url":absolute("/news/"),"inLanguage":"fa","mainEntity":{"@type":"ItemList","itemListElement":persianArticles.map((article,index)=>({"@type":"ListItem","position":index+1,"name":article.title,"url":absolute("/articles/"+encodeURIComponent(article.slug)+"/")}))}};
generated.push(await writeRoute(baseHtml,"/news/",{title:newsTitle,description:newsDescription,language:"fa",canonical:absolute("/news/"),body:newsBody,image:firstCatalogImage,structuredData:newsSchema,alternates:"",preserveSnapshot:false}));
for (const article of articles) {
 const slug = String(article.slug || "").trim();
 if (!slug) continue;
 const route = `/articles/${encodeURIComponent(slug)}/`;
 const language = slug.startsWith("en-") ? "en" : "fa";
 const isEnglish = language === "en";
 const articleTitleOverrides = {
  "hend-bozorgtarin-kharidar-peste-ahmad-aghaei": "پسته احمدآقایی در بازارهای آسیایی | Peste Online",
  "pishbini-tolid-300-hezar-ton-peste": "کیفیت پسته؛ از باغ تا برداشت | Peste Online",
  "saderat-peste-iran-be-chin-18-darsad-roshd": "صادرات پسته ایران به چین | Peste Online",
  "saderat-peste-iran-be-orupa-12-darsad-roshd": "صادرات پسته ایران به اروپا | Peste Online",
 };
 const title = articleTitleOverrides[slug] || article.meta_title || `${article.title} | Peste Online`;
 const description = String(article.meta_description || article.excerpt || article.title || "").slice(0, 300);
 const content = String(article.content || article.excerpt || "");
 const paragraphs = content.split(/\n\s*\n/u).filter(Boolean);
 const image = article.cover_image || firstCatalogImage;
 const canonical = (() => {
  if (!article.canonical_url) return absolute(route);
  try {
   const candidate = new URL(article.canonical_url);
   if (candidate.hostname === "pesteonline.com" || candidate.hostname === "www.pesteonline.com") return absolute(candidate.pathname);
   return article.canonical_url;
  } catch { return article.canonical_url; }
 })();
 const body = `<main lang="${language}" dir="${isEnglish ? "ltr" : "rtl"}"><nav><a href="${isEnglish ? "/en/" : "/"}">${isEnglish ? "Home" : "صفحه اصلی"}</a> · <a href="${isEnglish ? "/en/" : "/news/"}">${isEnglish ? "Pistachio articles" : "اخبار و مقالات"}</a> · <span>${escapeHtml(article.title)}</span></nav><header><p>PESTE ONLINE · KNOWLEDGE & MARKET UPDATES</p><h1>${escapeHtml(article.title)}</h1><p>${escapeHtml(article.excerpt || description)}</p></header>${image ? `<img src="${escapeHtml(optimizedImage(image))}" alt="${escapeHtml(article.title)}" width="1200" height="800" fetchpriority="high" decoding="async">` : ""}<article><h2>${escapeHtml(article.title)}</h2>${paragraphs.map((paragraph) => paragraph.startsWith("## ") ? `<h2>${escapeHtml(paragraph.slice(3))}</h2>` : `<p>${escapeHtml(paragraph)}</p>`).join("")}</article><footer><a href="https://wa.me/989300299373">${isEnglish ? "Contact us for a wholesale inquiry" : "برای استعلام عمده با ما تماس بگیرید"}</a></footer></main>`;
 const schema = {"@context":"https://schema.org","@graph":[{"@type":article.content_type === "news" ? "NewsArticle" : "Article","headline":article.title,"description":description,"image":image ? [image] : undefined,"datePublished":article.published_at || undefined,"author":{"@type":"Organization","name":article.author || "Peste Online Editorial"},"publisher":{"@type":"Organization","name":"Peste Online","url":SITE_URL},"mainEntityOfPage":canonical,"url":canonical,"inLanguage":language},{"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"صفحه اصلی","item":absolute("/")},{"@type":"ListItem","position":2,"name":"اخبار و مقالات","item":absolute("/news/")},{"@type":"ListItem","position":3,"name":article.title,"item":canonical}]}]};
 generated.push(await writeRoute(baseHtml,route,{title,description,language,canonical,body,image,structuredData:schema,alternates:"",data:{type:"article",slug},preserveSnapshot:false,robots:article.is_indexable===false?"noindex,follow":"index,follow,max-image-preview:large"}));
}
await fs.rm(path.join(OUTPUT,".vite"),{recursive:true,force:true});
console.log(`SEO prerender: ${generated.length} route snapshots generated for ${products.length} active products across ${languages.length} languages.`);
