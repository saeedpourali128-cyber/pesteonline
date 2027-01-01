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
    homeIntro:"Wholesale Iranian pistachios and kernels from Kashmar, Iran. Explore varieties, request lot specifications and samples, and discuss packaging and export supply.",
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
    dir:"ltr", home:"首页", catalog:"伊朗开心果批发目录", intro:"Peste Online 位于伊朗呼罗珊卡什马尔，直接从当地农户采购开心果及果仁。浏览阿克巴里、艾哈迈德阿盖伊、圆粒和卡莱古奇等品种，咨询粒度、开口率、样品、包装和批发供货。",
    contact:"通过 WhatsApp 发送批发询价", categories:{akbari:"阿克巴里开心果","ahmad-aghaei":"艾哈迈德阿盖伊开心果",fandoghi:"圆粒开心果","kaleh-ghouchi":"卡莱古奇开心果",badami:"巴达米开心果","pistachio-kernels":"开心果仁",other:"其他产品"},
    descriptions:{
      akbari:"阿克巴里是伊朗长形开心果品种，颗粒较大。采购时可按样品确认粒度、开口率、闭口率和外观质量，并协商生果或盐焗方式、包装及具体批次供货安排，并可协调样品核验。",
      "ahmad-aghaei":"艾哈迈德阿盖伊是伊朗常见的细长型开心果，外观具有辨识度。买方可根据用途确认粒度、开口率、质量指标和包装，并在下单前评估参考样品与批次规格，并可协调样品核验。",
      fandoghi:"圆粒开心果是伊朗常见品种，可按买方要求供应生果或盐焗产品。采购时可确认粒度、开口率、闭口率、外观质量、样品和包装方式，具体规格以批次为准，并可协调样品核验。",
      "kaleh-ghouchi":"卡莱古奇是颗粒较大且较圆的伊朗开心果。买方可根据用途确认粒度分布、开口率、外观均匀性和包装要求，并通过参考样品核对具体批次，并可协调样品核验。",
      badami:"巴达米是外形较细长的伊朗开心果品种。每批产品可根据买方要求确认产季、粒度、外观质量、开口率及包装，并在确认订单前协调样品评估和批次核验，确保规格沟通清晰。",
      "pistachio-kernels":"伊朗开心果仁可提供手工开壳、机器开壳、Gandomi、半仁和 Kalak（绿色果仁）等类型。颜色等级可从绿色到黄色选择，并按买方用途确认尺寸、碎仁比例、纯度和包装。"
    },
    homeTitle:"伊朗开心果批发供应商与出口 | Peste Online",
    homeIntro:"Peste Online 位于伊朗呼罗珊卡什马尔，直接从当地农户采购开心果及果仁，面向进口商提供品种、粒度、开口率、样品、分选、包装和出口订单咨询。",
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
function buildHtml(baseHtml,{title,description,language,canonical,body,image,imageSizes="100vw",structuredData,alternates,data,modulePreloads=[],preserveSnapshot=false}) {
 const dir=localized[language]?.dir || "ltr";
 let html=baseHtml.replace(/<html\s+lang="[^"]*"\s+dir="[^"]*">/iu,`<html lang="${language}" dir="${dir}">`);
 html=html.replace(/<title>[\s\S]*?<\/title>/iu,`<title>${escapeHtml(title)}</title>`);
 html=replaceMeta(html,"name","description",metaTag("name","description",description));
 html=replaceMeta(html,"name","robots",metaTag("name","robots","index,follow,max-image-preview:large"));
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
   content_type: "news", published_at: null, author: article.source, meta_title: article.title,
   meta_description: article.summary, canonical_url: null, is_indexable: true, cover_image: null,
  })),
  ...(analysisModule.allAnalysisArticles || []).map((article) => ({
   slug: article.slug, title: `${article.analyst}: ${article.title}`, excerpt: article.content, content: article.content,
   content_type: "analysis", published_at: null, author: article.analyst, meta_title: null,
   meta_description: article.content.slice(0, 165), canonical_url: null, is_indexable: true, cover_image: null,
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
const homeBody=`<main lang="fa" dir="rtl"><nav><a href="/">Peste Online</a> · <a href="/shop">کاتالوگ عمده‌فروشی پسته ایرانی</a> · <a href="/about">درباره مجموعه</a> · <a href="/quality">کنترل کیفیت</a> · <a href="/contact">تماس</a></nav><header><p>PESTE ONLINE · IRANIAN PISTACHIO WHOLESALE</p><h1>تأمین عمده پسته ایرانی و صادرات</h1><p>${escapeHtml(localized.fa.homeIntro)}</p><img src="${escapeHtml(optimizedImage(firstCatalogImage))}" alt="پسته ایرانی عرضه‌شده توسط Peste Online" width="1200" height="800" fetchpriority="high"></header><section><h2>تأمین مستقیم از کشاورزان خراسان</h2><p>Peste Online یک کسب‌وکار مستقل تأمین و تجارت عمده پسته ایرانی در کاشمر است. پسته مستقیماً از کشاورزان منطقه خراسان تهیه می‌شود و برای هر یک از چهار رقم فندقی، اکبری، احمدآقایی و کله‌قوچی امکان برنامه‌ریزی تأمین تا ۱۰۰ تن در ماه وجود دارد. حجم و زمان تحویل هر سفارش پس از بررسی موجودی و مشخصات محموله تأیید می‌شود.</p></section><section><h2>محصولات قابل تأمین</h2><p>پسته با پوست به‌صورت خام یا شور و در سایزهای موردنیاز خریدار عرضه می‌شود. درصد خندانی، دهان‌بستگی و ویژگی‌های ظاهری می‌توانند در مشخصات سفارش تعیین شوند. مغز پسته در انواع دست‌شکن، دستگاه‌شکن، گندمی، لپه و کالک یا مغز سبز و در گریدهای رنگی مختلف قابل بررسی است.</p><ul>${products.map((p)=>`<li><a href="${escapeHtml(catalogPath("fa",p.slug))}">${escapeHtml(p.name)}</a></li>`).join("")}</ul></section><section><h2>کنترل کیفیت و بررسی نمونه</h2><p>پیش از تأیید سفارش، نمونه و مشخصات فنی مورد توافق با خریدار بررسی می‌شوند. در صورت توافق، آزمایش آفلاتوکسین از طریق آزمایشگاه مرجعان خاتم تهران انجام می‌شود و گواهی مربوط به نمونه یا محموله آزمایش‌شده ارائه خواهد شد. نتیجه آزمایش باید پیش از بارگیری بررسی و تأیید شود.</p></section><section><h2>سورتینگ و بسته‌بندی متناسب با سفارش</h2><p>آماده‌سازی محصول، جداسازی و درجه‌بندی بر اساس مشخصات سفارش هماهنگ می‌شود. بسته‌بندی می‌تواند به‌صورت کیسه فله، کیسه، کارتن یا بسته‌بندی اختصاصی با برند خریدار باشد. وزن خالص، برچسب‌گذاری و شیوه چیدمان پیش از آماده‌سازی نهایی توافق می‌شوند.</p></section><section><h2>هماهنگی صادرات و مقصد</h2><p>برای سفارش‌های صادراتی، کشور مقصد، حجم، شرایط تحویل، مدارک موردنیاز و مسیر حمل باید پیش از قرارداد بررسی شوند. هماهنگی حمل و امور گمرکی از طریق شرکت حمل‌ونقل همکار انجام می‌شود و امکان ارسال هر سفارش به‌صورت جداگانه تأیید خواهد شد.</p></section><section><h2>صفحات اختصاصی بازارهای هدف صادرات</h2><ul><li><a href="/ru/markets/russia/">روسیه</a></li><li><a href="/markets/turkey/">ترکیه</a></li><li><a href="/zh/markets/china/">چین</a></li><li><a href="/en/markets/india/">هند</a></li><li><a href="/en/markets/europe/">اروپا</a></li></ul></section><section><h2>ثبت درخواست خرید عمده</h2><p>برای دریافت اطلاعات موجودی و پیشنهاد تجاری، رقم پسته یا نوع مغز، سایز یا گرید، مقدار، نوع بسته‌بندی و کشور مقصد را ارسال کنید. برای هماهنگی نمونه و مشخصات محموله با ما در ارتباط باشید.</p><p><a href="https://wa.me/989300299373">واتساپ: +98 930 029 9373</a> · <a href="mailto:saeedpourali128@gmail.com">saeedpourali128@gmail.com</a></p><p>کاشمر، کیلومتر ۳ جاده کاشمر به خلیل‌آباد، ایران</p></section></main>`;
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
 fa:{
  about:["درباره Peste Online | تأمین عمده پسته ایرانی","تأمین‌کننده مستقل پسته ایرانی در کاشمر؛ خرید مستقیم از کشاورزان خراسان و برنامه تأمین عمده چهار رقم اصلی برای خریداران داخلی و بین‌المللی.","Peste Online یک کسب‌وکار مستقل در زمینه تأمین و تجارت عمده پسته ایرانی است و فعالیت و انبار آن در کاشمر، خراسان رضوی قرار دارد. خرید محصول مستقیماً از کشاورزان منطقه انجام می‌شود تا مشخصات و نیاز هر سفارش از مبدأ بررسی شود. چهار رقم فندقی، اکبری، احمدآقایی و کله‌قوچی با ظرفیت تأمین تا ۱۰۰ تن در ماه برای هر رقم قابل مذاکره هستند. همکاری می‌تواند برای سفارش موردی یا برنامه‌های تکرارشونده ماهانه تنظیم شود. پیش از تأیید سفارش، نوع محصول، سایز، کیفیت، حجم، نمونه و بسته‌بندی با خریدار هماهنگ می‌شود."],
  quality:["کنترل کیفیت و آزمایش آفلاتوکسین پسته | Peste Online","بررسی نمونه، تعیین مشخصات محموله و هماهنگی آزمایش آفلاتوکسین در آزمایشگاه مرجعان خاتم تهران پیش از ارسال.","پسته با پوست به‌صورت خام یا شور عرضه می‌شود و سایز، درصد خندانی، دهان‌بستگی و عیوب ظاهری بر اساس مشخصات مورد توافق بررسی می‌شوند. برای مغز پسته نیز نوع مغز، رنگ، اندازه، شکستگی و خلوص باید با کاربرد خریدار تطبیق داده شود. آزمایش آفلاتوکسین در آزمایشگاه مرجعان خاتم تهران و در صورت توافق انجام می‌شود و گواهی مربوط به نمونه یا محموله آزمایش‌شده به خریدار ارائه خواهد شد. معیار پذیرش، نمونه مرجع و نتایج آزمایش باید پیش از بارگیری روشن و تأیید شوند."],
  sourcing:["تأمین مستقیم پسته از خراسان | Peste Online","خرید عمده پسته فندقی، اکبری، احمدآقایی و کله‌قوچی از کشاورزان خراسان، همراه با انتخاب سایز، گرید و آماده‌سازی سفارش.","تأمین پسته از کشاورزان منطقه خراسان انجام می‌شود و ظرفیت برنامه‌ریزی‌شده برای هر یک از چهار رقم فندقی، اکبری، احمدآقایی و کله‌قوچی تا ۱۰۰ تن در ماه است. خریدار می‌تواند پسته با پوست خام یا شور را با سایز و نسبت خندانی موردنیاز درخواست کند. انواع مغز شامل دست‌شکن، دستگاه‌شکن، گندمی، لپه و کالک یا مغز سبز در گریدهای رنگی مختلف قابل بررسی هستند. پس از دریافت مشخصات سفارش، گزینه‌های موجود با نیاز خریدار تطبیق داده می‌شوند و در صورت توافق، نمونه برای ارزیابی هماهنگ می‌شود."],
  "export-services":["بسته‌بندی و هماهنگی صادرات پسته | Peste Online","بسته‌بندی فله، کیسه‌ای، کارتنی و اختصاصی با برند خریدار؛ آماده‌سازی سفارش و هماهنگی حمل و امور گمرکی صادرات.","بسته‌بندی سفارش می‌تواند بر اساس نوع محصول، وزن خالص، روش حمل و نیاز بازار مقصد در کیسه فله، کیسه‌های کوچک‌تر، کارتن یا بسته‌بندی اختصاصی با برند خریدار انجام شود. وزن و نوع بسته‌بندی پیش از نهایی‌شدن قرارداد مشخص می‌شوند. مدارک مبدأ، گواهی‌های موردنیاز، برچسب‌گذاری و شرایط تحویل باید با واردکننده و مقررات کشور مقصد تطبیق داده شوند. هماهنگی حمل صادراتی و امور گمرکی از طریق شرکت حمل‌ونقل همکار انجام می‌شود؛ مسیر، زمان و امکان ارسال برای هر سفارش جداگانه بررسی خواهد شد."],
  contact:["تماس و استعلام خرید عمده پسته ایرانی | Peste Online","برای استعلام پسته و مغز پسته ایرانی از کاشمر، مشخصات محصول، مقدار، نوع بسته‌بندی و کشور مقصد را از طریق واتساپ یا ایمیل ارسال کنید.","برای دریافت اطلاعات موجودی و ثبت درخواست خرید عمده، نام شرکت، کشور مقصد، نوع پسته یا مغز، سایز یا گرید، مقدار موردنیاز، نوع بسته‌بندی و زمان تحویل را ارسال کنید. پاسخ و پیشنهاد تجاری پس از بررسی مشخصات و امکان تأمین محموله ارائه می‌شود. ارتباط مستقیم از طریق واتساپ با شماره +98 930 029 9373 و ایمیل saeedpourali128@gmail.com امکان‌پذیر است. محل فعالیت و انبار مجموعه در کاشمر، کیلومتر ۳ جاده کاشمر به خلیل‌آباد، ایران قرار دارد."]
 },
 en:{
  about:["About Peste Online | Iranian Pistachio Supplier","Independent wholesale Iranian pistachio sourcing from Khorasan farmers, based in Kashmar, with recurring supply programs for international buyers.","Peste Online is an independent Iranian pistachio sourcing and trading business based in Kashmar, Khorasan, Iran. Products are purchased directly from farmers in the region. The main varieties are Fandoghi, Akbari, Ahmad Aghaei and Kaleh Ghouchi, with supply capacity of up to 100 metric tons per month for each variety. Buyers can discuss one-off orders or recurring monthly supply. Before an order is confirmed, the product type, size grade, open-shell ratio, quality requirements, quantity, sample and packaging are reviewed against the buyer's specification."],
  quality:["Pistachio Quality Control & Aflatoxin Test","Review samples, confirm lot specifications and coordinate aflatoxin laboratory testing through Marja'an Khatam Laboratory in Tehran before dispatch.","In-shell pistachios are available raw or salted. Size, open-shell and closed-shell ratios and visible defects can be defined in the purchase specification. Kernel enquiries should identify kernel type, colour grade, size, breakage and purity according to the intended food application. When agreed, aflatoxin testing is arranged through Marja'an Khatam Laboratory in Tehran and the test certificate is provided for the sample or lot actually tested. The reference sample, acceptance criteria and laboratory requirements should be agreed before loading."],
  sourcing:["Iranian Pistachio Sourcing from Khorasan","Direct farmer sourcing of Fandoghi, Akbari, Ahmad Aghaei and Kaleh Ghouchi, with buyer-defined grades, sizes and order preparation.","Peste Online sources pistachios directly from farmers in Khorasan. Supply capacity is up to 100 metric tons per month for each of the four main varieties: Fandoghi, Akbari, Ahmad Aghaei and Kaleh Ghouchi. Buyers can request raw or salted in-shell pistachios with a specified size and open-shell ratio. Kernel options include hand-cracked, machine-cracked, Gandomi, split kernels and green Kaalak kernels in different colour grades. After receiving an enquiry, available lots are compared with the requested specification and a sample can be coordinated for review."],
  "export-services":["Pistachio Export Packaging & Logistics","Bulk, bag, carton and buyer-branded private-label packaging, order preparation, transport and customs coordination for wholesale enquiries.","Packaging can be arranged in bulk sacks, smaller bags, cartons or buyer-branded private-label formats. Net weight, bag material, carton dimensions, pallet arrangement and label details should be agreed before production. The buyer and seller should also check origin documents, laboratory certificates, labelling and import requirements for the destination country. Export transport and customs formalities are coordinated through a partner logistics company. The route, timing, delivery terms and feasibility are confirmed separately for each transaction rather than assumed in advance."],
  contact:["Contact Peste Online | Wholesale Pistachios","Contact our Kashmar team for Iranian pistachios and kernels. Send your variety, grade, target quantity, packaging and destination for a wholesale enquiry.","For a wholesale enquiry, please share your company name, destination country, product variety or kernel type, size or grade, target quantity, packaging format and required delivery window. We review the request and confirm the specifications and supply options for the relevant lot. Contact Peste Online on WhatsApp at +98 930 029 9373 or by email at saeedpourali128@gmail.com. Our operating and warehouse location is Kashmar, 3 km on the Kashmar–Khalilabad Road, Iran."]
 },
 ar:{
  about:["من نحن | Peste Online لتوريد الفستق بالجملة","مورد مستقل للفستق الإيراني من خراسان، مقره كاشمر، مع شراء مباشر من المزارعين وتنسيق التوريد للمشترين.","Peste Online نشاط مستقل لتوريد وتجارة الفستق الإيراني بالجملة، ويقع مقر العمل والمستودع في كاشمر بمنطقة خراسان. يتم شراء المنتجات مباشرة من المزارعين المحليين. تشمل الأصناف الرئيسية فندقي وأكبري وأحمد آقايي وكله قوچي، مع قدرة توريد تصل إلى 100 طن شهرياً لكل صنف. يمكن مناقشة الطلبات الفردية أو برامج التوريد الشهرية المتكررة. قبل تأكيد الطلب، تتم مراجعة نوع المنتج والحجم ونسبة الحبات المفتوحة والمغلقة ومتطلبات الجودة والكمية والعينة والتعبئة مع المشتري."],
  quality:["مراقبة جودة الفستق وفحص الأفلاتوكسين","مراجعة العينات وتأكيد مواصفات الشحنة وتنسيق فحص الأفلاتوكسين مخبرياً لدى مختبر مرجعان خاتم في طهران قبل الإرسال.","يتوفر الفستق بقشره نيئاً أو مملحاً، ويمكن تحديد الحجم ونسبة الحبات المفتوحة والمغلقة والعيوب الظاهرة ضمن مواصفات الشراء. وبالنسبة إلى لب الفستق، تتم مراجعة النوع واللون والحجم ونسبة الكسر والنقاء وفق الاستخدام المطلوب. عند الاتفاق، يتم تنسيق فحص الأفلاتوكسين لدى مختبر مرجعان خاتم في طهران وتقديم شهادة الفحص للعينة أو الشحنة التي تم اختبارها فعلياً. يجب الاتفاق مسبقاً على العينة المرجعية ومعايير القبول ومتطلبات الفحص قبل التحميل."],
  sourcing:["توريد الفستق الإيراني مباشرة من خراسان","شراء مباشر بالجملة لأصناف فندقي وأكبري وأحمد آقايي وكله قوچي مع تحديد الأحجام والدرجات حسب طلب المشتري.","يتم توريد الفستق مباشرة من مزارعي منطقة خراسان. تصل القدرة التوريدية إلى 100 طن شهرياً لكل صنف من الأصناف الأربعة الرئيسية: فندقي وأكبري وأحمد آقايي وكله قوچي. يمكن طلب الفستق بقشره نيئاً أو مملحاً مع تحديد الحجم ونسبة التفتح. تشمل خيارات اللب المقشور يدوياً أو آلياً، وغندمي، ومقسم، ولب كالاك الأخضر بدرجات لونية مختلفة. بعد استلام الطلب، تتم مقارنة الشحنات المتاحة بالمواصفات المطلوبة ويمكن تنسيق عينة للمراجعة قبل الاتفاق."],
  "export-services":["تعبئة الفستق الإيراني وتنسيق التصدير","تعبئة بالجملة أو الأكياس أو الكراتين أو بعلامة المشتري، مع تجهيز الطلب وتنسيق النقل والإجراءات الجمركية.","يمكن تجهيز التعبئة في أكياس سائبة أو أكياس بأوزان مختلفة أو كراتين أو عبوات خاصة تحمل علامة المشتري. يتم الاتفاق مسبقاً على الوزن الصافي ومادة الكيس وأبعاد الكرتون وطريقة الرص والملصقات. كما يجب مراجعة مستندات المنشأ وشهادات المختبر ومتطلبات الوسم والاستيراد في بلد الوجهة. يتم تنسيق النقل التصديري والإجراءات الجمركية عبر شركة نقل شريكة. ويجري تأكيد المسار والمدة وشروط التسليم وإمكانية الشحن لكل معاملة على حدة."],
  contact:["اتصل بـ Peste Online | توريد الفستق بالجملة","للاستفسار عن الفستق الإيراني ولبه، أرسل الصنف والدرجة والكمية والتعبئة وبلد الوجهة إلى فريقنا في كاشمر.","لإرسال طلب شراء بالجملة، يرجى توضيح اسم الشركة وبلد الوجهة وصنف الفستق أو نوع اللب والحجم أو الدرجة والكمية المطلوبة ونوع التعبئة وموعد التسليم المتوقع. تتم مراجعة الطلب ثم تأكيد المواصفات وخيارات التوريد للشحنة المعنية. يمكن التواصل عبر واتساب على الرقم +98 930 029 9373 أو البريد الإلكتروني saeedpourali128@gmail.com. يقع مقر العمل والمستودع في كاشمر، على بعد 3 كيلومترات من طريق كاشمر إلى خليل آباد، إيران."]
 },
 ru:{
  about:["О Peste Online | Иранские фисташки оптом","Независимый поставщик иранских фисташек из Хорасана, Кашмар; прямые закупки у фермеров и оптовые поставки.","Peste Online — независимый поставщик иранских фисташек, работающий в Кашмаре, регионе Хорасан. Продукция закупается напрямую у местных фермеров. Основные сорта: Фандоги, Акбари, Ахмад-Акаи и Калле-Гучи; мощность поставок составляет до 100 тонн в месяц для каждого сорта. Можно обсудить разовую закупку или регулярную ежемесячную программу. До подтверждения заказа согласуются сорт, калибр, доля раскрытых орехов, требования к качеству, объем, образец и формат упаковки."],
  quality:["Контроль качества и анализ афлатоксина фисташек","Проверка образцов, согласование спецификации партии и организация лабораторного анализа афлатоксина до отгрузки.","Фисташки в скорлупе доступны сырыми или солеными. Калибр, доля раскрытых и закрытых орехов и видимые дефекты можно включить в спецификацию закупки. Для ядер согласуются тип, цветовая категория, размер, лом и чистота с учетом назначения продукта. По договоренности анализ афлатоксина проводится в референсной лаборатории Marja'an Khatam в Тегеране; сертификат предоставляется для фактически проверенного образца или партии. Эталонный образец, критерии приемки и требования к анализу следует утвердить до загрузки."],
  sourcing:["Поставки иранских фисташек из Хорасана","Прямые закупки Фандоги, Акбари, Ахмад-Акаи и Калле-Гучи у фермеров с подбором калибра и спецификации.","Peste Online закупает фисташки напрямую у фермеров Хорасана. Мощность поставок достигает 100 тонн в месяц для каждого из четырех основных сортов: Фандоги, Акбари, Ахмад-Акаи и Калле-Гучи. Можно запросить сырые или соленые фисташки в скорлупе с нужным калибром и долей раскрытых орехов. Варианты ядра включают ручной и машинный раскол, Гандоми, половинки и зеленое ядро Калак разных цветовых категорий. После получения запроса доступные партии сопоставляются со спецификацией покупателя; при необходимости согласуется образец."],
  "export-services":["Упаковка и экспортная логистика фисташек","Оптовая упаковка в мешки, пакеты, коробки и под брендом покупателя; подготовка заказа и координация перевозки.","Упаковка может выполняться в большие мешки, пакеты разного веса, картонные коробки или индивидуальную тару под брендом покупателя. До подготовки заказа согласуются вес нетто, материал упаковки, размеры коробок, укладка и маркировка. Документы о происхождении, лабораторные сертификаты и требования страны назначения проверяются вместе с покупателем. Экспортная перевозка и таможенные процедуры координируются через партнерскую транспортную компанию. Маршрут, сроки, условия поставки и возможность отправки подтверждаются отдельно для каждой сделки."],
  contact:["Контакты Peste Online | Фисташки оптом","Свяжитесь с командой в Кашмаре по вопросам оптовых поставок иранских фисташек и ядер; укажите сорт, объем и страну назначения.","Для оптового запроса укажите название компании, страну назначения, сорт фисташек или тип ядра, калибр или категорию, необходимый объем, вид упаковки и желаемый срок поставки. После рассмотрения запроса мы подтвердим спецификацию и варианты поставки для соответствующей партии. WhatsApp: +98 930 029 9373; email: saeedpourali128@gmail.com. Операционная площадка и склад находятся в Кашмаре, на третьем километре дороги Кашмар–Халил-Абад, Иран."]
 },
 zh:{
  about:["关于 Peste Online | 伊朗开心果批发供应","Peste Online 位于伊朗呼罗珊卡什马尔，直接向当地农户采购圆粒、阿克巴里、艾哈迈德阿盖伊和卡莱古奇开心果，并为国际批发买家协调样品、规格和持续供货计划。","Peste Online 是一家位于伊朗呼罗珊地区卡什马尔的独立开心果采购与贸易企业，直接从当地农户采购产品。主要供应品种包括圆粒、阿克巴里、艾哈迈德阿盖伊和卡莱古奇，每个主要品种的月供应能力最高可达100公吨。买家可以咨询单次采购或持续的月度供应计划。订单确认前，双方会根据采购要求核对产品类型、粒度、开口率、质量指标、采购数量、样品和包装方式。"],
  quality:["伊朗开心果质量控制与黄曲霉毒素检测","可按买方规格检查带壳开心果和果仁样品，确认粒度、开口率、颜色、破碎率及包装，并可协调发货前黄曲霉毒素实验室检测和提供对应批次证明，并按订单确认验收标准。","带壳开心果可供应生果或盐焗产品，粒度、开口率、闭口率及外观缺陷可写入采购规格。果仁订单则需明确果仁类型、颜色等级、尺寸、碎仁比例和纯度，并结合最终食品用途确认。经双方约定，可由德黑兰 Marja'an Khatam 实验室安排黄曲霉毒素检测，并向买方提供实际受检样品或批次的检测证明。装货前应确认参考样品、验收标准和检测要求，避免将单次检测结果误认为所有批次的通用保证。"],
  sourcing:["呼罗珊伊朗开心果直接采购","直接从伊朗呼罗珊农户采购圆粒、阿克巴里、艾哈迈德阿盖伊和卡莱古奇开心果，按买方要求确认粒度、开口率、果仁类型、颜色等级和批次样品，并协调订单准备。","Peste Online 直接从伊朗呼罗珊地区农户采购开心果。圆粒、阿克巴里、艾哈迈德阿盖伊和卡莱古奇四个主要品种，每个品种的月供应能力最高可达100公吨。带壳产品可按要求供应生果或盐焗产品，并协商粒度及开口率。果仁类型包括手工开壳、机器开壳、Gandomi、半仁及绿色 Kaalak 果仁，并可按颜色等级筛选。收到询价后，我们会将可供批次与买方规格进行比较，必要时协调样品供采购方评估。"],
  "export-services":["伊朗开心果出口包装与物流协调","提供散装袋、不同净重袋装、纸箱和买方品牌包装，协助确认标签、原产地文件、目的国进口要求及出口运输和海关协调事项，并按订单逐项确认交货条件和样品验收。","包装方式可根据产品和目的市场选择散装袋、不同净重的袋装、纸箱或买方自有品牌包装。订单准备前需确认净重、包装材料、纸箱尺寸、码放方式和标签内容。买卖双方还应核对原产地文件、实验室证明以及目的国的进口和标签要求。出口运输和海关手续通过合作物流公司协调；运输路线、时效、交货条件和具体可行性均需按每笔交易单独确认。"],
  contact:["联系 Peste Online | 伊朗开心果批发","联系 Peste Online 咨询伊朗开心果和果仁批发供应。请提供品种、粒度或等级、采购数量、包装要求及目的港，以便核对具体批次和交付条件。","如需批发报价，请提供公司名称、目的国家或港口、开心果品种或果仁类型、粒度或等级、目标采购数量、包装方式及预计交货时间。我们会审核询价，并确认对应批次的规格和供应选项。可通过 WhatsApp +98 930 029 9373 或电子邮件 saeedpourali128@gmail.com 联系。业务及仓储地点位于伊朗卡什马尔至哈利勒阿巴德公路第3公里处。"]
 }
};

const corporateNotes = {
 fa:{
  about:"برای شروع همکاری، خریدار می‌تواند ابتدا رقم و کاربرد محصول را مشخص کند و سپس سایز، حجم و معیارهای کیفی را ارسال کند. پس از بررسی درخواست، گزینه‌های قابل عرضه و امکان هماهنگی نمونه اعلام می‌شوند. نمونه تأییدشده مبنای مقایسه محموله خواهد بود و جزئیات بسته‌بندی، زمان‌بندی و شرایط تحویل پیش از ثبت سفارش در توافق تجاری درج می‌شوند.",
  quality:"در ارزیابی محموله بهتر است معیارهای قابل اندازه‌گیری مانند سایز، درصد خندانی، دهان‌بستگی، رطوبت، عیوب ظاهری و ویژگی‌های مغز جداگانه ثبت شوند. روش نمونه‌برداری و آزمایش موردنیاز نیز باید از ابتدا مشخص باشد. نتیجه آزمایش فقط درباره نمونه یا محموله‌ای معتبر است که واقعاً آزمایش شده و جایگزین توافق درباره مشخصات سفارش نمی‌شود.",
  sourcing:"برای استعلام دقیق، نوع پسته با پوست یا مغز پسته، رقم، سایز یا انس، نسبت خندانی، گرید رنگی، درصد شکستگی و مقدار موردنیاز را اعلام کنید. در صورت درخواست مغز، نوع دست‌شکن، دستگاه‌شکن، گندمی، لپه یا کالک را مشخص کنید. انتخاب محصول پس از مقایسه مشخصات درخواست با نمونه و محموله قابل عرضه انجام می‌شود.",
  "export-services":"پیش از آماده‌سازی سفارش، وزن خالص هر بسته، جنس کیسه، ابعاد کارتن، نوع چیدمان، اطلاعات برچسب و نیاز به برند اختصاصی خریدار باید تأیید شوند. اسناد مبدأ، گواهی آزمایش و الزامات واردات کشور مقصد نیز باید با واردکننده بررسی شوند. شرایط تحویل و مسئولیت هر طرف در قرارداد ثبت می‌شود.",
  contact:"برای جلوگیری از رفت‌وبرگشت غیرضروری، در پیام نخست نام شرکت، کشور مقصد، محصول، سایز یا گرید، حجم تقریبی، نوع بسته‌بندی و زمان موردنیاز را بنویسید. اگر مشخصات فنی یا عکس نمونه مرجع دارید، ارسال آن به ارزیابی دقیق‌تر کمک می‌کند. موجودی و پیشنهاد تجاری پس از بررسی هر درخواست اعلام می‌شوند."
 },
 en:{
  about:"A practical enquiry starts with the buyer's application and destination market. The buyer can then share the variety, size grade, target quantity and quality criteria. Available options and sample arrangements are reviewed against that request. Once a reference sample is accepted, packaging, schedule, delivery terms and responsibilities can be documented before the purchase is confirmed.",
  quality:"A useful lot specification separates measurable criteria: size, open-shell and closed-shell ratios, moisture, visible defects and kernel characteristics. The sampling method and required laboratory tests should also be agreed in advance. A laboratory certificate applies to the sample or lot actually tested; it should not be treated as a blanket guarantee for other lots or future shipments.",
  sourcing:"For a precise quotation, identify in-shell pistachios or kernels, the variety, size or ounce grade, open-shell ratio, colour grade, breakage percentage and target volume. For kernels, specify hand-cracked, machine-cracked, Gandomi, split or green Kaalak types. Product selection is made by comparing the requested specification with a sample and the lot available for the order.",
  "export-services":"Before an order is prepared, confirm net weight per pack, bag material, carton dimensions, pallet arrangement, label information and any buyer-brand requirements. Origin documents, laboratory certificates and destination import rules should be checked with the importer. Delivery terms, timing and each party's responsibilities belong in the written commercial agreement.",
  contact:"To reduce unnecessary follow-up, include your company name, destination country or port, product, size or grade, approximate volume, packaging preference and required timeline in the first message. A reference specification or sample photo can help clarify the request. Availability and a commercial offer are confirmed only after the details of the specific lot have been reviewed."
 },
 ar:{
  about:"لبدء التعاون، يمكن للمشتري تحديد استخدام المنتج وسوق الوجهة ثم إرسال الصنف والحجم والكمية ومعايير الجودة المطلوبة. تتم مراجعة الطلب وتحديد الخيارات المتاحة وإمكانية تنسيق عينة. وبعد اعتماد العينة، يتم الاتفاق كتابةً على التعبئة والجدول الزمني وشروط التسليم ومسؤوليات الطرفين قبل تأكيد الشراء.",
  quality:"من الأفضل فصل معايير تقييم الشحنة القابلة للقياس، مثل الحجم ونسبة الحبات المفتوحة والمغلقة والرطوبة والعيوب الظاهرة وخصائص اللب. كما يجب الاتفاق مسبقاً على طريقة أخذ العينات والفحوصات المخبرية المطلوبة. تنطبق شهادة المختبر على العينة أو الشحنة التي تم فحصها فعلياً، ولا تمثل ضماناً عاماً لشحنات أخرى.",
  sourcing:"للحصول على عرض دقيق، يرجى تحديد الفستق بقشره أو اللب، والصنف والحجم ونسبة التفتح ودرجة اللون ونسبة الكسر والكمية المطلوبة. وبالنسبة إلى اللب، يرجى توضيح ما إذا كان يدوياً أو آلياً أو غندمي أو مقسماً أو كالاك أخضر. تتم مطابقة الطلب مع العينة والشحنة المتاحة قبل اعتماد المنتج.",
  "export-services":"قبل تجهيز الطلب، يجب تأكيد الوزن الصافي لكل عبوة ومادة الكيس وأبعاد الكرتون وطريقة الرص ومعلومات الملصق ومتطلبات العلامة التجارية للمشتري. كما ينبغي مراجعة مستندات المنشأ وشهادات المختبر وقواعد الاستيراد في بلد الوجهة مع المستورد. وتُثبت شروط التسليم والجدول الزمني ومسؤوليات الطرفين في الاتفاق التجاري.",
  contact:"لتسهيل الرد، يرجى ذكر اسم الشركة وبلد الوجهة أو الميناء والمنتج والحجم أو الدرجة والكمية التقريبية ونوع التعبئة والموعد المطلوب في الرسالة الأولى. ويمكن إرسال مواصفات مرجعية أو صورة للعينة لتوضيح الطلب. يتم تأكيد التوفر والعرض التجاري بعد مراجعة تفاصيل الشحنة المحددة."
 },
 ru:{
  about:"Для начала сотрудничества покупатель указывает назначение продукции и рынок поставки, затем сообщает сорт, калибр, объем и критерии качества. Запрос рассматривается, после чего можно обсудить доступные варианты и образец. После утверждения образца упаковка, график, условия поставки и обязанности сторон фиксируются до подтверждения заказа.",
  quality:"В спецификации партии следует отдельно указывать измеримые параметры: калибр, долю раскрытых и закрытых орехов, влажность, видимые дефекты и характеристики ядра. Метод отбора проб и необходимые лабораторные испытания согласуются заранее. Сертификат относится только к фактически проверенному образцу или партии и не является общей гарантией для других поставок.",
  sourcing:"Для точного запроса укажите фисташки в скорлупе или ядро, сорт, калибр или размер в унциях, долю раскрытых орехов, цветовую категорию, лом и необходимый объем. Для ядра уточните ручной или машинный раскол, Гандоми, половинки либо зеленое ядро Калак. Подбор выполняется путем сравнения запроса с образцом и доступной партией.",
  "export-services":"До подготовки заказа необходимо подтвердить вес нетто каждой упаковки, материал мешка, размеры коробки, укладку на паллету, маркировку и требования к бренду покупателя. Документы о происхождении, лабораторные сертификаты и правила импорта проверяются с импортером. Условия поставки, сроки и обязанности сторон фиксируются в коммерческом договоре.",
  contact:"Чтобы ускорить ответ, в первом сообщении укажите компанию, страну или порт назначения, продукт, калибр или категорию, примерный объем, упаковку и желаемый срок поставки. При наличии отправьте спецификацию или фото эталонного образца. Наличие и коммерческое предложение подтверждаются после проверки параметров конкретной партии."
 },
 zh:{
  about:"买家可先说明最终用途和目标市场，再提供品种、粒度、采购数量及质量标准。我们会根据询价核对可供产品，并讨论样品安排。样品确认后，双方再书面确定包装、供货时间、交货条件和各自责任，然后确认订单。具体供应情况以实际批次核验结果为准。",
  quality:"建议将批次验收指标分别写清，包括粒度、开口率、闭口率、含水量、外观缺陷和果仁特征。双方还应提前约定取样方法及所需实验室检测项目。检测证明仅适用于实际检测的样品或批次，不能自动作为其他批次或未来订单的质量保证。",
  sourcing:"为便于准确报价，请说明带壳开心果或果仁、品种、粒度或盎司规格、开口率、颜色等级、碎仁比例和采购数量。果仁订单还应说明手工开壳、机器开壳、Gandomi、半仁或绿色 Kaalak 类型。产品选择需将买方规格与样品及可供批次进行核对。",
  "export-services":"订单准备前应确认每包净重、袋材、纸箱尺寸、托盘码放、标签内容及买方品牌要求。原产地文件、实验室证明和目的国进口规定应与进口商核实。交货条件、时间安排及双方责任需要写入商业协议，运输路线和可行性则按每笔订单单独确认。",
  contact:"为便于及时回复，请在首次询价中提供公司名称、目的国家或港口、产品品种、粒度或等级、预计数量、包装要求和交货时间。如有产品规格表或参考样品照片，也可一并发送。我们会在核对具体批次后回复可供情况和商业报价。"
 }
};
const corporateSlugs = {about:"about",quality:"quality",sourcing:"sourcing", "export-services":"export-services", contact:"contact"};
const languageHome = {fa:"صفحه اصلی",en:"Home",ar:"الرئيسية",ru:"Главная",zh:"首页"};
for (const language of languages) {
 const copy=localized[language];
 for (const section of ["about","quality","sourcing","export-services","contact"]) {
  const values=corporateSeo[language][section];
  const route=(language==="fa"?"":"/"+language)+"/"+corporateSlugs[section]+"/";
  const body='<main lang="'+language+'" dir="'+copy.dir+'"><nav><a href="'+(language==="fa"?"/":"/"+language)+'">'+languageHome[language]+'</a> · <a href="'+route+'">'+escapeHtml(values[0])+'</a> · <a href="'+catalogPath(language)+'">'+escapeHtml(copy.catalog)+'</a></nav><header><p>PESTE ONLINE · IRANIAN PISTACHIO WHOLESALE</p><h1>'+escapeHtml(values[0])+'</h1><p>'+escapeHtml(values[1])+'</p><img src="'+escapeHtml(optimizedImage(firstCatalogImage))+'" alt="'+escapeHtml(language === "fa" ? "محصولات پسته ایرانی" : language === "zh" ? "伊朗开心果产品" : language === "ru" ? "Иранские фисташки" : language === "ar" ? "منتجات الفستق الإيراني" : "Iranian pistachio products")+'" width="1200" height="800" loading="lazy"></header><section><h2>'+escapeHtml(values[0])+'</h2><p>'+escapeHtml(values[2])+'</p><p>'+escapeHtml(corporateNotes[language][section])+'</p></section><section><h2>'+escapeHtml(copy.catalog)+'</h2><ul>'+products.map(p=>'<li><a href="'+escapeHtml(catalogPath(language,p.slug))+'">'+escapeHtml(localizedName(p,language))+'</a></li>').join("")+'</ul></section><footer><a href="https://wa.me/989300299373">WhatsApp: +98 930 029 9373</a> · <a href="mailto:saeedpourali128@gmail.com">saeedpourali128@gmail.com</a></footer></main>';
  const schema={"@context":"https://schema.org","@type":"WebPage","name":values[0],"description":values[1],"url":absolute(route),"inLanguage":language,"isPartOf":{"@type":"WebSite","name":"Peste Online","url":SITE_URL}};
  generated.push(await writeRoute(baseHtml,route,{title:values[0],description:values[1],language,canonical:absolute(route),body,image:firstCatalogImage,structuredData:schema,alternates:alternateLinks(lang=>(lang==="fa"?"":"/"+lang)+"/"+corporateSlugs[section]),imageSizes:"(min-width: 1024px) 50vw, 100vw",preserveSnapshot:false}));
 }
}


const marketPages = [
 {key:"russia",language:"ru",route:"/ru/markets/russia/",title:"Иранские фисташки оптом для России | Peste Online",description:"Оптовый поставщик иранских фисташек и фисташкового ядра из Кашмара. Сорта, калибр, образцы, упаковка и запрос экспортного предложения для российского рынка.",intro:"Peste Online предлагает российским импортёрам, дистрибьюторам и производителям продуктов питания возможность запросить оптовые партии иранских фисташек и ядер из Кашмара, Хорасан. Параметры каждой партии согласуются отдельно.",buyerTitle:"Для российских импортёров и пищевых производств",buyerText:"Запросите информацию о сорте, калибре, доле раскрытых и закрытых орехов, цвете и характеристиках ядра. Мы можем обсудить образцы, сортировку, упаковку и документы, необходимые для предварительной оценки поставки.",specsTitle:"Что указать в запросе",specs:["Сорт и требуемый калибр","Доля раскрытых и закрытых орехов или характеристики ядра","Сырая или солёная продукция","Объём, тип упаковки и маркировка","Город назначения и требования к импортным документам"],processTitle:"Образцы, проверка и подготовка заказа",processText:"Перед заказом можно согласовать образец и спецификацию. Сортировка, упаковка и лабораторное исследование на афлатоксин могут быть организованы по отдельному согласованию. Сертификат относится к проверенному образцу или партии.",complianceTitle:"Импортные и платёжные требования",complianceText:"До оформления сделки стороны должны независимо проверить действующие санкционные ограничения, допустимость товара, банковских и платёжных маршрутов, таможенные правила и требования к маркировке в России и транзитных странах. Peste Online не предлагает обход ограничений; возможность законной поставки подтверждается до принятия заказа.",contactTitle:"Запросить оптовое предложение",contactText:"Укажите сорт, объём, требования к партии и город назначения. Наличие, параметры и законная логистическая возможность подтверждаются отдельно.",cta:"Отправить запрос в WhatsApp",products:[["Акбари","akbari","Удлинённый сорт; калибр и соотношение раскрытых и закрытых орехов уточняются для партии."],["Ахмад-Акаи","ahmad-aghaei","Удлинённый сорт; спецификация и однородность проверяются по образцу."],["Фандоги","fandoghi","Округлый сорт для различных оптовых и пищевых применений."],["Ядра фисташек","pistachio-kernels","Варианты ядра, цвет и доля фрагментов согласуются с назначением покупателя."]]},
 {key:"turkey",language:"en",route:"/markets/turkey/",title:"İran Antep fıstığı toptan tedarik | Peste Online",description:"Kaşmar, İran merkezli toptan İran Antep fıstığı ve iç fıstık tedariki. Akbari, Ahmad Aghaei, Fandoghi, numune, kalibre ve ambalaj seçenekleri.",intro:"Peste Online, Türkiye'deki ithalatçılar, kuruyemiş toptancıları ve gıda üreticileri için İran menşeli Antep fıstığı ve iç fıstık tedarik taleplerini değerlendirir. Ürün özellikleri ve parti uygunluğu her sipariş için ayrıca teyit edilir.",buyerTitle:"Türkiye'deki ithalatçılar ve gıda üreticileri için",buyerText:"Çeşit, kalibre, açık/kapalı tane oranı, iç fıstık rengi, kırık oranı ve ambalaj gereksinimlerinizi paylaşın. Numune ve parti şartları sipariş öncesinde birlikte netleştirilebilir.",specsTitle:"Teklif talebinde paylaşılması gerekenler",specs:["Çeşit ve istenen kalibre","Açık/kapalı tane oranı veya iç fıstık özellikleri","Çiğ ya da kavrulmuş/tuzlu ürün tercihi","Miktar, ambalaj ve etiketleme","Varış şehri ve ithalat için gereken belgeler"],processTitle:"Numune, kalite kontrolü ve sipariş hazırlığı",processText:"Sipariş öncesinde numune ve ürün spesifikasyonu üzerinde anlaşılabilir. Ayıklama, ambalaj ve aflatoksin laboratuvar testi ayrıca kararlaştırılabilir. Laboratuvar belgesi yalnızca test edilen numune veya parti için geçerlidir.",complianceTitle:"İthalat ve lojistik uygunluğu",complianceText:"Sipariş onayından önce taraflar güncel ithalat, gıda güvenliği, etiketleme, gümrük, yaptırım ve ödeme kurallarını kontrol etmelidir. Taşıma rotası ve yasal tedarik imkânı her işlem için ayrıca doğrulanır.",contactTitle:"Toptan fiyat teklifi isteyin",contactText:"Çeşidi, miktarı, parti özelliklerini ve varış şehrini gönderin. Güncel bulunabilirlik ve sevkiyat seçenekleri ayrıca teyit edilir.",cta:"WhatsApp üzerinden talep gönderin",products:[["Akbari Antep fıstığı","akbari","Uzun şekilli çeşit. Kalibre ve açık/kapalı tane oranı parti bazında teyit edilir."],["Ahmad Aghaei","ahmad-aghaei","Uzun görünümlü çeşit; boyut ve parti homojenliği numuneye göre değerlendirilir."],["Fandoghi","fandoghi","Yuvarlak taneli çeşit; farklı toptan ve gıda kullanım talepleri için."],["Antep fıstığı içi","pistachio-kernels","İç fıstık türü, renk ve kırık oranı kullanım amacına göre belirlenir."]]},
 {key:"china",language:"zh",route:"/zh/markets/china/",title:"伊朗开心果批发供应商｜面向中国进口商 | Peste Online",description:"Peste Online 从伊朗卡什马尔供应开心果及果仁，提供阿克巴里、艾哈迈德阿盖伊和圆粒品种，并可咨询粒度、样品、包装、批发采购和出口订单安排。",intro:"Peste Online 面向中国进口商、坚果分销商和食品生产企业，提供伊朗开心果及果仁的批发询价与订单协调。每批产品的规格、可供数量和出口安排均需单独确认。",buyerTitle:"面向中国进口商与食品生产企业",buyerText:"请说明品种、粒度、开口率与闭口率、果仁颜色、碎仁比例、用途及包装要求。订单前可沟通样品和批次验收标准。",specsTitle:"询价时请提供",specs:["品种与目标粒度","开口率、闭口率或果仁规格","生果或盐焗产品要求","采购数量、包装和标签要求","目的港及进口文件要求"],processTitle:"样品、质量核验与订单准备",processText:"订单前可协商样品和书面规格。分选、包装及黄曲霉毒素实验室检测可按订单另行安排。检测证明仅对应实际检测的样品或批次。",complianceTitle:"进口合规与物流确认",complianceText:"交易前，买卖双方应核实中国现行食品进口、检验检疫、标签、海关、制裁及付款要求。目的港、运输路线和合法交易可行性须逐单确认，不应将未经核实的路线或许可视为已获批准。",contactTitle:"获取开心果批发报价",contactText:"请发送品种、数量、批次规格和目的港。产品供应情况及出口安排将在确认后回复。",cta:"通过 WhatsApp 发送询价",products:[["阿克巴里开心果","akbari","细长型品种；具体粒度和开口率按批次确认。"],["艾哈迈德阿盖伊开心果","ahmad-aghaei","外形细长；规格和批次均匀度以确认样品为准。"],["圆粒开心果","fandoghi","圆形颗粒，适用于不同批发和食品加工需求。"],["开心果仁","pistachio-kernels","果仁类型、颜色和碎仁比例根据买方用途协商。"]]},
 {key:"india",language:"en",route:"/en/markets/india/",title:"Iranian Pistachio Supplier for India | Wholesale & Kernels",description:"Request wholesale Iranian pistachios and kernels for India from Peste Online in Kashmar. Discuss Akbari, Ahmad Aghaei, Fandoghi, grades, samples and packaging.",intro:"Peste Online works with buyers seeking wholesale Iranian pistachios and pistachio kernels for the Indian market. Importers, ingredient manufacturers and nut distributors can request product specifications, sample coordination and a quotation for a defined lot.",buyerTitle:"For Indian importers and food manufacturers",buyerText:"Share your intended application and required product details: variety, size grade, open-shell ratio, kernel colour, broken percentage, raw or salted format, packaging and target quantity. We can discuss a sample and written lot specification before an order is confirmed.",specsTitle:"Information to include in an RFQ",specs:["Variety and required size grade","Open-shell/closed-shell ratio or kernel grade","Raw or salted product preference","Quantity, packaging and private-label requirements","Destination port and applicable import documentation"],processTitle:"Samples, quality review and order preparation",processText:"A sample and written specification can be discussed before an order. Sorting, packaging and aflatoxin laboratory testing may be coordinated by agreement. Any laboratory certificate applies to the sample or lot actually tested.",complianceTitle:"Import requirements",complianceText:"Before contracting, the buyer and seller should verify current Indian food-import, plant-quarantine, labelling, customs, sanctions and payment requirements with the relevant authorities and qualified import partners. Product admissibility and shipment arrangements must be confirmed for the specific transaction.",contactTitle:"Request a wholesale quotation",contactText:"Send the variety, target quantity, grade requirements and destination port. Availability, specifications and lawful shipment options are confirmed separately.",cta:"Request a quotation on WhatsApp",products:[["Akbari pistachios","akbari","An elongated variety. Size grade and open/closed-shell ratios are confirmed for each lot."],["Ahmad Aghaei pistachios","ahmad-aghaei","An elongated Iranian variety; lot consistency is checked against the approved sample."],["Fandoghi pistachios","fandoghi","A rounder variety for different wholesale and food-industry requirements."],["Iranian pistachio kernels","pistachio-kernels","Kernel type, colour grade and broken percentage should match the buyer's application."]]},
 {key:"europe",language:"en",route:"/en/markets/europe/",title:"Iranian Pistachios for European Buyers | Peste Online",description:"Wholesale Iranian pistachios and kernels for European importers. Discuss lot grades, samples, packaging and export requirements with Peste Online.",intro:"Peste Online supports enquiries from European importers, ingredient suppliers and food manufacturers looking for Iranian pistachios and pistachio kernels. Each enquiry is assessed against the buyer's product specification, destination country and applicable trade requirements.",buyerTitle:"For European importers and food-industry buyers",buyerText:"Define the variety, size grade, open-shell ratio, kernel colour, broken percentage, intended application and packaging format. A sample and lot specification can be discussed before any order is accepted.",specsTitle:"What to include in a wholesale enquiry",specs:["Variety and size grade","Open-shell/closed-shell ratio or kernel specification","Raw or salted format","Quantity, packaging and private-label needs","Destination country and required food-safety documentation"],processTitle:"Samples, testing and shipment preparation",processText:"Samples and written specifications can be agreed before an order. Sorting, packaging and aflatoxin testing may be coordinated by agreement; a laboratory certificate applies only to the sample or lot tested.",complianceTitle:"Destination-market compliance",complianceText:"EU and UK requirements are not identical. Buyers must confirm current food-safety, pesticide-residue, aflatoxin, traceability, labelling, customs, sanctions and payment rules for the destination country before contracting. Export feasibility and logistics are checked for each transaction; no blanket compliance or shipment guarantee is implied.",contactTitle:"Discuss a wholesale order",contactText:"Send your variety, target quantity, grade specification and destination country. We will review the request and confirm what can be offered for the specific lot.",cta:"Request a quotation on WhatsApp",products:[["Akbari pistachios","akbari","Elongated nuts; size and open/closed-shell ratios are confirmed for each lot."],["Ahmad Aghaei pistachios","ahmad-aghaei","Elongated variety; lot uniformity is checked against the approved sample."],["Fandoghi pistachios","fandoghi","Rounder variety for wholesale and ingredient applications."],["Pistachio kernels","pistachio-kernels","Kernel type, colour, size and breakage are matched to the buyer's use."]]}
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
const newsTitle = "اخبار و مقالات تخصصی پسته ایرانی | Peste Online";
const newsDescription = "مقالات کاربردی درباره ارقام پسته ایرانی، خرید عمده، مشخصات محموله، کنترل کیفیت، فرآوری، بسته‌بندی و الزامات تجارت و صادرات برای خریداران.";
const newsCards = articles.slice(0, 12).map((article) => `<article><h2><a href="/articles/${encodeURIComponent(article.slug)}/">${escapeHtml(article.title)}</a></h2><p>${escapeHtml(article.excerpt || article.meta_description || "")}</p><a href="/articles/${encodeURIComponent(article.slug)}/">مطالعه راهنما</a></article>`).join("");
const newsBody = `<main lang="fa" dir="rtl"><nav><a href="/">صفحه اصلی</a> · <a href="/shop/">کاتالوگ محصولات</a> · <a href="/contact/">تماس</a></nav><header><p>PESTE ONLINE · KNOWLEDGE & MARKET UPDATES</p><h1>اخبار و مقالات تخصصی پسته ایرانی</h1><p>${escapeHtml(newsDescription)}</p></header><section><h2>راهنمای خرید و تأمین عمده</h2><p>این بخش برای واردکنندگان، عمده‌فروشان و تولیدکنندگان صنایع غذایی تهیه شده است. موضوعات شامل شناخت ارقام تجاری پسته ایران، انتخاب سایز و گرید، بررسی نسبت خندانی و دهان‌بستگی، انتخاب نوع مغز پسته و تنظیم درخواست خرید (RFQ) است. هر سفارش باید بر اساس مشخصات واقعی محموله و نمونه مورد توافق بررسی شود.</p></section><section><h2>کیفیت، فرآوری و آماده‌سازی صادرات</h2><p>مقالات کیفیت و فرآوری به معیارهایی مانند یکنواختی، رطوبت، عیوب ظاهری، رنگ مغز، شکستگی، سورتینگ، بسته‌بندی و آزمایش آفلاتوکسین می‌پردازند. الزامات واردات، اسناد و شرایط حمل ممکن است با کشور مقصد و نوع محصول تفاوت داشته باشد؛ بنابراین باید برای هر معامله جداگانه بررسی شوند.</p></section><section><h2>آخرین مقالات و تحلیل‌ها</h2><div>${newsCards}</div></section><section><h2>درخواست اطلاعات تجاری</h2><p>برای دریافت اطلاعات عمده‌فروشی، رقم محصول، نوع مغز، سایز یا گرید، مقدار، بسته‌بندی و کشور مقصد را ارسال کنید.</p><a href="https://wa.me/989300299373">استعلام از طریق واتساپ</a> · <a href="mailto:saeedpourali128@gmail.com">saeedpourali128@gmail.com</a></section></main>`;
const newsSchema = {"@context":"https://schema.org","@type":"CollectionPage","name":newsTitle,"description":newsDescription,"url":absolute("/news/"),"inLanguage":"fa","mainEntity":{"@type":"ItemList","itemListElement":articles.slice(0,12).map((article,index)=>({"@type":"ListItem","position":index+1,"name":article.title,"url":absolute("/articles/"+encodeURIComponent(article.slug)+"/")}))}};
generated.push(await writeRoute(baseHtml,"/news/",{title:newsTitle,description:newsDescription,language:"fa",canonical:absolute("/news/"),body:newsBody,image:"/images/optimized/kernel-bowl-02-800.webp",structuredData:newsSchema,alternates:"",preserveSnapshot:false}));
for (const article of articles) {
 const slug = String(article.slug || "").trim();
 if (!slug || article.is_indexable === false) continue;
 const route = `/articles/${encodeURIComponent(slug)}/`;
 const language = slug.startsWith("en-") ? "en" : "fa";
 const isEnglish = language === "en";
 const title = article.meta_title || `${article.title} | Peste Online`;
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
 const body = `<main lang="${language}" dir="${isEnglish ? "ltr" : "rtl"}"><nav><a href="${isEnglish ? "/en/" : "/"}">${isEnglish ? "Home" : "صفحه اصلی"}</a> · <a href="${isEnglish ? "/en/" : "/news/"}">${isEnglish ? "Pistachio articles" : "اخبار و مقالات"}</a> · <span>${escapeHtml(article.title)}</span></nav><header><p>PESTE ONLINE · KNOWLEDGE & MARKET UPDATES</p><h1>${escapeHtml(article.title)}</h1><p>${escapeHtml(article.excerpt || description)}</p></header>${image ? `<img src="${escapeHtml(optimizedImage(image))}" alt="${escapeHtml(article.title)}" width="1200" height="800" fetchpriority="high" decoding="async">` : ""}<article><h2>${escapeHtml(article.title)}</h2>${paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("")}</article><footer><a href="https://wa.me/989300299373">${isEnglish ? "Contact us for a wholesale inquiry" : "برای استعلام عمده با ما تماس بگیرید"}</a></footer></main>`;
 const schema = {"@context":"https://schema.org","@graph":[{"@type":article.content_type === "news" ? "NewsArticle" : "Article","headline":article.title,"description":description,"image":image ? [image] : undefined,"datePublished":article.published_at || undefined,"author":{"@type":"Organization","name":article.author || "Peste Online Editorial"},"publisher":{"@type":"Organization","name":"Peste Online","url":SITE_URL},"mainEntityOfPage":canonical,"url":canonical,"inLanguage":language},{"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"صفحه اصلی","item":absolute("/")},{"@type":"ListItem","position":2,"name":"اخبار و مقالات","item":absolute("/news/")},{"@type":"ListItem","position":3,"name":article.title,"item":canonical}]}]};
 generated.push(await writeRoute(baseHtml,route,{title,description,language,canonical,body,image,structuredData:schema,alternates:"",data:{type:"article",slug},preserveSnapshot:true}));
}
await fs.rm(path.join(OUTPUT,".vite"),{recursive:true,force:true});
console.log(`SEO prerender: ${generated.length} route snapshots generated for ${products.length} active products across ${languages.length} languages.`);
