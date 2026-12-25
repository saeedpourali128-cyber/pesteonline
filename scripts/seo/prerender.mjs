import fs from "node:fs/promises";
import path from "node:path";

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
    homeIntro:"Wholesale Iranian pistachios and pistachio kernels sourced in Kashmar, Iran. Explore varieties, request product specifications and coordinate samples, sorting, packaging and export inquiries.",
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
    dir:"ltr", home:"首页", catalog:"伊朗开心果批发目录", intro:"了解伊朗开心果品种及果仁。欢迎联系 Peste Online 查询等级、技术规格、样品和批发供应信息。",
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
    homeIntro:"从伊朗卡什马尔供应批发开心果及果仁，提供规格咨询、样品协调、分选、包装和出口询价服务。",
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
function catalogPath(language,slug=""){return (language==="fa"?"":"/"+language)+"/shop"+(slug?"/"+encodeURIComponent(slug):"");}
function absolute(route){return SITE_URL+(route.startsWith("/")?route:"/"+route);}
function metaTag(attribute,key,value){return `<meta ${attribute}="${key}" content="${escapeHtml(value)}">`;}
function replaceMeta(html,attribute,key,tag){const safe=key.replace(/[.*+?^$()|[\]\\]/gu,"\\$&");const pattern=new RegExp('<meta\\s+'+attribute+'="'+safe+'"[^>]*>\\s*\\n?',"giu");const without=html.replace(pattern,"");return without.replace("</head>",tag+"\n</head>");}
function alternateLinks(routeForLanguage){return [...languages.map((lang)=>`<link rel="alternate" hreflang="${lang}" href="${escapeHtml(absolute(routeForLanguage(lang)))}">`),`<link rel="alternate" hreflang="x-default" href="${escapeHtml(absolute(routeForLanguage("en")))}">`].join("\n");}
function buildHtml(baseHtml,{title,description,language,canonical,body,image,imageSizes="100vw",structuredData,alternates,data,modulePreloads=[],preserveSnapshot=false}) {
 const dir=localized[language].dir;
 let html=baseHtml.replace(/<html\s+lang="[^"]*"\s+dir="[^"]*">/iu,`<html lang="${language}" dir="${dir}">`);
 html=html.replace(/<title>[\s\S]*?<\/title>/iu,`<title>${escapeHtml(title)}</title>`);
 html=replaceMeta(html,"name","description",metaTag("name","description",description));
 html=replaceMeta(html,"name","robots",metaTag("name","robots","index,follow,max-image-preview:large"));
 for(const key of ["og:title","og:description","og:url","og:type","og:image","og:image:alt","og:locale"])html=replaceMeta(html,"property",key,metaTag("property",key,key==="og:locale"?({fa:"fa_IR",en:"en_US",ar:"ar",ru:"ru_RU",zh:"zh_CN"})[language]:key==="og:title"?title:key==="og:description"?description:key==="og:url"?canonical:key==="og:type"?"website":optimizedImage(image)||title));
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
const homeBody=`<main lang="fa" dir="rtl"><nav><a href="/">Peste Online</a> · <a href="/shop">کاتالوگ محصولات</a> · <a href="/about">درباره مجموعه</a> · <a href="/contact">تماس</a></nav><header><p>PESTE ONLINE · IRANIAN PISTACHIO WHOLESALE</p><h1>تأمین عمده پسته ایرانی و صادرات</h1><p>${escapeHtml(localized.fa.homeIntro)}</p></header><section><h2>محصولات قابل تأمین</h2><p>${escapeHtml(localized.fa.intro)}</p><ul>${products.map((p)=>`<li><a href="${escapeHtml(catalogPath("fa",p.slug))}">${escapeHtml(p.name)}</a></li>`).join("")}</ul></section><section><h2>تأمین، کنترل کیفیت و آماده‌سازی</h2><p>بررسی نمونه و مشخصات فنی، هماهنگی سورتینگ و بسته‌بندی و بررسی الزامات سفارش پیش از ارسال انجام می‌شود.</p></section></main>`;
const homeSchema={"@context":"https://schema.org","@graph":[{"@type":"WebPage","name":homeTitle,"description":localized.fa.homeIntro,"url":absolute("/"),"inLanguage":"fa"},{"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"صفحه اصلی","item":absolute("/") }]}]};
generated.push(await writeRoute(baseHtml,"/",{title:homeTitle,description:localized.fa.homeIntro,language:"fa",canonical:absolute("/"),body:homeBody,image:firstCatalogImage,structuredData:homeSchema,imageSizes:"100vw",alternates:alternateLinks((lang)=>lang==="fa"?"/":"/"+lang)}));

for(const language of languages){
 const copy=localized[language],route=catalogPath(language),title=copy.catalog+" | Peste Online";
 const cards=products.map((p,index)=>productCard(p,language,index)).join("");
 const body=`<main lang="${language}" dir="${copy.dir}"><nav><a href="${language==="fa"?"/":"/"+language}">Peste Online</a> · <a href="${escapeHtml(route)}">${escapeHtml(copy.catalog)}</a></nav><header><p>IRANIAN PISTACHIO · WHOLESALE & EXPORT</p><h1>${escapeHtml(copy.catalog)}</h1><p>${escapeHtml(copy.intro)}</p></header><section><h2>${escapeHtml(copy.catalog)}</h2><div>${cards}</div></section><footer><a href="https://wa.me/989300299373">${escapeHtml(copy.contact)}</a></footer></main>`;
 const schema={"@context":"https://schema.org","@type":"CollectionPage","name":title,"description":copy.intro,"url":absolute(route),"inLanguage":language,"mainEntity":{"@type":"ItemList","itemListElement":products.map((p,index)=>({"@type":"ListItem","position":index+1,"name":localizedName(p,language),"url":absolute(catalogPath(language,p.slug))}))}};
 generated.push(await writeRoute(baseHtml,route,{title,description:copy.intro,language,canonical:absolute(route),body,image:firstCatalogImage,structuredData:schema,alternates:alternateLinks((lang)=>catalogPath(lang)),data:{type:"catalog",products},modulePreloads:catalogModulePreloads,imageSizes:"(min-width: 1024px) 48vw, 100vw",preserveSnapshot:true}));
}

for(const product of products){
 for(const language of languages){
  const copy=localized[language],slug=product.slug,route=catalogPath(language,slug),name=localizedName(product,language);
  const description=language==="fa"?(product.short_description||localized.fa.descriptions[product.category]):localized[language].descriptions[product.category];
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
  generated.push(await writeRoute(baseHtml,route,{title:name+" | Peste Online",description,language,canonical:absolute(route),body,image:optimizedImage(images[0]),imageSizes:"(min-width: 1024px) 50vw, 100vw",structuredData:schema,alternates:alternateLinks((lang)=>catalogPath(lang,slug)),data:{type:"product",product},modulePreloads:productModulePreloads,preserveSnapshot:true}));
 }
}
await fs.rm(path.join(OUTPUT,".vite"),{recursive:true,force:true});
console.log(`SEO prerender: ${generated.length} route snapshots generated for ${products.length} active products across ${languages.length} languages.`);
