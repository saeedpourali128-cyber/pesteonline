import { useEffect, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { catalogPath, productImage } from "@/lib/catalogLocale";
import { supabase } from "@/lib/supabase";
import { optimizedImageUrl, optimizedImageSrcSet } from "@/lib/optimizedImage";

type Language = "en" | "ar" | "ru" | "zh";
const SITE_URL = "https://www.pesteonline.com";
type Product = { slug: string; names: Record<Language, string>; short: Record<Language, string>; description: Record<Language, string> };

const languages: { code: Language; label: string }[] = [
  { code: "en", label: "English" }, { code: "ar", label: "العربية" },
  { code: "ru", label: "Русский" }, { code: "zh", label: "中文" },
];

const copy: Record<Language, {
  navProducts: string; navCatalog: string; navAbout: string; navQuality: string; navContact: string;
  eyebrow: string; title: string; subtitle: string; explore: string; inquire: string;
  productsTitle: string; productsIntro: string; details: string; aboutTitle: string;
  aboutText: string; qualityTitle: string; qualityText: string; processTitle: string;
  processText: string; packagingTitle: string; packagingText: string; contactTitle: string;
  contactText: string; name: string; company: string; quantity: string; message: string;
  submit: string; whatsapp: string; footer: string; back: string; notFound: string;
}> = {
  en: {
    navProducts: "Products", navCatalog: "Full catalog", navAbout: "About us", navQuality: "Quality & process", navContact: "Contact",
    eyebrow: "IRANIAN PISTACHIO SUPPLIER", title: "Iranian Pistachios for Global Markets",
    subtitle: "Explore Iranian pistachio varieties and contact our team for product specifications, availability and export quotations.",
    explore: "Explore products", inquire: "Request a quotation", productsTitle: "Our pistachio products",
    productsIntro: "Choose a product to review its profile or send us your purchasing requirements.",
    details: "View product", aboutTitle: "About Peste Online",
    aboutText: "Peste Online connects international buyers with Iranian pistachio products. We focus on clear communication, product specifications and practical coordination from inquiry to shipment.",
    qualityTitle: "Quality and specifications", qualityText: "Product specifications can be discussed according to variety, size, open-shell ratio, defects, kernel characteristics and the buyer's destination-market requirements. Inspection and laboratory testing can be coordinated when agreed for an order.",
    processTitle: "Sourcing and preparation", processText: "We work with pistachio supply from Iran and coordinate product selection, sorting and preparation according to the agreed specification and order volume.",
    packagingTitle: "Packaging and shipment", packagingText: "Packaging format, net weight, labeling and shipment terms are confirmed with the buyer before the order is finalized.",
    contactTitle: "Discuss your requirements", contactText: "Our sourcing and warehouse base is in Kashmar, Iran. Share the product, target quantity and destination, and our team will follow up through WhatsApp.",
    name: "Your name", company: "Company (optional)", quantity: "Target quantity", message: "Product details or destination",
    submit: "Send inquiry on WhatsApp", whatsapp: "Chat on WhatsApp", footer: "Iranian pistachio products • Direct business inquiries",
    back: "All products", notFound: "Product not found",
  },
  ar: {
    navProducts: "المنتجات", navCatalog: "الكتالوج الكامل", navAbout: "من نحن", navQuality: "الجودة والتجهيز", navContact: "اتصل بنا",
    eyebrow: "مورد فستق إيراني", title: "الفستق الإيراني للأسواق العالمية",
    subtitle: "اكتشف أصناف الفستق الإيراني وتواصل معنا للحصول على المواصفات والتوفر وعروض التصدير.",
    explore: "استكشف المنتجات", inquire: "طلب عرض سعر", productsTitle: "منتجات الفستق لدينا",
    productsIntro: "اختر المنتج لمعرفة تفاصيله أو أرسل إلينا متطلبات الشراء.",
    details: "عرض المنتج", aboutTitle: "عن Peste Online",
    aboutText: "تربط Peste Online المشترين الدوليين بمنتجات الفستق الإيراني، مع التركيز على وضوح التواصل ومواصفات المنتج وتنسيق الطلب.",
    qualityTitle: "الجودة والمواصفات", qualityText: "يمكن تحديد المواصفات حسب الصنف والحجم ونسبة التفتح والعيوب وخصائص اللب ومتطلبات سوق الوجهة. ويمكن تنسيق الفحص والاختبارات المخبرية عند الاتفاق على الطلب.",
    processTitle: "التوريد والتجهيز", processText: "نعمل مع مصادر توريد الفستق في إيران وننسق اختيار المنتج وفرزه وتجهيزه وفق المواصفات المتفق عليها وحجم الطلب.",
    packagingTitle: "التعبئة والشحن", packagingText: "يتم تأكيد نوع التعبئة والوزن الصافي والملصقات وشروط الشحن مع المشتري قبل إتمام الطلب.",
    contactTitle: "ناقش متطلباتك معنا", contactText: "يقع مقر التوريد والمستودع في كاشمر، إيران. أرسل نوع المنتج والكمية المطلوبة وبلد الوجهة، وسيتواصل معك فريقنا عبر واتساب.",
    name: "الاسم", company: "الشركة (اختياري)", quantity: "الكمية المطلوبة", message: "تفاصيل المنتج أو الوجهة",
    submit: "إرسال الطلب عبر واتساب", whatsapp: "تواصل عبر واتساب", footer: "منتجات الفستق الإيراني • استفسارات تجارية مباشرة",
    back: "جميع المنتجات", notFound: "المنتج غير موجود",
  },
  ru: {
    navProducts: "Продукция", navCatalog: "Полный каталог", navAbout: "О компании", navQuality: "Качество и подготовка", navContact: "Контакты",
    eyebrow: "ПОСТАВЩИК ИРАНСКИХ ФИСТАШЕК", title: "Иранские фисташки для мировых рынков",
    subtitle: "Ознакомьтесь с сортами иранских фисташек и свяжитесь с нами для получения характеристик, информации о наличии и экспортного предложения.",
    explore: "Наша продукция", inquire: "Запросить цену", productsTitle: "Ассортимент фисташек",
    productsIntro: "Выберите продукт, чтобы узнать подробнее, или отправьте нам ваши требования к закупке.",
    details: "Подробнее", aboutTitle: "О Peste Online",
    aboutText: "Peste Online помогает международным покупателям находить иранскую фисташковую продукцию. Мы уделяем внимание четкой коммуникации, спецификациям и координации заказа.",
    qualityTitle: "Качество и спецификации", qualityText: "Параметры согласуются с учетом сорта, калибра, доли раскрытых орехов, дефектов, характеристик ядра и требований рынка назначения. Инспекцию и лабораторные испытания можно согласовать отдельно для заказа.",
    processTitle: "Закупка и подготовка", processText: "Мы работаем с поставками фисташек из Ирана и координируем подбор, сортировку и подготовку продукции согласно согласованной спецификации и объему заказа.",
    packagingTitle: "Упаковка и доставка", packagingText: "Тип упаковки, вес нетто, маркировка и условия отгрузки согласовываются с покупателем до подтверждения заказа.",
    contactTitle: "Обсудим ваши требования", contactText: "База закупки и склад находятся в Кашмаре, Иран. Укажите продукт, необходимое количество и страну назначения. Наша команда свяжется с вами через WhatsApp.",
    name: "Ваше имя", company: "Компания (необязательно)", quantity: "Необходимое количество", message: "Детали продукта или страна назначения",
    submit: "Отправить запрос в WhatsApp", whatsapp: "Написать в WhatsApp", footer: "Иранские фисташки • Прямые деловые запросы",
    back: "Вся продукция", notFound: "Продукт не найден",
  },
  zh: {
    navProducts: "产品", navCatalog: "完整目录", navAbout: "关于我们", navQuality: "质量与加工", navContact: "联系我们",
    eyebrow: "伊朗开心果供应商", title: "面向全球市场的伊朗开心果",
    subtitle: "Peste Online 位于伊朗呼罗珊卡什马尔，直接从当地农户采购伊朗开心果及果仁。面向国际进口商提供品种、粒度、开口率、样品、分选、包装、批发供应和出口订单咨询。",
    explore: "浏览产品", inquire: "询价", productsTitle: "开心果产品",
    productsIntro: "选择产品查看介绍，或向我们发送采购需求。",
    details: "查看产品", aboutTitle: "关于 Peste Online",
    aboutText: "Peste Online 为国际买家对接伊朗开心果产品，注重清晰沟通、产品规格以及订单协调。",
    qualityTitle: "质量与规格", qualityText: "产品规格可根据品种、粒度、开口率、缺陷、果仁特性及目的市场要求协商。订单确认后，可按约定协调检验和实验室检测。",
    processTitle: "采购与加工准备", processText: "我们对接伊朗开心果供应资源，并根据双方确认的规格和订单数量协调选货、分级与加工准备。",
    packagingTitle: "包装与运输", packagingText: "订单确认前，与买方确认包装方式、净重、标签和运输条款。",
    contactTitle: "沟通您的采购需求", contactText: "我们的采购与仓储基地位于伊朗卡什马尔。请提供产品、目标数量和目的地，我们的团队将通过 WhatsApp 与您联系。",
    name: "姓名", company: "公司（选填）", quantity: "采购数量", message: "产品要求或目的地",
    submit: "通过 WhatsApp 发送询价", whatsapp: "WhatsApp 联系", footer: "伊朗开心果产品 • 商务直接咨询",
    back: "全部产品", notFound: "未找到该产品",
  },
};

const products: Product[] = [
  { slug: "akbari", names: { en: "Akbari Pistachios", ar: "فستق أكبري", ru: "Фисташки Акбари", zh: "阿克巴里开心果" }, short: { en: "Long, large-sized pistachios", ar: "حبات طويلة وكبيرة الحجم", ru: "Удлинённые крупные орехи", zh: "长形大颗粒开心果" }, description: { en: "Akbari is an elongated Iranian pistachio variety. Ask for the available size, open-shell ratio, closed-shell ratio and raw or salted options for your order.", ar: "صنف إيراني مميز ذو شكل طويل، متاح نيئاً أو محمصاً ومملحاً. أرسل الحجم ونسبة الحبات المفتوحة والمغلقة للحصول على عرض مناسب.", ru: "Характерный удлинённый иранский сорт, доступный в сыром, обжаренном и соленом виде. Укажите калибр, долю раскрытых и закрытых орехов для расчёта предложения.", zh: "阿克巴里是伊朗长形开心果品种，可按订单确认粒度、开口率、闭口率及生果或盐焗选项。欢迎批发买家咨询样品、包装和具体批次供应。请联系团队确认可供规格。" } },
  { slug: "ahmad-aghaei", names: { en: "Ahmad Aghaei Pistachios", ar: "فستق أحمد آقايي", ru: "Фисташки Ахмад-Акаи", zh: "艾哈迈德阿盖伊开心果" }, short: { en: "Attractive appearance and versatile use", ar: "مظهر جذاب واستخدامات متعددة", ru: "Привлекательный вид и широкое применение", zh: "外观美观，用途广泛" }, description: { en: "A popular Iranian variety known for its attractive appearance. Final specifications are agreed according to the buyer's needs.", ar: "صنف إيراني معروف بمظهره الجذاب. يتم الاتفاق على المواصفات النهائية وفق احتياجات المشتري.", ru: "Популярный иранский сорт с привлекательным внешним видом. Итоговые характеристики согласуются с покупателем.", zh: "艾哈迈德阿盖伊是伊朗常见开心果品种，外观较好，适合多种批发用途。粒度、开口率、质量指标和包装方式可按买方规格协商确认，并可协调样品评估。请联系团队确认可供规格和包装方式。" } },
  { slug: "fandoghi", names: { en: "Fandoghi Pistachios", ar: "فستق فندقي", ru: "Фисташки Фандоги", zh: "圆粒开心果" }, short: { en: "Round-shaped and versatile", ar: "شكل دائري واستخدامات متنوعة", ru: "Округлая форма и универсальность", zh: "圆形颗粒，适用范围广" }, description: { en: "A round Iranian pistachio variety suitable for different food applications and market requirements.", ar: "صنف إيراني مستدير يناسب تطبيقات غذائية وأسواقاً مختلفة. يمكن تحديد الحجم ونسبة الحبات المفتوحة والمغلقة ونوع التعبئة حسب طلب المشتري.", ru: "Округлый иранский сорт для различных пищевых применений и требований рынков.", zh: "圆粒开心果是常见的伊朗品种，适用于不同食品用途和市场需求。可根据采购要求确认粒度、开口率、质量标准、样品、包装方式及批次供应安排。请联系团队确认样品和可供批次。" } },
  { slug: "kaleh-ghouchi", names: { en: "Kaleh Ghouchi Pistachios", ar: "فستق کله قوچي", ru: "Фисташки Калле-Гучи", zh: "卡莱古奇开心果" }, short: { en: "Large, rounded kernels", ar: "حبات كبيرة ومستديرة", ru: "Крупные округлые орехи", zh: "大颗粒圆形开心果" }, description: { en: "A large, rounded Iranian variety. Contact us with your target size and quality specification.", ar: "صنف إيراني كبير ومستدير. يمكن تحديد الحجم ونسبة الحبات المفتوحة والمغلقة والتعبئة وفق مواصفات المشتري، مع إمكانية تنسيق عينة قبل تأكيد الطلب.", ru: "Крупный округлый иранский сорт. Свяжитесь с нами, указав нужный калибр и спецификацию.", zh: "卡莱古奇是颗粒较大的伊朗开心果品种，可按买方要求确认粒度、开口率、外观质量及包装。欢迎咨询样品、批发供应和具体批次信息。请联系团队确认可供规格。" } },
  { slug: "badami", names: { en: "Badami Pistachios", ar: "فستق بادامي", ru: "Фисташки Бадами", zh: "巴达米开心果" }, short: { en: "Slim shape for varied applications", ar: "شكل نحيف لاستخدامات متنوعة", ru: "Удлинённая форма для разных задач", zh: "细长形状，适合多种用途" }, description: { en: "An Iranian variety with a slimmer shape, offered according to agreed crop, size and quality parameters.", ar: "صنف إيراني ذو شكل أنحف، ويتم توفيره وفق الموسم والحجم ومعايير الجودة المتفق عليها.", ru: "Иранский сорт более вытянутой формы; параметры урожая, калибра и качества согласуются отдельно.", zh: "巴达米是果形较细长的伊朗开心果品种，可根据产季和买方要求确认粒度、外观质量、开口率及包装方式。欢迎咨询样品、批发数量和具体批次供应。请联系团队确认规格。" } },
  { slug: "pistachio-kernels", names: { en: "Pistachio Kernels", ar: "لب الفستق", ru: "Ядра фисташек", zh: "开心果仁" }, short: { en: "Kernels for food manufacturing", ar: "لب للاستخدام في الصناعات الغذائية", ru: "Ядра для пищевого производства", zh: "适用于食品加工的开心果仁" }, description: { en: "Iranian kernels are available as hand-cracked, machine-cracked, Gandomi, split and green Kaalak grades, with colour options from green to yellow.", ar: "يتوفر لب الفستق بأنواع المكسر يدوياً والمكسر آلياً وغندمي والمقسم وكالاك (اللب الأخضر)، مع درجات لونية مختلفة من الأخضر إلى الأصفر حسب طلب المشتري.", ru: "Ядра доступны в вариантах ручного и машинного раскалывания, Gandomi, половинки и Kalak (зеленое ядро), в разных цветовых категориях от зеленого до желтого.", zh: "伊朗开心果仁可提供手工开壳、机器开壳、Gandomi、半仁及绿色 Kaalak 等类型，并可按买方要求选择不同颜色等级。请提供用途、颜色、粒度、碎仁比例和包装规格，以便核对批次及样品。" } },
];

const WHATSAPP_NUMBER = "989300299373";

export default function ExportLandingPage({ language }: { language: Language }) {
  const { slug } = useParams();
  const t = copy[language];
  const rtl = language === "ar";
  const product = products.find((item) => item.slug === slug);
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [quantity, setQuantity] = useState("");
  const [message, setMessage] = useState("");
  const [catalogImages, setCatalogImages] = useState<Record<string, string>>({});
  const [catalogHeroImage, setCatalogHeroImage] = useState(productImage("akbari"));
  // Use active catalog product images with optimized local fallbacks.

  useEffect(() => {
    let active = true;
    void supabase.from("shop_products").select("slug,category,cover_image,gallery_urls").eq("is_active", true).order("sort_order", { ascending: true })
      .then(({ data, error }) => {
        if (!active || error || !data?.length) return;
        const images: Record<string, string> = {};
        data.forEach((item) => { images[item.slug] = item.cover_image || item.gallery_urls?.[0] || productImage(item.category); });
        setCatalogImages(images);
        setCatalogHeroImage(images.akbari || images.fandoghi || productImage("akbari"));
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const title = product ? product.names[language] + " | Peste Online" : t.title + " | Peste Online";
    document.title = title;
    document.documentElement.lang = language;
    document.documentElement.dir = rtl ? "rtl" : "ltr";
    const description = product ? product.description[language] : t.subtitle;
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.setAttribute("name", "description");
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", description);
    const canonicalPath = product ? catalogPath(language, product.slug) : `/${language}/`;
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) {
      canonical = document.createElement("link");
      canonical.rel = "canonical";
      document.head.appendChild(canonical);
    }
    canonical.href = `${SITE_URL}${canonicalPath}`;
    const alternates = document.querySelectorAll('link[data-export-hreflang="true"]');
    alternates.forEach((item) => item.remove());
    [{ code: "fa" as const }, ...languages].forEach(({ code }) => {
      const link = document.createElement("link");
      link.rel = "alternate";
      link.hreflang = code;
      link.href = `${SITE_URL}${product ? catalogPath(code, product.slug) : code === "fa" ? "/" : `/${code}/`}`;
      link.dataset.exportHreflang = "true";
      document.head.appendChild(link);
    });
    const xDefault = document.createElement("link");
    xDefault.rel = "alternate"; xDefault.hreflang = "x-default";
    xDefault.href = `${SITE_URL}${product ? catalogPath("en", product.slug) : "/en/"}`;
    xDefault.dataset.exportHreflang = "true"; document.head.appendChild(xDefault);
    return () => {
      document.documentElement.lang = "fa";
      document.documentElement.dir = "rtl";
    };
  }, [language, product, rtl, t]);

  function submitInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const lines = [
      "Peste Online — Export Inquiry",
      `Language: ${language.toUpperCase()}`,
      `Product: ${product ? product.names[language] : "General inquiry"}`,
      `Name: ${name}`,
      `Company: ${company || "-"}`,
      `Quantity: ${quantity || "-"}`,
      `Details: ${message || "-"}`,
    ];
    const analyticsWindow = window as Window & { gtag?: (...args: unknown[]) => void; dataLayer?: unknown[] };
    const eventParams = { cta_type: "export-inquiry-form", page_path: window.location.pathname, page_title: document.title, language, product: product?.slug || "general" };
    if (typeof analyticsWindow.gtag === "function") analyticsWindow.gtag("event", "whatsapp_click", eventParams);
    else {
      analyticsWindow.dataLayer = analyticsWindow.dataLayer || [];
      analyticsWindow.dataLayer.push(["event", "whatsapp_click", eventParams]);
    }
    window.location.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
  }

  if (slug && !product) {
    return <main className="min-h-screen bg-background-50 px-6 py-24 text-center"><h1 className="text-2xl font-black">{t.notFound}</h1><Link className="mt-6 inline-block text-primary-700 underline" to={`/${language}`}>{t.back}</Link></main>;
  }

  const sectionClass = "rounded-2xl border border-background-200 bg-white p-6 md:p-8";
  return (
    <main lang={language} dir={rtl ? "rtl" : "ltr"} className="min-h-screen bg-background-50 text-foreground-900">
      <header className="border-b border-background-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 md:px-6">
          <Link to={`/${language}`} className="text-xl font-black tracking-tight text-foreground-950">Peste<span className="text-primary-700">Online</span></Link>
          <nav className="flex flex-wrap items-center gap-4 text-sm font-semibold text-foreground-600">
            <a href={product ? `/${language}#products` : "#products"}>{t.navProducts}</a>
            <Link to={catalogPath(language)}>{t.navCatalog}</Link>
            <a href={product ? `/${language}#about` : "#about"}>{t.navAbout}</a>
            <a href={product ? `/${language}#quality` : "#quality"}>{t.navQuality}</a>
            <a href={product ? `/${language}#contact` : "#contact"}>{t.navContact}</a>
          </nav>
          <div className="flex flex-wrap gap-1" aria-label="Language">
            {languages.map((item) => <Link key={item.code} to={product ? catalogPath(item.code, product.slug) : `/${item.code}`} className={`rounded-full px-2.5 py-1 text-xs ${item.code === language ? "bg-primary-700 text-white" : "bg-background-100 text-foreground-700"}`}>{item.label}</Link>)}
          </div>
        </div>
      </header>

      {!product ? (
        <>
          <section className="relative isolate min-h-[440px] overflow-hidden bg-foreground-950 px-4 py-20 text-white md:min-h-[560px] md:py-28">
            <div className="absolute inset-0"><img src={optimizedImageUrl(catalogHeroImage)} srcSet={optimizedImageSrcSet(catalogHeroImage)} sizes="100vw" width="1600" height="900" alt="Iranian pistachios" fetchPriority="high" decoding="async" className="h-full w-full object-cover" /><div className="absolute inset-0 bg-gradient-to-r from-foreground-950/95 via-foreground-950/75 to-foreground-950/25" /></div>
            <div className="relative mx-auto max-w-7xl">
              <p className="mb-4 text-xs font-bold tracking-[0.2em] text-accent-400">{t.eyebrow}</p>
              <h1 className="max-w-4xl text-4xl font-black leading-tight md:text-6xl">{t.title}</h1>
              <p className="mt-6 max-w-2xl text-base leading-8 text-white/75 md:text-lg">{t.subtitle}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#products" className="rounded-full bg-accent-500 px-6 py-3 font-bold text-foreground-950">{t.explore}</a>
                <Link to={catalogPath(language)} className="rounded-full border border-white/60 bg-white/10 px-6 py-3 font-bold text-white backdrop-blur">{t.navCatalog}</Link>
                <a href="#contact" className="rounded-full border border-white/30 px-6 py-3 font-bold text-white">{t.inquire}</a>
              </div>
            </div>
          </section>
          <section id="products" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 md:px-6">
            <h2 className="text-3xl font-black text-foreground-950">{t.productsTitle}</h2>
            <p className="mt-3 text-sm leading-7 text-foreground-500">{t.productsIntro}</p>
            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((item, index) => <article key={item.slug} className="overflow-hidden rounded-2xl border border-background-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                <Link to={catalogPath(language, item.slug)} className="group block">
                  <div className="aspect-[4/3] overflow-hidden bg-background-100"><img src={optimizedImageUrl(catalogImages[item.slug] || productImage(item.slug))} srcSet={optimizedImageSrcSet(catalogImages[item.slug] || productImage(item.slug))} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" width="640" height="480" alt={item.names[language]} loading={index < 3 ? "eager" : "lazy"} fetchPriority={index < 3 ? "high" : "auto"} decoding="async" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" /></div>
                  <div className="p-6"><h3 className="text-lg font-bold">{item.names[language]}</h3><p className="mt-2 text-sm leading-7 text-foreground-500">{item.short[language]}</p><span className="mt-5 inline-flex items-center gap-2 font-bold text-primary-700">{t.details} <span aria-hidden="true">→</span></span></div>
                </Link>
              </article>)}
            </div>
          </section>
          <section id="about" className="mx-auto grid max-w-7xl gap-5 px-4 py-8 md:grid-cols-2 md:px-6">
            <div className={sectionClass}><h2 className="text-2xl font-black">{t.aboutTitle}</h2><p className="mt-4 text-sm leading-8 text-foreground-600">{t.aboutText}</p></div>
            <div id="quality" className={sectionClass}><h2 className="text-2xl font-black">{t.qualityTitle}</h2><p className="mt-4 text-sm leading-8 text-foreground-600">{t.qualityText}</p></div>
            <div className={sectionClass}><h2 className="text-2xl font-black">{t.processTitle}</h2><p className="mt-4 text-sm leading-8 text-foreground-600">{t.processText}</p></div>
            <div className={sectionClass}><h2 className="text-2xl font-black">{t.packagingTitle}</h2><p className="mt-4 text-sm leading-8 text-foreground-600">{t.packagingText}</p></div>
          </section>
        </>
      ) : (
        <section className="mx-auto max-w-5xl px-4 py-16 md:px-6 md:py-24">
          <Link to={`/${language}#products`} className="text-sm font-bold text-primary-700">← {t.back}</Link>
          <div className={`${sectionClass} mt-6 p-8 md:p-12`}>
            <p className="text-xs font-bold tracking-widest text-primary-700">{t.eyebrow}</p>
            <h1 className="mt-4 text-3xl font-black leading-tight md:text-5xl">{product.names[language]}</h1>
            <p className="mt-4 text-lg text-foreground-500">{product.short[language]}</p>
            <p className="mt-8 max-w-3xl text-base leading-8 text-foreground-700">{product.description[language]}</p>
            <a href="#contact" className="mt-8 inline-flex rounded-full bg-primary-700 px-6 py-3 font-bold text-white">{t.inquire}</a>
          </div>
        </section>
      )}

      <section id="contact" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-12 md:px-6 md:py-16">
        <div className="grid overflow-hidden rounded-3xl bg-foreground-950 text-white md:grid-cols-2">
          <div className="p-7 md:p-12"><p className="text-xs font-bold tracking-widest text-accent-400">PESTE ONLINE</p><h2 className="mt-4 text-3xl font-black">{t.contactTitle}</h2><p className="mt-4 text-sm leading-8 text-white/70">{t.contactText}</p><a data-cta-type="export-contact" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer" className="mt-8 inline-flex rounded-full bg-primary-500 px-6 py-3 font-bold text-white">{t.whatsapp}</a></div>
          <form onSubmit={submitInquiry} className="space-y-3 bg-white p-7 text-foreground-900 md:p-10">
            <input required value={name} onChange={(e) => setName(e.target.value)} placeholder={t.name} aria-label={t.name} className="w-full rounded-xl border border-background-300 px-4 py-3 text-sm outline-none focus:border-primary-500" />
            <input value={company} onChange={(e) => setCompany(e.target.value)} placeholder={t.company} aria-label={t.company} className="w-full rounded-xl border border-background-300 px-4 py-3 text-sm outline-none focus:border-primary-500" />
            <input value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder={t.quantity} aria-label={t.quantity} className="w-full rounded-xl border border-background-300 px-4 py-3 text-sm outline-none focus:border-primary-500" />
            <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder={t.message} aria-label={t.message} rows={4} className="w-full resize-y rounded-xl border border-background-300 px-4 py-3 text-sm outline-none focus:border-primary-500" />
            <button type="submit" className="w-full rounded-xl bg-primary-700 px-5 py-3 font-bold text-white transition hover:bg-primary-800">{t.submit}</button>
          </form>
        </div>
      </section>
      <footer className="border-t border-background-200 bg-white px-4 py-7 text-center text-xs text-foreground-500">{t.footer} · <a href="https://instagram.com/saeedpourali10" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary-700">Instagram</a></footer>
    </main>
  );
}
