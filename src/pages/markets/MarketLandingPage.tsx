import { useEffect } from "react";
import { Link } from "react-router-dom";

type MarketLanguage = "en" | "ru" | "zh" | "tr";
type MarketKey = "russia" | "turkey" | "china" | "india" | "europe";

const SITE_URL = "https://www.pesteonline.com";
const WHATSAPP = "https://wa.me/989300299373";

const marketContent: Record<MarketKey, {
  language: MarketLanguage;
  title: string;
  description: string;
  intro: string;
  buyerTitle: string;
  buyerText: string;
  productsTitle: string;
  products: { name: string; slug: string; detail: string }[];
  specsTitle: string;
  specs: string[];
  processTitle: string;
  processText: string;
  complianceTitle: string;
  complianceText: string;
  contactTitle: string;
  contactText: string;
  cta: string;
  whatsappMessage: string;
}> = {
  russia: {
    language: "ru",
    title: "Иранские фисташки оптом для покупателей в России | Peste Online",
    description: "Оптовый поставщик иранских фисташек и фисташкового ядра из Кашмара. Сорта, калибр, образцы, упаковка и запрос экспортного предложения для российского рынка.",
    intro: "Peste Online предлагает российским импортёрам, дистрибьюторам и производителям продуктов питания возможность запросить оптовые партии иранских фисташек и ядер из Кашмара, Хорасан. Параметры каждой партии согласуются отдельно.",
    buyerTitle: "Для российских импортёров и пищевых производств",
    buyerText: "Запросите информацию о сорте, калибре, доле раскрытых и закрытых орехов, цвете и характеристиках ядра. Мы можем обсудить образцы, сортировку, упаковку и документы, необходимые для предварительной оценки поставки.",
    productsTitle: "Ассортимент иранских фисташек",
    products: [
      { name: "Фисташки Акбари", slug: "akbari", detail: "Удлинённый сорт. Калибр и соотношение раскрытых и закрытых орехов уточняются для конкретной партии." },
      { name: "Фисташки Ахмад-Акаи", slug: "ahmad-aghaei", detail: "Популярный удлинённый сорт; спецификация и однородность проверяются по образцу." },
      { name: "Фисташки Фандоги", slug: "fandoghi", detail: "Округлый сорт для различных оптовых и пищевых применений." },
      { name: "Ядра фисташек", slug: "pistachio-kernels", detail: "Варианты ядра, цвет и доля фрагментов согласуются с назначением покупателя." }
    ],
    specsTitle: "Что указать в запросе",
    specs: ["Сорт и требуемый калибр", "Доля раскрытых и закрытых орехов или характеристики ядра", "Сырая или солёная продукция", "Объём, тип упаковки и маркировка", "Город назначения и требования к импортным документам"],
    processTitle: "Образцы, проверка и подготовка заказа",
    processText: "Перед заказом можно согласовать образец и спецификацию. Сортировка, упаковка и лабораторное исследование на афлатоксин могут быть организованы по отдельному согласованию. Сертификат относится к проверенному образцу или партии.",
    complianceTitle: "Импортные и платёжные требования",
    complianceText: "До оформления сделки стороны должны независимо проверить действующие санкционные ограничения, допустимость товара, банковских и платёжных маршрутов, таможенные правила и требования к маркировке в России и транзитных странах. Peste Online не предлагает обход ограничений; возможность законной поставки подтверждается до принятия заказа.",
    contactTitle: "Запросить оптовое предложение",
    contactText: "Укажите сорт, объём, требования к партии и город назначения. Наличие, параметры и законная логистическая возможность подтверждаются отдельно.",
    cta: "Отправить запрос в WhatsApp",
    whatsappMessage: "Здравствуйте. Я заинтересован(а) в оптовой поставке иранских фисташек в Россию. Пожалуйста, сообщите доступные сорта, спецификации, варианты образцов и упаковки."
  },
  turkey: {
    language: "tr",
    title: "Türkiye için İran Antep fıstığı toptan tedarikçisi | Peste Online",
    description: "Kaşmar, İran merkezli toptan İran Antep fıstığı ve iç fıstık tedariki. Akbari, Ahmad Aghaei, Fandoghi, numune, kalibre ve ambalaj seçenekleri.",
    intro: "Peste Online, Türkiye'deki ithalatçılar, kuruyemiş toptancıları ve gıda üreticileri için İran menşeli Antep fıstığı ve iç fıstık tedarik taleplerini değerlendirir. Ürün özellikleri ve parti uygunluğu her sipariş için ayrıca teyit edilir.",
    buyerTitle: "Türkiye'deki ithalatçılar ve gıda üreticileri için",
    buyerText: "Çeşit, kalibre, açık/kapalı tane oranı, iç fıstık rengi, kırık oranı ve ambalaj gereksinimlerinizi paylaşın. Numune ve parti şartları sipariş öncesinde birlikte netleştirilebilir.",
    productsTitle: "İran Antep fıstığı çeşitleri",
    products: [
      { name: "Akbari Antep fıstığı", slug: "akbari", detail: "Uzun şekilli çeşit. Kalibre ve açık/kapalı tane oranı parti bazında teyit edilir." },
      { name: "Ahmad Aghaei Antep fıstığı", slug: "ahmad-aghaei", detail: "Uzun görünümlü çeşit; boyut ve parti homojenliği numuneye göre değerlendirilir." },
      { name: "Fandoghi Antep fıstığı", slug: "fandoghi", detail: "Yuvarlak taneli çeşit; farklı toptan ve gıda kullanım talepleri için." },
      { name: "Antep fıstığı içi", slug: "pistachio-kernels", detail: "İç fıstık türü, renk ve kırık oranı kullanım amacına göre belirlenir." }
    ],
    specsTitle: "Teklif talebinde paylaşılması gerekenler",
    specs: ["Çeşit ve istenen kalibre", "Açık/kapalı tane oranı veya iç fıstık özellikleri", "Çiğ ya da kavrulmuş/tuzlu ürün tercihi", "Miktar, ambalaj ve etiketleme", "Varış şehri ve ithalat için gereken belgeler"],
    processTitle: "Numune, kalite kontrolü ve sipariş hazırlığı",
    processText: "Sipariş öncesinde numune ve ürün spesifikasyonu üzerinde anlaşılabilir. Ayıklama, ambalaj ve aflatoksin laboratuvar testi ayrıca kararlaştırılabilir. Laboratuvar belgesi yalnızca test edilen numune veya parti için geçerlidir.",
    complianceTitle: "İthalat ve lojistik uygunluğu",
    complianceText: "Sipariş onayından önce taraflar güncel ithalat, gıda güvenliği, etiketleme, gümrük, yaptırım ve ödeme kurallarını kontrol etmelidir. Taşıma rotası ve yasal tedarik imkânı her işlem için ayrıca doğrulanır.",
    contactTitle: "Toptan fiyat teklifi isteyin",
    contactText: "Çeşidi, miktarı, parti özelliklerini ve varış şehrini gönderin. Güncel bulunabilirlik ve sevkiyat seçenekleri ayrıca teyit edilir.",
    cta: "WhatsApp üzerinden talep gönderin",
    whatsappMessage: "Merhaba. Türkiye için İran Antep fıstığı toptan tedarikiyle ilgileniyorum. Mevcut çeşitler, teknik özellikler, numune ve ambalaj seçenekleri hakkında bilgi verebilir misiniz?"
  },
  china: {
    language: "zh",
    title: "伊朗开心果批发供应商｜面向中国进口商 | Peste Online",
    description: "来自伊朗卡什马尔的开心果及开心果仁批发供应。提供阿克巴里、艾哈迈德阿盖伊、圆粒开心果、规格确认、样品协调和包装咨询。",
    intro: "Peste Online 面向中国进口商、坚果分销商和食品生产企业，提供伊朗开心果及果仁的批发询价与订单协调。每批产品的规格、可供数量和出口安排均需单独确认。",
    buyerTitle: "面向中国进口商与食品生产企业",
    buyerText: "请说明品种、粒度、开口率与闭口率、果仁颜色、碎仁比例、用途及包装要求。订单前可沟通样品和批次验收标准。",
    productsTitle: "伊朗开心果产品",
    products: [
      { name: "阿克巴里开心果", slug: "akbari", detail: "细长型品种；具体粒度和开口率按批次确认。" },
      { name: "艾哈迈德阿盖伊开心果", slug: "ahmad-aghaei", detail: "外形细长；规格和批次均匀度以确认样品为准。" },
      { name: "圆粒开心果", slug: "fandoghi", detail: "圆形颗粒，适用于不同批发和食品加工需求。" },
      { name: "开心果仁", slug: "pistachio-kernels", detail: "果仁类型、颜色和碎仁比例根据买方用途协商。" }
    ],
    specsTitle: "询价时请提供",
    specs: ["品种与目标粒度", "开口率、闭口率或果仁规格", "生果或盐焗产品要求", "采购数量、包装和标签要求", "目的港及进口文件要求"],
    processTitle: "样品、质量核验与订单准备",
    processText: "订单前可协商样品和书面规格。分选、包装及黄曲霉毒素实验室检测可按订单另行安排。检测证明仅对应实际检测的样品或批次。",
    complianceTitle: "进口合规与物流确认",
    complianceText: "交易前，买卖双方应核实中国现行食品进口、检验检疫、标签、海关、制裁及付款要求。目的港、运输路线和合法交易可行性须逐单确认，不应将未经核实的路线或许可视为已获批准。",
    contactTitle: "获取开心果批发报价",
    contactText: "请发送品种、数量、批次规格和目的港。产品供应情况及出口安排将在确认后回复。",
    cta: "通过 WhatsApp 发送询价",
    whatsappMessage: "您好，我想咨询伊朗开心果及果仁批发供应至中国的事宜。请提供可询品种、规格、样品和包装信息。"
  },
  india: {
    language: "en",
    title: "Iranian Pistachio Supplier for India | Wholesale & Kernels",
    description: "Request wholesale Iranian pistachios and kernels for India from Peste Online in Kashmar. Discuss Akbari, Ahmad Aghaei, Fandoghi, grades, samples and packaging.",
    intro: "Peste Online works with buyers seeking wholesale Iranian pistachios and pistachio kernels for the Indian market. Importers, ingredient manufacturers and nut distributors can request product specifications, sample coordination and a quotation for a defined lot.",
    buyerTitle: "For Indian importers and food manufacturers",
    buyerText: "Share your intended application and required product details: variety, size grade, open-shell ratio, kernel colour, broken percentage, raw or salted format, packaging and target quantity. We can discuss a sample and written lot specification before an order is confirmed.",
    productsTitle: "Iranian pistachio varieties and kernels",
    products: [
      { name: "Akbari pistachios", slug: "akbari", detail: "An elongated variety. Size grade and open/closed-shell ratios are confirmed for each lot." },
      { name: "Ahmad Aghaei pistachios", slug: "ahmad-aghaei", detail: "An elongated Iranian variety; lot consistency is checked against the approved sample." },
      { name: "Fandoghi pistachios", slug: "fandoghi", detail: "A rounder variety for different wholesale and food-industry requirements." },
      { name: "Iranian pistachio kernels", slug: "pistachio-kernels", detail: "Kernel type, colour grade and broken percentage should match the buyer's application." }
    ],
    specsTitle: "Information to include in an RFQ",
    specs: ["Variety and required size grade", "Open-shell/closed-shell ratio or kernel grade", "Raw or salted product preference", "Quantity, packaging and private-label requirements", "Destination port and applicable import documentation"],
    processTitle: "Samples, quality review and order preparation",
    processText: "A sample and written specification can be discussed before an order. Sorting, packaging and aflatoxin laboratory testing may be coordinated by agreement. Any laboratory certificate applies to the sample or lot actually tested.",
    complianceTitle: "Import requirements",
    complianceText: "Before contracting, the buyer and seller should verify current Indian food-import, plant-quarantine, labelling, customs, sanctions and payment requirements with the relevant authorities and qualified import partners. Product admissibility and shipment arrangements must be confirmed for the specific transaction.",
    contactTitle: "Request a wholesale quotation",
    contactText: "Send the variety, target quantity, grade requirements and destination port. Availability, specifications and lawful shipment options are confirmed separately.",
    cta: "Request on WhatsApp",
    whatsappMessage: "Hello, I am interested in wholesale Iranian pistachios or kernels for India. Please share available varieties, specifications, sample options and packaging details."
  },
  europe: {
    language: "en",
    title: "Iranian Pistachio Supplier for European Buyers | Peste Online",
    description: "Wholesale Iranian pistachios and kernels for European importers and food manufacturers. Request grades, lot specifications, samples, packaging and export feasibility.",
    intro: "Peste Online supports enquiries from European importers, ingredient suppliers and food manufacturers looking for Iranian pistachios and pistachio kernels. Each enquiry is assessed against the buyer's product specification, destination country and applicable trade requirements.",
    buyerTitle: "For European importers and food-industry buyers",
    buyerText: "Define the variety, size grade, open-shell ratio, kernel colour, broken percentage, intended application and packaging format. A sample and lot specification can be discussed before any order is accepted.",
    productsTitle: "Iranian pistachio varieties",
    products: [
      { name: "Akbari pistachios", slug: "akbari", detail: "Elongated nuts; size and open/closed-shell ratios are confirmed for each lot." },
      { name: "Ahmad Aghaei pistachios", slug: "ahmad-aghaei", detail: "Elongated variety; lot uniformity is checked against the approved sample." },
      { name: "Fandoghi pistachios", slug: "fandoghi", detail: "Rounder variety for wholesale and ingredient applications." },
      { name: "Pistachio kernels", slug: "pistachio-kernels", detail: "Kernel type, colour, size and breakage are matched to the buyer's use." }
    ],
    specsTitle: "What to include in a wholesale enquiry",
    specs: ["Variety and size grade", "Open-shell/closed-shell ratio or kernel specification", "Raw or salted format", "Quantity, packaging and private-label needs", "Destination country and required food-safety documentation"],
    processTitle: "Samples, testing and shipment preparation",
    processText: "Samples and written specifications can be agreed before an order. Sorting, packaging and aflatoxin testing may be coordinated by agreement; a laboratory certificate applies only to the sample or lot tested.",
    complianceTitle: "Destination-market compliance",
    complianceText: "EU and UK requirements are not identical. Buyers must confirm current food-safety, pesticide-residue, aflatoxin, traceability, labelling, customs, sanctions and payment rules for the destination country before contracting. Export feasibility and logistics are checked for each transaction; no blanket compliance or shipment guarantee is implied.",
    contactTitle: "Discuss a wholesale order",
    contactText: "Send your variety, target quantity, grade specification and destination country. We will review the request and confirm what can be offered for the specific lot.",
    cta: "Request a quotation on WhatsApp",
    whatsappMessage: "Hello, I am enquiring about wholesale Iranian pistachios or kernels for a European destination. Please share available varieties, lot specifications, sample and packaging options."
  }
};

const labels: Record<MarketLanguage, { home: string; catalog: string; contact: string; location: string }> = {
  en: { home: "Home", catalog: "Product catalogue", contact: "Contact", location: "Kashmar, Khorasan, Iran" },
  ru: { home: "Главная", catalog: "Каталог продукции", contact: "Контакты", location: "Кашмар, Хорасан, Иран" },
  zh: { home: "首页", catalog: "产品目录", contact: "联系我们", location: "伊朗呼罗珊省卡什马尔" },
  tr: { home: "Ana sayfa", catalog: "Ürün kataloğu", contact: "İletişim", location: "Kaşmar, Horasan, İran" }
};

export default function MarketLandingPage({ market }: { market: MarketKey }) {
  const page = marketContent[market];
  const language = page.language;
  const text = labels[language];
  const catalogBase = language === "ru" || language === "zh" ? `/${language}/shop/` : "/en/shop/";
  const canonical = `${SITE_URL}/${language === "en" ? "en/" : language + "/"}markets/${market}/`;
  const message = encodeURIComponent(page.whatsappMessage);

  useEffect(() => {
    document.title = page.title;
    document.documentElement.lang = language;
    document.documentElement.dir = "ltr";
    const setMeta = (name: string, value: string) => {
      let tag = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
      if (!tag) { tag = document.createElement("meta"); tag.name = name; document.head.appendChild(tag); }
      tag.content = value;
    };
    setMeta("description", page.description);
    setMeta("robots", "index,follow,max-image-preview:large");
    let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) { link = document.createElement("link"); link.rel = "canonical"; document.head.appendChild(link); }
    link.href = canonical;
  }, [canonical, language, page.description, page.title]);

  return (
    <main lang={language} dir="ltr" className="min-h-screen bg-[#f7f8f4] text-[#17372b]">
      <header className="border-b border-[#e5e9e1] bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-5">
          <Link to={language === "ru" || language === "zh" ? `/${language}` : "/en"} className="text-xl font-black">Peste<span className="text-[#28704e]">Online</span></Link>
          <nav className="flex flex-wrap gap-4 text-sm font-semibold">
            <Link to={catalogBase}>{text.catalog}</Link>
            <a href="#contact">{text.contact}</a>
          </nav>
        </div>
      </header>
      <section className="bg-[#123b2d] px-5 py-16 text-white md:py-24">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#d8c18a]">PESTE ONLINE · IRANIAN PISTACHIO WHOLESALE</p>
          <h1 className="mt-5 max-w-4xl text-4xl font-black leading-tight md:text-6xl">{page.title}</h1>
          <p className="mt-6 max-w-3xl text-base leading-8 text-white/80">{page.intro}</p>
          <a href={`${WHATSAPP}?text=${message}`} target="_blank" rel="noopener noreferrer" data-cta-type={`market-${market}`} className="mt-8 inline-flex rounded-full bg-[#d8c18a] px-7 py-3 font-bold text-[#17372b]">{page.cta}</a>
        </div>
      </section>
      <div className="mx-auto max-w-6xl space-y-12 px-5 py-14">
        <section>
          <h2 className="text-2xl font-black md:text-3xl">{page.buyerTitle}</h2>
          <p className="mt-4 max-w-4xl leading-8 text-[#53645b]">{page.buyerText}</p>
        </section>
        <section>
          <h2 className="text-2xl font-black md:text-3xl">{page.productsTitle}</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {page.products.map((product) => <article key={product.slug} className="rounded-2xl border border-[#e0e6df] bg-white p-6">
              <h3 className="text-lg font-bold">{product.name}</h3>
              <p className="mt-2 leading-7 text-[#53645b]">{product.detail}</p>
              <Link className="mt-4 inline-flex font-semibold text-[#28704e] underline underline-offset-4" to={`${catalogBase}${product.slug}/`}>{text.catalog} →</Link>
            </article>)}
          </div>
        </section>
        <section className="grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="text-2xl font-black">{page.specsTitle}</h2>
            <ul className="mt-4 list-disc space-y-2 pl-6 leading-7 text-[#53645b]">{page.specs.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
          <div>
            <h2 className="text-2xl font-black">{page.processTitle}</h2>
            <p className="mt-4 leading-8 text-[#53645b]">{page.processText}</p>
          </div>
        </section>
        <section className="rounded-2xl border border-[#e0e6df] bg-white p-6 md:p-8">
          <h2 className="text-2xl font-black">{page.complianceTitle}</h2>
          <p className="mt-4 leading-8 text-[#53645b]">{page.complianceText}</p>
        </section>
        <section id="contact" className="rounded-3xl bg-[#123b2d] p-7 text-white md:p-10">
          <h2 className="text-2xl font-black md:text-3xl">{page.contactTitle}</h2>
          <p className="mt-4 max-w-3xl leading-8 text-white/75">{page.contactText}</p>
          <p className="mt-4 text-sm text-white/70">{text.location}</p>
          <a href={`${WHATSAPP}?text=${message}`} target="_blank" rel="noopener noreferrer" data-cta-type={`market-${market}`} className="mt-6 inline-flex rounded-full bg-[#d8c18a] px-7 py-3 font-bold text-[#17372b]">{page.cta}</a>
        </section>
      </div>
      <footer className="border-t border-[#e5e9e1] bg-white px-5 py-7 text-center text-sm text-[#66766d]">
        Peste Online · Kashmar, Iran · <a href="mailto:saeedpourali128@gmail.com">saeedpourali128@gmail.com</a>
      </footer>
    </main>
  );
}

export const marketLandingData = marketContent;
