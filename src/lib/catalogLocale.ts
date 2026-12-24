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
 return prefix + "/shop" + (slug ? "/" + encodeURIComponent(slug) : "");
};
export const catalogHomePath = (language: CatalogLanguage) => language === "fa" ? "/" : "/" + language;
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
zh:{catalog:"伊朗开心果批发目录",intro:"了解伊朗开心果品种及果仁。欢迎联系我们查询规格、等级、库存和最新报价。",products:"可供应产品",search:"搜索产品...",inquire:"批发咨询",details:"查看产品详情",noProducts:"此分类目前暂无已发布产品。",footer:"伊朗开心果批发供应",back:"返回产品目录",request:"索取产品资料",specs:"可供等级与规格",video:"产品介绍视频",story:"产品介绍",storyLead:"每批产品均根据买方要求的规格进行审核。",storyText:"最终选择应依据实物样品、粒度、开口比例、外观缺陷、果仁特性及目的市场。交易确认前，双方会记录并确认具体规格。",contact:"请联系我们了解库存、样品、包装方案和交货条件。",whatsapp:"通过 WhatsApp 获取详情",description:"产品说明与规格",loading:"正在加载...",notFound:"未找到产品",language:"语言",appearance:"外观特点",quality:"质量指标",sourcing:"采购与加工"}
};
export const catalogCopy = (language: CatalogLanguage) => copy[language];
export const categoryName = (language: CatalogLanguage, category: string) => categoryLabels[language][category] || categoryLabels[language].other;
export const productNarrative = (language: CatalogLanguage, category: string) => {
 const narratives: Record<CatalogLanguage, Record<string,string>> = {
 fa:{akbari:"پسته اکبری با فرم کشیده و دانه‌های درشت شناخته می‌شود؛ سایزبندی و یکنواختی محموله باید با نمونه و سفارش تطبیق داده شود.","ahmad-aghaei":"پسته احمدآقایی به‌خاطر ظاهر کشیده و رنگ روشن پوسته شناخته می‌شود و برای بازارهای مختلف عرضه می‌شود.",fandoghi:"پسته فندقی با فرم گردتر و امکان تأمین در حجم‌های متنوع، یکی از گزینه‌های مهم بازار عمده است.","kaleh-ghouchi":"پسته کله‌قوچی با دانه‌های درشت و گرد شناخته می‌شود؛ بررسی سایز و یکنواختی در انتخاب محموله اهمیت دارد.",badami:"پسته بادامی فرم کشیده‌تری دارد و مشخصات هر محموله بر اساس سایز و کیفیت مورد توافق انتخاب می‌شود.","pistachio-kernels":"مغز پسته برای صنایع غذایی و فرآوری عرضه می‌شود؛ رنگ، اندازه، درصد شکستگی و خلوص باید متناسب با کاربرد خریدار باشد."},
 en:{akbari:"Akbari is recognized for its elongated shape and large appearance. Grade consistency should be checked against the approved sample.", "ahmad-aghaei":"Ahmad Aghaei is known for its elongated form and attractive shell appearance. Lots are selected according to the buyer's target grade.",fandoghi:"Fandoghi has a rounder shape and is a key option for buyers seeking flexible wholesale volumes and multiple size grades.","kaleh-ghouchi":"Kaleh Ghouchi is known for its large, rounded nuts. Size distribution and lot uniformity are important selection points.",badami:"Badami has a slimmer, elongated form. Each lot is selected according to agreed size and quality parameters.","pistachio-kernels":"Pistachio kernels serve food manufacturing and ingredient applications. Color, size, breakage and purity should match the buyer's intended use."},
 ar:{akbari:"يتميز فستق أكبري بشكله الطويل وحجمه الكبير. يجب مطابقة تجانس الحجم مع العينة والمواصفات المعتمدة.","ahmad-aghaei":"يُعرف فستق أحمد آقايي بشكله الطويل ومظهر قشرته الجذاب، ويتم اختيار الدفعات حسب الحجم والجودة المطلوبة.",fandoghi:"يتميز الفستق الفندقي بشكله المستدير، وهو خيار مهم للمشترين بالجملة.", "kaleh-ghouchi":"يتميز فستق کله قوچي بحبات كبيرة ومستديرة، ويعد توزيع الأحجام وتجانس الدفعة من عوامل الاختيار المهمة.",badami:"يتميز فستق بادامي بشكله النحيف والطويل، ويتم اختيار كل دفعة وفق الحجم والجودة المتفق عليهما.","pistachio-kernels":"يستخدم لب الفستق في الصناعات الغذائية. يجب أن يتناسب اللون والحجم ونسبة الكسر والنقاء مع استخدام المشتري."},
 ru:{akbari:"Акбари отличается вытянутой формой и крупными орехами. Однородность калибра проверяется по утвержденному образцу.","ahmad-aghaei":"Ахмад-Акаи известен вытянутой формой и привлекательной скорлупой. Партии подбираются по требуемому калибру и качеству.",fandoghi:"Фандоги имеет округлую форму и подходит покупателям, которым важны разные калибры и оптовые объемы.","kaleh-ghouchi":"Калле-Гучи отличается крупными округлыми орехами. Важны распределение по калибру и однородность партии.",badami:"Бадами имеет более узкую вытянутую форму. Партия подбирается по согласованным параметрам размера и качества.","pistachio-kernels":"Ядра фисташек используются в пищевом производстве. Цвет, размер, лом и чистота должны соответствовать назначению."},
 zh:{akbari:"阿克巴里开心果以细长外形和较大颗粒为特点。粒度均匀性应依据确认样品和订单规格核验。","ahmad-aghaei":"艾哈迈德阿盖伊开心果外形细长、果壳外观鲜明，具体批次按买方要求选择。",fandoghi:"圆粒开心果外形较圆，是需要多种等级和批发数量的买家的重要选择。","kaleh-ghouchi":"卡莱古奇开心果颗粒较大且圆润，选择时应关注粒度分布和批次均匀性。",badami:"巴达米开心果外形较细长，每批产品根据约定的粒度和质量指标选择。","pistachio-kernels":"开心果仁用于食品制造和配料。颜色、大小、破碎率和纯度应符合买方用途。"}
 };
 return narratives[language][category] || copy[language].storyText;
};
export const productImage = (category: string) => {
 const images: Record<string,string> = {
 akbari:"https://images.unsplash.com/photo-1599599810694-b5ac4dd8a9b5?auto=format&fit=crop&w=1200&q=85",
 "ahmad-aghaei":"https://images.unsplash.com/photo-1604495772376-9657f0035eb5?auto=format&fit=crop&w=1200&q=85",
 fandoghi:"https://images.unsplash.com/photo-1505576399279-565b52d4ac71?auto=format&fit=crop&w=1200&q=85",
 "kaleh-ghouchi":"https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=1200&q=85",
 badami:"https://images.unsplash.com/photo-1528825871115-3581a5387919?auto=format&fit=crop&w=1200&q=85",
 "pistachio-kernels":"https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=1200&q=85",
 other:"https://images.unsplash.com/photo-1505253716362-afb6d9d4c3a5?auto=format&fit=crop&w=1200&q=85"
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
