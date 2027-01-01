export type CatalogLanguage = "fa" | "en" | "ar" | "ru" | "zh";
export const catalogLanguages = [
  { code: "fa" as const, label: "فارسی", native: "FA" },
  { code: "en" as const, label: "English", native: "EN" },
  { code: "ar" as const, label: "العربية", native: "AR" },
  { code: "ru" as const, label: "Русский", native: "RU" },
  { code: "zh" as const, label: "中文", native: "中文" },
];
export const languageFromUrl = (): CatalogLanguage => {
  const value = new URLSearchParams(window.location.search).get("lang");
  return catalogLanguages.some((item) => item.code === value) ? value as CatalogLanguage : "fa";
};
export const languageDirection = (language: CatalogLanguage) => language === "fa" || language === "ar" ? "rtl" : "ltr";
export const languageQuery = (language: CatalogLanguage) => language === "fa" ? "" : "?lang=" + language;
export const catalogPath = (language: CatalogLanguage, slug?: string) => {
 const prefix = language === "fa" ? "" : "/" + language;
 return prefix + "/shop" + (slug ? "/" + encodeURIComponent(slug) : "") + "/";
};
export const catalogHomePath = (language: CatalogLanguage) => language === "fa" ? "/" : "/" + language + "/";
export const categoryLabels: Record<CatalogLanguage, Record<string, string>> = {
  fa: { all:"همه محصولات", akbari:"پسته اکبری", "ahmad-aghaei":"پسته احمدآقایی", fandoghi:"پسته فندقی", "kaleh-ghouchi":"پسته کله‌قوچی", badami:"پسته بادامی", "pistachio-kernels":"مغز پسته", other:"سایر محصولات" },
  en: { all:"All products", akbari:"Akbari pistachios", "ahmad-aghaei":"Ahmad Aghaei pistachios", fandoghi:"Fandoghi pistachios", "kaleh-ghouchi":"Kaleh Ghouchi pistachios", badami:"Badami pistachios", "pistachio-kernels":"Pistachio kernels", other:"Other products" },
  ar: { all:"جميع المنتجات", akbari:"فستق أكبري", "ahmad-aghaei":"فستق أحمد آقايي", fandoghi:"فستق فندقي", "kaleh-ghouchi":"فستق کله قوچي", badami:"فستق بادامي", "pistachio-kernels":"لب الفستق", other:"منتجات أخرى" },
  ru: { all:"Вся продукция", akbari:"Фисташки Акбари", "ahmad-aghaei":"Фисташки Ахмад-Акаи", fandoghi:"Фисташки Фандоги", "kaleh-ghouchi":"Фисташки Калле-Гучи", badami:"Фисташки Бадами", "pistachio-kernels":"Ядра фисташек", other:"Другие продукты" },
  zh: { all:"全部产品", akbari:"阿克巴里开心果", "ahmad-aghaei":"艾哈迈德阿盖伊开心果", fandoghi:"圆粒开心果", "kaleh-ghouchi":"卡莱古奇开心果", badami:"巴达米开心果", "pistachio-kernels":"开心果仁", other:"其他产品" },
};
const copy: Record<CatalogLanguage, Record<string, string>> = {
fa:{catalog:"کاتالوگ عمده‌فروشی پسته ایرانی",intro:"انواع پسته و مغز پسته را بررسی کنید. برای دریافت سایزبندی، مشخصات فنی، موجودی و قیمت روز، مستقیماً با ما در ارتباط باشید.",products:"محصولات قابل تأمین",search:"جستجوی محصول...",inquire:"استعلام خرید عمده",details:"مشاهده محصول و مشخصات",noProducts:"در این دسته محصولی برای نمایش ثبت نشده است.",footer:"تأمین و عرضه عمده پسته ایرانی",back:"بازگشت به کاتالوگ",request:"درخواست اطلاعات این محصول",specs:"سایزبندی و مشخصات قابل عرضه",video:"ویدیوی معرفی محصول",story:"معرفی تخصصی محصول",storyLead:"هر محموله بر اساس مشخصات موردنیاز خریدار بررسی و پیشنهاد می‌شود.",storyText:"انتخاب نهایی باید بر پایه نمونه واقعی، سایز، درصد خندان و دهن‌بست، عیوب ظاهری، ویژگی‌های مغز و مقصد مصرف انجام شود. مشخصات دقیق پیش از توافق نهایی ثبت و تأیید می‌شود.",contact:"برای دریافت اطلاعات موجودی، نمونه، بسته‌بندی و شرایط تحویل، درخواست خود را مستقیم ارسال کنید.",whatsapp:"دریافت اطلاعات در واتساپ",description:"توضیحات و مشخصات محصول",loading:"در حال بارگذاری...",notFound:"محصول پیدا نشد",language:"زبان",appearance:"ویژگی‌های ظاهری",quality:"پارامترهای کیفی",sourcing:"تأمین و آماده‌سازی"},
en:{catalog:"Iranian Pistachio Wholesale Catalog",intro:"Explore Iranian pistachio varieties and kernels. Contact us for available grades, technical specifications, stock and current quotations.",products:"Available products",search:"Search products...",inquire:"Wholesale inquiry",details:"View product details",noProducts:"No products are currently listed in this category.",footer:"Iranian pistachio wholesale supply",back:"Back to catalog",request:"Request product information",specs:"Available sizes & specifications",video:"Product presentation video",story:"Product profile",storyLead:"Each lot is reviewed against the buyer's required specification.",storyText:"Final selection should be based on a physical sample, size grade, open-shell and closed-shell ratios, visible defects, kernel characteristics and destination. Exact specifications are confirmed before the deal is finalized.",contact:"Contact us for stock, samples, packaging options and delivery terms.",whatsapp:"Get details on WhatsApp",description:"Product description & specifications",loading:"Loading...",notFound:"Product not found",language:"Language",appearance:"Appearance",quality:"Quality parameters",sourcing:"Sourcing & preparation"},
ar:{catalog:"كتالوج الفستق الإيراني بالجملة",intro:"تعرّف على أصناف الفستق الإيراني ولب الفستق. تواصل معنا للحصول على الأحجام والمواصفات والتوفر والأسعار.",products:"المنتجات المتاحة",search:"ابحث عن منتج...",inquire:"استفسار شراء بالجملة",details:"عرض تفاصيل المنتج",noProducts:"لا توجد منتجات مدرجة حالياً في هذه الفئة.",footer:"توريد الفستق الإيراني بالجملة",back:"العودة إلى الكتالوج",request:"طلب معلومات المنتج",specs:"الأحجام والمواصفات المتاحة",video:"فيديو تقديم المنتج",story:"نبذة عن المنتج",storyLead:"تتم مراجعة كل دفعة وفق المواصفات المطلوبة من المشتري.",storyText:"يعتمد الاختيار النهائي على عينة فعلية والحجم ونسبة الحبات المفتوحة والمغلقة والعيوب وخصائص اللب وبلد الوجهة. ويتم تأكيد المواصفات قبل إتمام الصفقة.",contact:"تواصل معنا لمعرفة التوفر والعينات والتعبئة وشروط التسليم.",whatsapp:"احصل على التفاصيل عبر واتساب",description:"وصف المنتج والمواصفات",loading:"جارٍ التحميل...",notFound:"المنتج غير موجود",language:"اللغة",appearance:"المظهر",quality:"معايير الجودة",sourcing:"التوريد والتجهيز"},
ru:{catalog:"Каталог иранских фисташек оптом",intro:"Ознакомьтесь с сортами иранских фисташек и ядрами. Свяжитесь с нами для уточнения калибра, характеристик, наличия и цены.",products:"Доступная продукция",search:"Поиск продукции...",inquire:"Оптовый запрос",details:"Характеристики продукта",noProducts:"В этой категории пока нет опубликованных товаров.",footer:"Оптовые поставки иранских фисташек",back:"Вернуться в каталог",request:"Запросить информацию",specs:"Доступные размеры и характеристики",video:"Видео о продукте",story:"Описание продукта",storyLead:"Каждая партия оценивается по требованиям покупателя.",storyText:"Окончательный выбор следует делать по физическому образцу, калибру, доле раскрытых орехов, дефектам, характеристикам ядра и стране назначения. Спецификация подтверждается до сделки.",contact:"Свяжитесь с нами для уточнения наличия, образцов, упаковки и условий поставки.",whatsapp:"Уточнить в WhatsApp",description:"Описание и характеристики",loading:"Загрузка...",notFound:"Продукт не найден",language:"Язык",appearance:"Внешний вид",quality:"Параметры качества",sourcing:"Закупка и подготовка"},
zh:{catalog:"伊朗开心果批发目录",intro:"Peste Online 位于伊朗呼罗珊卡什马尔，直接从当地农户采购开心果及果仁。浏览阿克巴里、艾哈迈德阿盖伊、圆粒和卡莱古奇等品种，咨询粒度、开口率、样品、包装和批发供货。",products:"可供应产品",search:"搜索产品...",inquire:"批发咨询",details:"查看产品详情",noProducts:"此分类目前暂无已发布产品。",footer:"伊朗开心果批发供应",back:"返回产品目录",request:"索取产品资料",specs:"可供等级与规格",video:"产品介绍视频",story:"产品介绍",storyLead:"每批产品均根据买方要求的规格进行审核。",storyText:"最终选择应依据实物样品、粒度、开口比例、外观缺陷、果仁特性及目的市场。交易确认前，双方会记录并确认具体规格。",contact:"请联系我们了解库存、样品、包装方案和交货条件。",whatsapp:"通过 WhatsApp 获取详情",description:"产品说明与规格",loading:"正在加载...",notFound:"未找到产品",language:"语言",appearance:"外观特点",quality:"质量指标",sourcing:"采购与加工"}
};
export const catalogCopy = (language: CatalogLanguage) => copy[language];
export const categoryName = (language: CatalogLanguage, category: string) => categoryLabels[language][category] || categoryLabels[language].other;
export const productNarrative = (language: CatalogLanguage, category: string) => {
 const narratives: Record<CatalogLanguage, Record<string,string>> = {
 fa:{akbari:"پسته اکبری با فرم کشیده و دانه‌های درشت شناخته می‌شود؛ سایزبندی و یکنواختی محموله باید با نمونه و سفارش تطبیق داده شود.","ahmad-aghaei":"پسته احمدآقایی به‌خاطر ظاهر کشیده و رنگ روشن پوسته شناخته می‌شود و برای بازارهای مختلف عرضه می‌شود.",fandoghi:"پسته فندقی به‌صورت خام و شور قابل سفارش است. سایز و درصد خندانی و دهان‌بستگی هر محموله بر اساس مشخصات موردنیاز خریدار تفکیک و تأیید می‌شود.","kaleh-ghouchi":"پسته کله‌قوچی با دانه‌های درشت و گرد شناخته می‌شود؛ بررسی سایز و یکنواختی در انتخاب محموله اهمیت دارد.",badami:"پسته بادامی فرم کشیده‌تری دارد و مشخصات هر محموله بر اساس سایز و کیفیت مورد توافق انتخاب می‌شود.","pistachio-kernels":"مغز پسته در پنج گروه دست‌شکن، دستگاه‌شکن، گندمی، لپه و کالک (مغز سبز) قابل تأمین است. برای همه انواع، گریدهای رنگی مختلف از سبز تا زرد بر اساس نیاز خریدار قابل سفارش است."},
 en:{akbari:"Akbari is recognized for its elongated shape and large appearance. Grade consistency should be checked against the approved sample.", "ahmad-aghaei":"Ahmad Aghaei is known for its elongated form and attractive shell appearance. Lots are selected according to the buyer's target grade.",fandoghi:"Fandoghi pistachios are available raw or salted. Size, open-shell and closed-shell ratios can be graded to the buyer's specification and checked against an approved sample.","kaleh-ghouchi":"Kaleh Ghouchi is known for its large, rounded nuts. Size distribution and lot uniformity are important selection points.",badami:"Badami has a slimmer, elongated form. Each lot is selected according to agreed size and quality parameters.","pistachio-kernels":"Pistachio kernels are available as hand-cracked, machine-cracked, Gandomi, split and Kalak (green) grades. Different color grades, from green to yellow, can be supplied across kernel types according to buyer requirements."},
 ar:{akbari:"يتميز فستق أكبري بشكله الطويل وحجمه الكبير. يجب مطابقة تجانس الحجم مع العينة والمواصفات المعتمدة.","ahmad-aghaei":"يُعرف فستق أحمد آقايي بشكله الطويل ومظهر قشرته الجذاب، ويتم اختيار الدفعات حسب الحجم والجودة المطلوبة.",fandoghi:"يتوفر الفستق الفندقي نيئاً أو محمصاً ومملحاً. ويمكن فرز الحجم ونسبة الحبات المفتوحة والمغلقة وفق مواصفات المشتري.", "kaleh-ghouchi":"يتميز فستق کله قوچي بحبات كبيرة ومستديرة، ويعد توزيع الأحجام وتجانس الدفعة من عوامل الاختيار المهمة.",badami:"يتميز فستق بادامي بشكله النحيف والطويل، ويتم اختيار كل دفعة وفق الحجم والجودة المتفق عليهما.","pistachio-kernels":"يتوفر لب الفستق بأنواع المكسر يدوياً والمكسر آلياً وغندمي والمقسم وكالاك (اللب الأخضر). ويمكن توفير درجات لونية مختلفة من الأخضر إلى الأصفر وفق متطلبات المشتري."},
 ru:{akbari:"Акбари отличается вытянутой формой и крупными орехами. Однородность калибра проверяется по утвержденному образцу.","ahmad-aghaei":"Ахмад-Акаи известен вытянутой формой и привлекательной скорлупой. Партии подбираются по требуемому калибру и качеству.",fandoghi:"Фисташки Фандоги доступны в сыром, а также обжаренном и соленом виде. Калибр и доли раскрытых и закрытых орехов подбираются по спецификации покупателя.","kaleh-ghouchi":"Калле-Гучи отличается крупными округлыми орехами. Важны распределение по калибру и однородность партии.",badami:"Бадами имеет более узкую вытянутую форму. Партия подбирается по согласованным параметрам размера и качества.","pistachio-kernels":"Ядра доступны в вариантах ручного и машинного раскалывания, Gandomi, половинки и Kalak (зеленое ядро). Для всех типов можно заказать разные цветовые категории от зеленого до желтого."},
 zh:{akbari:"阿克巴里是伊朗长形开心果品种，颗粒较大。采购时可按样品确认粒度、开口率、闭口率和外观质量，并协商生果或盐焗方式、包装及具体批次供货安排，并可协调样品核验。","ahmad-aghaei":"艾哈迈德阿盖伊是伊朗常见的细长型开心果，外观具有辨识度。买方可根据用途确认粒度、开口率、质量指标和包装，并在下单前评估参考样品与批次规格，并可协调样品核验。",fandoghi:"圆粒开心果是伊朗常见品种，可按买方要求供应生果或盐焗产品。采购时可确认粒度、开口率、闭口率、外观质量、样品和包装方式，具体规格以批次为准，并可协调样品核验。","kaleh-ghouchi":"卡莱古奇是颗粒较大且较圆的伊朗开心果。买方可根据用途确认粒度分布、开口率、外观均匀性和包装要求，并通过参考样品核对具体批次，并可协调样品核验。",badami:"巴达米是外形较细长的伊朗开心果品种。每批产品可根据买方要求确认产季、粒度、外观质量、开口率及包装，并在确认订单前协调样品评估和批次核验，确保规格沟通清晰。","pistachio-kernels":"伊朗开心果仁可提供手工开壳、机器开壳、Gandomi、半仁和 Kalak（绿色果仁）等类型。颜色等级可从绿色到黄色选择，并按买方用途确认尺寸、碎仁比例、纯度和包装。"}
 };
 return narratives[language][category] || copy[language].storyText;
};
export const productImage = (category: string) => {
 const images: Record<string,string> = {
  akbari: "/images/optimized/akbari-pistachio.webp",
  "ahmad-aghaei": "/images/optimized/in-shell-pistachio-01.webp",
  fandoghi: "/images/optimized/fandoghi.webp",
  "kaleh-ghouchi": "/images/optimized/in-shell-pistachio-02.webp",
  badami: "/images/optimized/in-shell-pistachio-01.webp",
  "pistachio-kernels": "/images/optimized/kernel-bowl-01.webp",
  other: "/images/optimized/akbari-pistachio.webp",
 };
 return images[category] || images.other;
};

export const localizedProductName = (language: CatalogLanguage, category: string, name: string) => {
 if (language === "fa") return name;
 const grade = name.match(/\d{1,2}\s*[-–/]\s*\d{1,2}/);
 return categoryName(language, category) + (grade ? " " + grade[0] : "");
};
export const localizedProductText = (language: CatalogLanguage, category: string, fallback: string) =>
 language === "fa" ? fallback : productNarrative(language, category);
