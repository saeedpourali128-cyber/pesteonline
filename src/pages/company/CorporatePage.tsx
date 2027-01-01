import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Boxes, Leaf, MessageCircle, Microscope, Truck } from "lucide-react";

type Language = "fa" | "en" | "ar" | "ru" | "zh";
type Section = "about" | "quality" | "sourcing" | "export" | "contact";
type Block = { title: string; text: string };
type PageCopy = { label: string; title: string; intro: string; blocks: Block[]; cta: string; products: string; footer: string; heroImage?: string; gallery?: string[]; video?: string };

const paths: Record<Section, string> = { about: "about", quality: "quality", sourcing: "sourcing", export: "export-services", contact: "contact" };

const SITE_URL = "https://www.pesteonline.com";
const whatsapp = "https://wa.me/989300299373";
const instagram = "https://instagram.com/saeedpourali10";

const media = {
  "portrait": "https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/01-founder/saeed-pourali.webp",
  "lab": "https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/02-quality/laboratory.webp",
  "shell1": "https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/pistachio-in-shell/in-shell-pistachio-01.webp",
  "shell2": "https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/pistachio-in-shell/in-shell-pistachio-02.webp",
  "kernel1": "https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/pistachio-kernels/kernel-bowl-01.webp",
  "kernel2": "https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/pistachio-kernels/kernel-bowl-02.webp",
  "akbari": "https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/akbari/akbari-pistachio.webp"
};
const operationalDetails: Record<Language, Record<Section, { heading: string; items: string[] }>> = {
fa: {
about:{heading:"مدل فعالیت و توان تأمین",items:["کسب‌وکار مستقل با تأمین مستقیم از کشاورزان منطقه خراسان","ظرفیت تأمین تا ۱۰۰ تن در ماه برای هر یک از چهار رقم فندقی، اکبری، احمدآقایی و کله‌قوچی","امکان برنامه‌ریزی برای سفارش‌های مستمر ماهانه"]},
quality:{heading:"آزمایش و مشخصات قابل ارائه",items:["آزمایش آفلاتوکسین در آزمایشگاه مرجعان خاتم تهران","ارائه گواهی آزمایش به خریدار","تفکیک پسته خام و شور بر اساس درصد خندانی و دهان‌بستگی، مطابق مشخصات توافق‌شده"]},
sourcing:{heading:"محصولات و آماده‌سازی سفارش",items:["پسته ایرانی به‌صورت خام و شور در سایزهای قابل سفارش","مغز دست‌شکن، دستگاه‌شکن، گندمی، لپه و کالک (مغز سبز) در گریدهای رنگی مختلف","بسته‌بندی فله، کیسه، کارتن و بسته‌بندی اختصاصی با برند مشتری (Private Label)"]},
export:{heading:"هماهنگی حمل و امور گمرکی",items:["آماده‌سازی سفارش بر اساس محصول، حجم و مقصد","هماهنگی حمل صادراتی و امور گمرکی از طریق شرکت حمل‌ونقل همکار","روش حمل، مدارک و شرایط تحویل بر اساس مقصد و توافق تجاری تعیین می‌شود"]},
contact:{heading:"اطلاعات تماس",items:["واتساپ: +98 930 029 9373","ایمیل: saeedpourali128@gmail.com","نشانی: کاشمر، کیلومتر ۳ جاده کاشمر به خلیل‌آباد، ایران"]}
},
en:{
about:{heading:"Sourcing model & supply capacity",items:["Independent business sourcing directly from farmers in Khorasan","Supply capacity of up to 100 metric tons per month for each of four main varieties: Fandoghi, Akbari, Ahmad Aghaei and Kaleh Ghouchi","Monthly and recurring supply programs can be discussed"]},
quality:{heading:"Testing & verifiable specifications",items:["Aflatoxin testing through Marja'an Khatam Laboratory in Tehran","Laboratory certificate can be provided to the buyer","Raw and roasted/salted pistachios can be graded by open-shell and closed-shell ratios against agreed specifications"]},
sourcing:{heading:"Products & order preparation",items:["Raw and roasted/salted in-shell pistachios in buyer-requested sizes","Hand-cracked, machine-cracked, Gandomi, split and Kalak (green) kernels in different color grades","Bulk sacks, bags, cartons and customer-branded Private Label packaging"]},
export:{heading:"Transport & customs coordination",items:["Orders prepared according to product, volume and destination","Export transport and customs formalities coordinated through a partner transport company","Transport method, documents and delivery terms depend on destination and commercial agreement"]},
contact:{heading:"Contact details",items:["WhatsApp: +98 930 029 9373","Email: saeedpourali128@gmail.com","Address: Kashmar, 3rd km of Kashmar–Khalilabad Road, Iran"]}
},
ar:{
about:{heading:"آلية التوريد والقدرة التوريدية",items:["نشاط تجاري مستقل مع التوريد المباشر من مزارعي منطقة خراسان","قدرة توريد تصل إلى 100 طن شهرياً لكل نوع من أربعة أصناف رئيسية: فندقي وأكبري وأحمد آقايي وکله قوچي","إمكانية تنسيق برامج توريد شهرية ومتكررة"]},
quality:{heading:"الفحوصات والمواصفات",items:["فحص الأفلاتوكسين لدى مختبر مرجعان خاتم في طهران","إمكانية تقديم شهادة الفحص للمشتري","إمكانية فرز الفستق النيء والمحمص/المملح حسب نسبة الحبات المفتوحة والمغلقة وفق المواصفات المتفق عليها"]},
sourcing:{heading:"المنتجات وتجهيز الطلب",items:["فستق بقشره نيء أو محمص/مملح وبالأحجام المطلوبة","لب مقشّر يدوياً أو آلياً، وغندمي، ومقسم، وكالاك (اللب الأخضر) بدرجات لونية مختلفة","أكياس سائبة وأكياس عادية وكراتين وتعبئة بعلامة العميل التجارية"]},
export:{heading:"تنسيق النقل والإجراءات الجمركية",items:["تجهيز الطلب وفق المنتج والكمية وبلد الوجهة","تنسيق النقل التصديري والإجراءات الجمركية عبر شركة نقل شريكة","تتحدد وسيلة النقل والمستندات وشروط التسليم وفق الوجهة والاتفاق التجاري"]},
contact:{heading:"بيانات الاتصال",items:["واتساب: +98 930 029 9373","البريد الإلكتروني: saeedpourali128@gmail.com","العنوان: كاشمر، الكيلومتر الثالث من طريق كاشمر إلى خليل آباد، إيران"]}
},
ru:{
about:{heading:"Модель закупки и объем поставок",items:["Независимый бизнес с прямыми закупками у фермеров региона Хорасан","До 100 тонн в месяц по каждому из четырех основных сортов: Фандоги, Акбари, Ахмад-Акаи и Калле-Гучи","Возможна организация регулярных ежемесячных поставок"]},
quality:{heading:"Испытания и подтверждаемые параметры",items:["Анализ на афлатоксин в лаборатории Marja'an Khatam в Тегеране","Лабораторный сертификат предоставляется покупателю","Сырье и жареные/соленые фисташки можно сортировать по доле раскрытых и закрытых орехов согласно согласованной спецификации"]},
sourcing:{heading:"Продукция и подготовка заказа",items:["Фисташки в скорлупе — сырые или жареные/соленые, в заказанных калибрах","Ядра ручного и машинного раскалывания, Gandomi, половинки и Kalak (зеленое ядро) в разных цветовых категориях","Мешки для оптовых партий, пакеты, картонные коробки и упаковка Private Label"]},
export:{heading:"Координация перевозки и таможни",items:["Подготовка заказа с учетом продукта, объема и страны назначения","Экспортная перевозка и таможенные формальности координируются через партнерскую транспортную компанию","Способ перевозки, документы и условия поставки зависят от страны назначения и коммерческого соглашения"]},
contact:{heading:"Контактная информация",items:["WhatsApp: +98 930 029 9373","Электронная почта: saeedpourali128@gmail.com","Адрес: Кашмар, 3-й км дороги Кашмар–Халил-Абад, Иран"]}
},
zh:{
about:{heading:"采购模式与供应能力",items:["独立经营，从呼罗珊地区农户直接采购","四个主要品种——Fandoghi、Akbari、Ahmad Aghaei 和 Kaleh Ghouchi——每个品种月供应能力最高可达100公吨","可协商每月及持续供货计划"]},
quality:{heading:"检测与可核验规格",items:["在德黑兰 Marja'an Khatam 实验室进行黄曲霉毒素检测","可向买方提供实验室检测证书","可按约定规格，根据开口率和闭口率对生果及烘烤/盐焗开心果进行分级"]},
sourcing:{heading:"产品与订单准备",items:["带壳开心果可提供生果或烘烤/盐焗产品，并按买方要求的粒度供应","手工开壳仁、机器开壳仁、Gandomi、半仁及 Kalak（绿色果仁），提供不同颜色等级","可提供散装袋、普通袋、纸箱及客户自有品牌（Private Label）包装"]},
export:{heading:"运输与海关协调",items:["根据产品、数量和目的地准备订单","通过合作运输公司协调出口运输及海关手续","运输方式、文件和交货条件根据目的地及商业协议确定"]},
contact:{heading:"联系方式",items:["WhatsApp：+98 930 029 9373","电子邮箱：saeedpourali128@gmail.com","地址：伊朗卡什马尔至哈利勒阿巴德公路第3公里，卡什马尔"]}
}
};

const corporateMetaTitles: Record<Language, Record<Section, string>> = {
  "fa": {
    "about": "درباره Peste Online | تأمین عمده پسته ایرانی",
    "quality": "کنترل کیفیت و آزمایش آفلاتوکسین پسته | Peste Online",
    "sourcing": "تأمین مستقیم پسته از خراسان | Peste Online",
    "export": "بسته‌بندی و هماهنگی صادرات پسته | Peste Online",
    "contact": "تماس و استعلام خرید عمده پسته ایرانی | Peste Online"
  },
  "en": {
    "about": "About Peste Online | Iranian Pistachio Supplier",
    "quality": "Pistachio Quality Control & Aflatoxin Test",
    "sourcing": "Iranian Pistachio Sourcing from Khorasan",
    "export": "Pistachio Export Packaging & Logistics",
    "contact": "Contact Peste Online | Wholesale Pistachios"
  },
  "ar": {
    "about": "من نحن | Peste Online لتوريد الفستق بالجملة",
    "quality": "مراقبة جودة الفستق وفحص الأفلاتوكسين",
    "sourcing": "توريد الفستق الإيراني مباشرة من خراسان",
    "export": "تعبئة الفستق الإيراني وتنسيق التصدير",
    "contact": "اتصل بـ Peste Online | توريد الفستق بالجملة"
  },
  "ru": {
    "about": "О Peste Online | Иранские фисташки оптом",
    "quality": "Контроль качества и анализ афлатоксина фисташек",
    "sourcing": "Поставки иранских фисташек из Хорасана",
    "export": "Упаковка и экспортная логистика фисташек",
    "contact": "Контакты Peste Online | Фисташки оптом"
  },
  "zh": {
    "about": "关于 Peste Online | 伊朗开心果批发供应",
    "quality": "伊朗开心果质量控制与黄曲霉毒素检测",
    "sourcing": "呼罗珊伊朗开心果直接采购",
    "export": "伊朗开心果出口包装与物流协调",
    "contact": "联系 Peste Online | 伊朗开心果批发"
  }
};

const corporateMetaDescriptions: Record<Language, Record<Section, string>> = {
  "fa": {
    "about": "تأمین‌کننده مستقل پسته ایرانی در کاشمر؛ خرید مستقیم از کشاورزان خراسان و برنامه تأمین عمده چهار رقم اصلی برای خریداران داخلی و بین‌المللی.",
    "quality": "بررسی نمونه، تعیین مشخصات محموله و هماهنگی آزمایش آفلاتوکسین در آزمایشگاه مرجعان خاتم تهران پیش از ارسال.",
    "sourcing": "خرید عمده پسته فندقی، اکبری، احمدآقایی و کله‌قوچی از کشاورزان خراسان، همراه با انتخاب سایز، گرید و آماده‌سازی سفارش.",
    "export": "بسته‌بندی فله، کیسه‌ای، کارتنی و اختصاصی با برند خریدار؛ آماده‌سازی سفارش و هماهنگی حمل و امور گمرکی صادرات.",
    "contact": "برای استعلام پسته و مغز پسته ایرانی از کاشمر، مشخصات محصول، مقدار، نوع بسته‌بندی و کشور مقصد را از طریق واتساپ یا ایمیل ارسال کنید."
  },
  "en": {
    "about": "Independent wholesale Iranian pistachio sourcing from Khorasan farmers, based in Kashmar, with recurring supply programs for international buyers.",
    "quality": "Review samples, confirm lot specifications and coordinate aflatoxin laboratory testing through Marja'an Khatam Laboratory in Tehran before dispatch.",
    "sourcing": "Direct farmer sourcing of Fandoghi, Akbari, Ahmad Aghaei and Kaleh Ghouchi, with buyer-defined grades, sizes and order preparation.",
    "export": "Bulk, bag, carton and buyer-branded private-label packaging, order preparation, transport and customs coordination for wholesale enquiries.",
    "contact": "Contact our Kashmar team for Iranian pistachios and kernels. Send your variety, grade, target quantity, packaging and destination for a wholesale enquiry."
  },
  "ar": {
    "about": "مورد مستقل للفستق الإيراني من خراسان، مقره كاشمر، مع شراء مباشر من المزارعين وتنسيق التوريد للمشترين.",
    "quality": "مراجعة العينات وتأكيد مواصفات الشحنة وتنسيق فحص الأفلاتوكسين مخبرياً لدى مختبر مرجعان خاتم في طهران قبل الإرسال.",
    "sourcing": "شراء مباشر بالجملة لأصناف فندقي وأكبري وأحمد آقايي وكله قوچي مع تحديد الأحجام والدرجات حسب طلب المشتري.",
    "export": "تعبئة بالجملة أو الأكياس أو الكراتين أو بعلامة المشتري، مع تجهيز الطلب وتنسيق النقل والإجراءات الجمركية.",
    "contact": "للاستفسار عن الفستق الإيراني ولبه، أرسل الصنف والدرجة والكمية والتعبئة وبلد الوجهة إلى فريقنا في كاشمر."
  },
  "ru": {
    "about": "Независимый поставщик иранских фисташек из Хорасана, Кашмар; прямые закупки у фермеров и оптовые поставки.",
    "quality": "Проверка образцов, согласование спецификации партии и организация лабораторного анализа афлатоксина до отгрузки.",
    "sourcing": "Прямые закупки Фандоги, Акбари, Ахмад-Акаи и Калле-Гучи у фермеров с подбором калибра и спецификации.",
    "export": "Оптовая упаковка в мешки, пакеты, коробки и под брендом покупателя; подготовка заказа и координация перевозки.",
    "contact": "Свяжитесь с командой в Кашмаре по вопросам оптовых поставок иранских фисташек и ядер; укажите сорт, объем и страну назначения."
  },
  "zh": {
    "about": "Peste Online 位于伊朗呼罗珊卡什马尔，直接向当地农户采购圆粒、阿克巴里、艾哈迈德阿盖伊和卡莱古奇开心果，并为国际批发买家协调样品、规格和持续供货计划。",
    "quality": "可按买方规格检查带壳开心果和果仁样品，确认粒度、开口率、颜色、破碎率及包装，并可协调发货前黄曲霉毒素实验室检测和提供对应批次证明，并按订单确认验收标准。",
    "sourcing": "直接从伊朗呼罗珊农户采购圆粒、阿克巴里、艾哈迈德阿盖伊和卡莱古奇开心果，按买方要求确认粒度、开口率、果仁类型、颜色等级和批次样品，并协调订单准备。",
    "export": "提供散装袋、不同净重袋装、纸箱和买方品牌包装，协助确认标签、原产地文件、目的国进口要求及出口运输和海关协调事项，并按订单逐项确认交货条件和样品验收。",
    "contact": "联系 Peste Online 咨询伊朗开心果和果仁批发供应。请提供品种、粒度或等级、采购数量、包装要求及目的港，以便核对具体批次和交付条件。"
  }
};

const corporateNotes: Record<Language, Record<Section, string>> = {
 fa: {
  about: "برای شروع همکاری، خریدار می‌تواند رقم و کاربرد محصول را مشخص کند و سپس سایز، حجم و معیارهای کیفی را ارسال کند. پس از بررسی درخواست، گزینه‌های قابل عرضه و امکان هماهنگی نمونه اعلام می‌شوند. نمونه تأییدشده مبنای مقایسه محموله خواهد بود و جزئیات بسته‌بندی، زمان‌بندی و شرایط تحویل پیش از ثبت سفارش در توافق تجاری درج می‌شوند.",
  quality: "در ارزیابی محموله بهتر است معیارهای قابل اندازه‌گیری مانند سایز، درصد خندانی، دهان‌بستگی، رطوبت، عیوب ظاهری و ویژگی‌های مغز جداگانه ثبت شوند. روش نمونه‌برداری و آزمایش موردنیاز نیز باید از ابتدا مشخص باشد. نتیجه آزمایش فقط درباره نمونه یا محموله‌ای معتبر است که واقعاً آزمایش شده و جایگزین توافق درباره مشخصات سفارش نمی‌شود.",
  sourcing: "برای استعلام دقیق، نوع پسته با پوست یا مغز پسته، رقم، سایز یا انس، نسبت خندانی، گرید رنگی، درصد شکستگی و مقدار موردنیاز را اعلام کنید. در صورت درخواست مغز، نوع دست‌شکن، دستگاه‌شکن، گندمی، لپه یا کالک را مشخص کنید. انتخاب محصول پس از مقایسه مشخصات درخواست با نمونه و محموله قابل عرضه انجام می‌شود.",
  export: "پیش از آماده‌سازی سفارش، وزن خالص هر بسته، جنس کیسه، ابعاد کارتن، نوع چیدمان، اطلاعات برچسب و نیاز به برند اختصاصی خریدار باید تأیید شوند. اسناد مبدأ، گواهی آزمایش و الزامات واردات کشور مقصد نیز باید با واردکننده بررسی شوند. شرایط تحویل و مسئولیت هر طرف در قرارداد ثبت می‌شود.",
  contact: "برای جلوگیری از رفت‌وبرگشت غیرضروری، در پیام نخست نام شرکت، کشور مقصد، محصول، سایز یا گرید، حجم تقریبی، نوع بسته‌بندی و زمان موردنیاز را بنویسید. اگر مشخصات فنی یا عکس نمونه مرجع دارید، ارسال آن به ارزیابی دقیق‌تر کمک می‌کند. موجودی و پیشنهاد تجاری پس از بررسی هر درخواست اعلام می‌شوند."
 },
 en: {
  about: "A practical enquiry starts with the buyer's application and destination market. The buyer can then share the variety, size grade, target quantity and quality criteria. Available options and sample arrangements are reviewed against that request. Once a reference sample is accepted, packaging, schedule, delivery terms and responsibilities can be documented before the purchase is confirmed.",
  quality: "A useful lot specification separates measurable criteria: size, open-shell and closed-shell ratios, moisture, visible defects and kernel characteristics. The sampling method and required laboratory tests should also be agreed in advance. A laboratory certificate applies to the sample or lot actually tested; it should not be treated as a blanket guarantee for other lots or future shipments.",
  sourcing: "For a precise quotation, identify in-shell pistachios or kernels, the variety, size or ounce grade, open-shell ratio, colour grade, breakage percentage and target volume. For kernels, specify hand-cracked, machine-cracked, Gandomi, split or green Kaalak types. Product selection is made by comparing the requested specification with a sample and the lot available for the order.",
  export: "Before an order is prepared, confirm net weight per pack, bag material, carton dimensions, pallet arrangement, label information and any buyer-brand requirements. Origin documents, laboratory certificates and destination import rules should be checked with the importer. Delivery terms, timing and each party's responsibilities belong in the written commercial agreement.",
  contact: "To reduce unnecessary follow-up, include your company name, destination country or port, product, size or grade, approximate volume, packaging preference and required timeline in the first message. A reference specification or sample photo can help clarify the request. Availability and a commercial offer are confirmed only after the details of the specific lot have been reviewed."
 },
 ar: {
  about: "لبدء التعاون، يمكن للمشتري تحديد استخدام المنتج وسوق الوجهة ثم إرسال الصنف والحجم والكمية ومعايير الجودة المطلوبة. تتم مراجعة الطلب وتحديد الخيارات المتاحة وإمكانية تنسيق عينة. وبعد اعتماد العينة، يتم الاتفاق كتابةً على التعبئة والجدول الزمني وشروط التسليم ومسؤوليات الطرفين قبل تأكيد الشراء.",
  quality: "من الأفضل فصل معايير تقييم الشحنة القابلة للقياس، مثل الحجم ونسبة الحبات المفتوحة والمغلقة والرطوبة والعيوب الظاهرة وخصائص اللب. كما يجب الاتفاق مسبقاً على طريقة أخذ العينات والفحوصات المخبرية المطلوبة. تنطبق شهادة المختبر على العينة أو الشحنة التي تم فحصها فعلياً، ولا تمثل ضماناً عاماً لشحنات أخرى.",
  sourcing: "للحصول على عرض دقيق، يرجى تحديد الفستق بقشره أو اللب، والصنف والحجم ونسبة التفتح ودرجة اللون ونسبة الكسر والكمية المطلوبة. وبالنسبة إلى اللب، يرجى توضيح ما إذا كان يدوياً أو آلياً أو غندمي أو مقسماً أو كالاك أخضر. تتم مطابقة الطلب مع العينة والشحنة المتاحة قبل اعتماد المنتج.",
  export: "قبل تجهيز الطلب، يجب تأكيد الوزن الصافي لكل عبوة ومادة الكيس وأبعاد الكرتون وطريقة الرص ومعلومات الملصق ومتطلبات العلامة التجارية للمشتري. كما ينبغي مراجعة مستندات المنشأ وشهادات المختبر وقواعد الاستيراد في بلد الوجهة مع المستورد. وتُثبت شروط التسليم والجدول الزمني ومسؤوليات الطرفين في الاتفاق التجاري.",
  contact: "لتسهيل الرد، يرجى ذكر اسم الشركة وبلد الوجهة أو الميناء والمنتج والحجم أو الدرجة والكمية التقريبية ونوع التعبئة والموعد المطلوب في الرسالة الأولى. ويمكن إرسال مواصفات مرجعية أو صورة للعينة لتوضيح الطلب. يتم تأكيد التوفر والعرض التجاري بعد مراجعة تفاصيل الشحنة المحددة."
 },
 ru: {
  about: "Для начала сотрудничества покупатель указывает назначение продукции и рынок поставки, затем сообщает сорт, калибр, объем и критерии качества. Запрос рассматривается, после чего можно обсудить доступные варианты и образец. После утверждения образца упаковка, график, условия поставки и обязанности сторон фиксируются до подтверждения заказа.",
  quality: "В спецификации партии следует отдельно указывать измеримые параметры: калибр, долю раскрытых и закрытых орехов, влажность, видимые дефекты и характеристики ядра. Метод отбора проб и необходимые лабораторные испытания согласуются заранее. Сертификат относится только к фактически проверенному образцу или партии и не является общей гарантией для других поставок.",
  sourcing: "Для точного запроса укажите фисташки в скорлупе или ядро, сорт, калибр или размер в унциях, долю раскрытых орехов, цветовую категорию, лом и необходимый объем. Для ядра уточните ручной или машинный раскол, Гандоми, половинки либо зеленое ядро Калак. Подбор выполняется путем сравнения запроса с образцом и доступной партией.",
  export: "До подготовки заказа необходимо подтвердить вес нетто каждой упаковки, материал мешка, размеры коробки, укладку на паллету, маркировку и требования к бренду покупателя. Документы о происхождении, лабораторные сертификаты и правила импорта проверяются с импортером. Условия поставки, сроки и обязанности сторон фиксируются в коммерческом договоре.",
  contact: "Чтобы ускорить ответ, в первом сообщении укажите компанию, страну или порт назначения, продукт, калибр или категорию, примерный объем, упаковку и желаемый срок поставки. При наличии отправьте спецификацию или фото эталонного образца. Наличие и коммерческое предложение подтверждаются после проверки параметров конкретной партии."
 },
 zh: {
  about: "买家可先说明最终用途和目标市场，再提供品种、粒度、采购数量及质量标准。我们会根据询价核对可供产品，并讨论样品安排。样品确认后，双方再书面确定包装、供货时间、交货条件和各自责任，然后确认订单。具体供应情况以实际批次核验结果为准。",
  quality: "建议将批次验收指标分别写清，包括粒度、开口率、闭口率、含水量、外观缺陷和果仁特征。双方还应提前约定取样方法及所需实验室检测项目。检测证明仅适用于实际检测的样品或批次，不能自动作为其他批次或未来订单的质量保证。",
  sourcing: "为便于准确报价，请说明带壳开心果或果仁、品种、粒度或盎司规格、开口率、颜色等级、碎仁比例和采购数量。果仁订单还应说明手工开壳、机器开壳、Gandomi、半仁或绿色 Kaalak 类型。产品选择需将买方规格与样品及可供批次进行核对。",
  export: "订单准备前应确认每包净重、袋材、纸箱尺寸、托盘码放、标签内容及买方品牌要求。原产地文件、实验室证明和目的国进口规定应与进口商核实。交货条件、时间安排及双方责任需要写入商业协议，运输路线和可行性则按每笔订单单独确认。",
  contact: "为便于及时回复，请在首次询价中提供公司名称、目的国家或港口、产品品种、粒度或等级、预计数量、包装要求和交货时间。如有产品规格表或参考样品照片，也可一并发送。我们会在核对具体批次后回复可供情况和商业报价。"
 }
};

const languages: { code: Language; label: string }[] = [
  { code: "fa", label: "فارسی" }, { code: "en", label: "English" },
  { code: "ar", label: "العربية" }, { code: "ru", label: "Русский" }, { code: "zh", label: "中文" },
];

const copy: Record<Language, Record<Section, PageCopy>> = {
  fa: {
    about: { label: "درباره مجموعه", title: "ارتباط مستقیم با مبدأ پسته ایرانی", intro: "Peste Online بستری برای معرفی تخصصی پسته و مغز پسته ایرانی و ارتباط با خریداران عمده و بین‌المللی است. تمرکز ما بر شناخت محصول، شفافیت مشخصات و هماهنگی دقیق سفارش است.", blocks: [
      { title: "شناخت محصول از مبدأ", text: "آشنایی با ارقام مختلف پسته ایرانی و ویژگی‌های هر محصول، به انتخاب دقیق‌تر متناسب با بازار مقصد کمک می‌کند." },
      { title: "ارتباط و تأمین", text: "درخواست خریدار بر اساس نوع پسته، سایز، ویژگی‌های کیفی و حجم موردنیاز بررسی و برای تأمین هماهنگ می‌شود." },
      { title: "همکاری شفاف", text: "مشخصات، نمونه، بسته‌بندی، شرایط تحویل و اسناد موردنیاز پیش از نهایی‌شدن هر سفارش با خریدار هماهنگ می‌شود." }
    ], cta: "درباره نیاز خریدتان گفتگو کنیم", products: "مشاهده محصولات", footer: "تأمین و تجارت عمده پسته ایرانی" },
    quality: { label: "کنترل کیفیت", title: "مشخصات روشن؛ تصمیم خرید مطمئن‌تر", intro: "کیفیت هر محموله باید بر اساس نمونه و معیارهای مورد توافق خریدار بررسی شود. مشخصات نهایی به نوع محصول، سایز، بازار مقصد و شرایط سفارش بستگی دارد.", blocks: [
      { title: "بررسی نمونه و ظاهر", text: "نمونه محصول از نظر یکنواختی، ظاهر، سایز و ویژگی‌های مورد توافق بررسی می‌شود." },
      { title: "شاخص‌های فنی", text: "درصد خندان و دهن‌بست، عیوب، رطوبت و ویژگی‌های مغز می‌توانند در مشخصات سفارش تعریف شوند؛ مقادیر باید برای هر محموله جداگانه تأیید شوند." },
      { title: "آزمایش و مستندات", text: "در صورت توافق، آزمایش آفلاتوکسین و سایر آزمون‌های موردنیاز از طریق آزمایشگاه انجام می‌شود و نتیجه مربوط به همان محموله ارائه خواهد شد." },
      { title: "تأیید پیش از ارسال", text: "نمونه، مشخصات نهایی، بسته‌بندی و مستندات پیش از آماده‌سازی و ارسال با خریدار هماهنگ می‌شوند." }
    ], cta: "درخواست بررسی مشخصات محصول", products: "مشاهده محصولات", footer: "کنترل کیفیت بر اساس نمونه و توافق سفارش" },
    sourcing: { label: "تأمین و آماده‌سازی", title: "از انتخاب محصول تا آماده‌سازی سفارش", intro: "فرآیند تأمین با شناخت نیاز خریدار آغاز می‌شود. نوع پسته، سایز، کیفیت، مقدار و کاربرد نهایی در انتخاب محصول و روش آماده‌سازی نقش دارند.", blocks: [
      { title: "تعریف نیاز خریدار", text: "رقم پسته، سایز یا انس، درصد خندان، ویژگی‌های کیفی، حجم و مقصد سفارش مشخص می‌شوند." },
      { title: "انتخاب و تطبیق محصول", text: "گزینه‌های قابل عرضه بر اساس مشخصات درخواستی بررسی می‌شوند و در صورت نیاز نمونه برای ارزیابی هماهنگ می‌شود." },
      { title: "سورتینگ و آماده‌سازی", text: "در صورت توافق، فرآیند جداسازی، درجه‌بندی و آماده‌سازی مطابق مشخصات ثبت‌شده سفارش هماهنگ می‌شود." },
      { title: "بسته‌بندی", text: "نوع بسته‌بندی، وزن خالص، شیوه چیدمان و برچسب‌گذاری بر اساس بازار مقصد و توافق طرفین تعیین می‌شود." }
    ], cta: "نیاز تأمین خود را ارسال کنید", products: "مشاهده محصولات", footer: "آماده‌سازی مطابق مشخصات توافق‌شده" },
    export: { label: "خدمات صادرات", title: "هماهنگی تجاری برای بازارهای بین‌المللی", intro: "برای هر درخواست صادراتی، مشخصات محصول، حجم، کشور مقصد، شرایط تحویل و الزامات اسنادی باید پیش از تأیید سفارش بررسی شوند.", blocks: [
      { title: "استعلام و مشخصات", text: "خریدار نوع محصول، سایز، مقدار، بسته‌بندی و مقصد را اعلام می‌کند تا امکان تأمین و شرایط تجاری بررسی شود." },
      { title: "نمونه و تأیید کیفیت", text: "در صورت نیاز، نمونه و معیارهای پذیرش پیش از توافق نهایی مشخص می‌شوند." },
      { title: "شرایط تجاری و تحویل", text: "قیمت، ارز معامله، شرایط تحویل، زمان‌بندی و مسئولیت‌های طرفین به‌صورت موردی مذاکره و در قرارداد ثبت می‌شوند." },
      { title: "اسناد و حمل", text: "مدارک مبدأ، گواهی‌ها، بسته‌بندی و روش حمل با توجه به مقصد و مقررات مربوط بررسی و هماهنگ می‌شوند." }
    ], cta: "درخواست همکاری صادراتی", products: "مشاهده محصولات", footer: "همکاری صادراتی بر اساس توافق و مقررات مقصد" },
    contact: { label: "تماس با ما", title: "درخواست خرید عمده یا همکاری تجاری دارید؟", intro: "برای دریافت اطلاعات محصول یا ثبت استعلام، نوع پسته، مقدار موردنیاز، مشخصات کیفی و کشور مقصد را برای ما ارسال کنید.", blocks: [
      { title: "واتساپ", text: "برای شروع سریع گفتگو و ارسال مشخصات سفارش، مستقیماً با ما در واتساپ ارتباط بگیرید." },
      { title: "اینستاگرام", text: "برای مشاهده محتوای تصویری و ویدئوهای فعالیت مجموعه، صفحه اینستاگرام Peste Online را دنبال کنید." },
      { title: "اطلاعات مفید برای استعلام", text: "نام شرکت، کشور مقصد، نوع محصول، سایز، مقدار، نوع بسته‌بندی و زمان موردنیاز را در پیام خود بنویسید." }
    ], cta: "ارسال پیام در واتساپ", products: "مشاهده محصولات", footer: "پاسخ‌گویی به درخواست‌های عمده و صادراتی" }
  },
  en: {
    about: { label: "About us", title: "A direct connection to Iranian pistachio supply", intro: "Peste Online presents Iranian pistachios and kernels to wholesale and international buyers. Our focus is product knowledge, clear specifications and practical order coordination.", blocks: [
      { title: "Product knowledge at origin", text: "Understanding Iranian varieties and their characteristics helps buyers select products for their target markets." },
      { title: "Sourcing coordination", text: "Each inquiry is reviewed according to variety, size, quality requirements and requested volume." },
      { title: "Clear cooperation", text: "Specifications, samples, packaging, delivery terms and required documents are discussed before an order is confirmed." }
    ], cta: "Discuss your purchasing needs", products: "Explore products", footer: "Iranian pistachio wholesale and trade" },
    quality: { label: "Quality control", title: "Clear specifications for informed purchasing", intro: "Each lot should be evaluated against a sample and buyer-agreed criteria. Final specifications depend on the product, size, destination market and order terms.", blocks: [
      { title: "Sample and visual review", text: "Samples can be reviewed for uniformity, appearance, size and agreed product characteristics." },
      { title: "Technical parameters", text: "Open-shell ratio, closed-shell ratio, defects, moisture and kernel characteristics may be defined in the purchase specification. Values must be confirmed for each lot." },
      { title: "Testing and documents", text: "When agreed, aflatoxin and other required tests can be arranged through a laboratory, with results linked to the relevant lot." },
      { title: "Pre-shipment confirmation", text: "Samples, final specifications, packaging and documents are coordinated with the buyer before dispatch." }
    ], cta: "Ask about product specifications", products: "Explore products", footer: "Quality review based on samples and agreed criteria" },
    sourcing: { label: "Sourcing & preparation", title: "From product selection to order preparation", intro: "Sourcing starts by understanding the buyer's requirements. Variety, size, quality, volume and end use guide product selection and preparation.", blocks: [
      { title: "Define requirements", text: "Variety, size or ounce, open-shell ratio, quality parameters, volume and destination are identified." },
      { title: "Product matching", text: "Available options are reviewed against the requested specification. Samples can be coordinated when required." },
      { title: "Sorting and preparation", text: "Sorting, grading and preparation can be coordinated according to the agreed order specification." },
      { title: "Packaging", text: "Packaging format, net weight, palletization and labeling are agreed according to destination-market needs." }
    ], cta: "Send your sourcing requirements", products: "Explore products", footer: "Preparation according to agreed specifications" },
    export: { label: "Export services", title: "Trade coordination for international markets", intro: "For each export inquiry, product specifications, volume, destination, delivery terms and documentation requirements should be reviewed before confirmation.", blocks: [
      { title: "Inquiry and specification", text: "The buyer shares product, size, quantity, packaging and destination so supply options and trade terms can be reviewed." },
      { title: "Sample and quality approval", text: "When needed, samples and acceptance criteria are agreed before order confirmation." },
      { title: "Commercial and delivery terms", text: "Price, transaction currency, delivery terms, schedule and responsibilities are negotiated case by case and recorded in the contract." },
      { title: "Documents and logistics", text: "Origin documents, certificates, packaging and transport are reviewed according to destination requirements and applicable regulations." }
    ], cta: "Discuss an export inquiry", products: "Explore products", footer: "Export cooperation subject to agreement and destination regulations" },
    contact: { label: "Contact", title: "Looking for wholesale supply or a trade partner?", intro: "Send us the product, target quantity, quality requirements and destination country to start an inquiry.", blocks: [
      { title: "WhatsApp", text: "Contact us directly on WhatsApp to start a conversation and share your order details." },
      { title: "Instagram", text: "Follow Peste Online for visual updates and videos about our products and activities." },
      { title: "Helpful inquiry details", text: "Include your company, destination, product, size, quantity, packaging and required timeline." }
    ], cta: "Send a WhatsApp message", products: "Explore products", footer: "Wholesale and export inquiries" }
  },
  ar: {
    about: { label: "من نحن", title: "صلة مباشرة بمصادر الفستق الإيراني", intro: "تقدم Peste Online الفستق الإيراني ولب الفستق للمشترين بالجملة والأسواق الدولية، مع التركيز على معرفة المنتج ووضوح المواصفات وتنسيق الطلبات.", blocks: [
      { title: "معرفة المنتج من المصدر", text: "يساعد فهم الأصناف الإيرانية وخصائصها المشتري على اختيار المنتج المناسب لسوقه." },
      { title: "تنسيق التوريد", text: "تتم مراجعة كل طلب وفق الصنف والحجم ومتطلبات الجودة والكمية المطلوبة." },
      { title: "تعاون واضح", text: "يتم الاتفاق على المواصفات والعينات والتعبئة وشروط التسليم والمستندات قبل تأكيد الطلب." }
    ], cta: "ناقش احتياجات الشراء", products: "استكشف المنتجات", footer: "توريد وتجارة الفستق الإيراني بالجملة" },
    quality: { label: "مراقبة الجودة", title: "مواصفات واضحة لاتخاذ قرار شراء أفضل", intro: "يجب تقييم كل شحنة وفق عينة ومعايير متفق عليها مع المشتري. وتعتمد المواصفات النهائية على المنتج والحجم وسوق الوجهة وشروط الطلب.", blocks: [
      { title: "فحص العينة والمظهر", text: "يمكن مراجعة العينات من حيث التجانس والمظهر والحجم والخصائص المتفق عليها." },
      { title: "المعايير الفنية", text: "يمكن تحديد نسبة التفتح والمغلق والعيوب والرطوبة وخصائص اللب ضمن مواصفات الشراء، مع تأكيد القيم لكل شحنة." },
      { title: "الفحوصات والمستندات", text: "عند الاتفاق، يمكن تنسيق فحص الأفلاتوكسين والفحوصات المطلوبة عبر مختبر وتقديم النتائج الخاصة بالشحنة." },
      { title: "التأكيد قبل الشحن", text: "يتم تنسيق العينات والمواصفات النهائية والتعبئة والمستندات مع المشتري قبل الإرسال." }
    ], cta: "استفسر عن مواصفات المنتج", products: "استكشف المنتجات", footer: "مراجعة الجودة وفق العينات والمعايير المتفق عليها" },
    sourcing: { label: "التوريد والتجهيز", title: "من اختيار المنتج إلى تجهيز الطلب", intro: "يبدأ التوريد بفهم متطلبات المشتري. ويساعد الصنف والحجم والجودة والكمية والاستخدام النهائي في تحديد المنتج وطريقة التجهيز.", blocks: [
      { title: "تحديد المتطلبات", text: "يتم تحديد الصنف والحجم ونسبة التفتح ومعايير الجودة والكمية والوجهة." },
      { title: "مطابقة المنتج", text: "تتم مراجعة الخيارات المتاحة وفق المواصفات المطلوبة ويمكن تنسيق عينة عند الحاجة." },
      { title: "الفرز والتجهيز", text: "يمكن تنسيق الفرز والتدريج والتجهيز وفق مواصفات الطلب المتفق عليها." },
      { title: "التعبئة", text: "يتم الاتفاق على نوع التعبئة والوزن الصافي وطريقة الرص والملصقات وفق متطلبات سوق الوجهة." }
    ], cta: "أرسل متطلبات التوريد", products: "استكشف المنتجات", footer: "التجهيز وفق المواصفات المتفق عليها" },
    export: { label: "خدمات التصدير", title: "تنسيق تجاري للأسواق الدولية", intro: "يجب مراجعة مواصفات المنتج والكمية والوجهة وشروط التسليم ومتطلبات المستندات قبل تأكيد أي طلب تصدير.", blocks: [
      { title: "الاستفسار والمواصفات", text: "يرسل المشتري نوع المنتج والحجم والكمية والتعبئة والوجهة لمراجعة خيارات التوريد والشروط." },
      { title: "العينة واعتماد الجودة", text: "عند الحاجة، يتم الاتفاق على العينات ومعايير القبول قبل تأكيد الطلب." },
      { title: "الشروط التجارية والتسليم", text: "يتم التفاوض على السعر والعملة وشروط التسليم والجدول والمسؤوليات لكل صفقة وتسجيلها في العقد." },
      { title: "المستندات والنقل", text: "تتم مراجعة مستندات المنشأ والشهادات والتعبئة والنقل وفق متطلبات الوجهة والأنظمة المعمول بها." }
    ], cta: "ناقش طلب التصدير", products: "استكشف المنتجات", footer: "التعاون التصديري وفق الاتفاق وأنظمة بلد الوجهة" },
    contact: { label: "اتصل بنا", title: "هل تبحث عن توريد بالجملة أو شريك تجاري؟", intro: "أرسل نوع المنتج والكمية المطلوبة ومتطلبات الجودة وبلد الوجهة لبدء الاستفسار.", blocks: [
      { title: "واتساب", text: "تواصل معنا مباشرة عبر واتساب لبدء المحادثة وإرسال تفاصيل الطلب." },
      { title: "إنستغرام", text: "تابع Peste Online لمشاهدة الصور ومقاطع الفيديو الخاصة بالمنتجات والأنشطة." },
      { title: "معلومات مفيدة للطلب", text: "يرجى ذكر اسم الشركة والوجهة والمنتج والحجم والكمية والتعبئة والموعد المطلوب." }
    ], cta: "إرسال رسالة عبر واتساب", products: "استكشف المنتجات", footer: "استفسارات الجملة والتصدير" }
  },
  ru: {
    about: { label: "О компании", title: "Прямой контакт с поставками иранских фисташек", intro: "Peste Online представляет иранские фисташки и ядра оптовым и международным покупателям. Мы уделяем внимание знанию продукта, точным спецификациям и координации заказа.", blocks: [
      { title: "Знание продукта у источника", text: "Понимание иранских сортов и их особенностей помогает выбрать продукцию для целевого рынка." },
      { title: "Координация поставок", text: "Каждый запрос рассматривается с учетом сорта, калибра, требований к качеству и объема." },
      { title: "Прозрачное сотрудничество", text: "Спецификации, образцы, упаковка, условия поставки и документы согласуются до подтверждения заказа." }
    ], cta: "Обсудить закупку", products: "Наша продукция", footer: "Оптовая торговля иранскими фисташками" },
    quality: { label: "Контроль качества", title: "Четкие спецификации для обоснованной закупки", intro: "Каждая партия оценивается по образцу и критериям, согласованным с покупателем. Итоговые параметры зависят от продукта, калибра, рынка назначения и условий заказа.", blocks: [
      { title: "Образец и внешний вид", text: "Образцы можно проверить на однородность, внешний вид, калибр и согласованные характеристики." },
      { title: "Технические параметры", text: "В спецификации могут быть указаны доля раскрытых и закрытых орехов, дефекты, влажность и характеристики ядра. Значения подтверждаются для каждой партии." },
      { title: "Испытания и документы", text: "По согласованию можно организовать анализ на афлатоксин и другие необходимые испытания в лаборатории с результатами по соответствующей партии." },
      { title: "Подтверждение перед отгрузкой", text: "Образцы, окончательные параметры, упаковка и документы согласуются с покупателем до отправки." }
    ], cta: "Уточнить характеристики", products: "Наша продукция", footer: "Контроль по образцам и согласованным критериям" },
    sourcing: { label: "Закупка и подготовка", title: "От выбора продукта до подготовки заказа", intro: "Закупка начинается с понимания требований покупателя. Сорт, калибр, качество, объем и назначение определяют выбор и подготовку продукции.", blocks: [
      { title: "Определение требований", text: "Уточняются сорт, калибр или унция, доля раскрытых орехов, параметры качества, объем и страна назначения." },
      { title: "Подбор продукции", text: "Доступные варианты сравниваются с запрошенной спецификацией. При необходимости согласуется образец." },
      { title: "Сортировка и подготовка", text: "Сортировка, калибровка и подготовка могут быть организованы согласно согласованной спецификации." },
      { title: "Упаковка", text: "Формат упаковки, вес нетто, паллетирование и маркировка согласуются с учетом рынка назначения." }
    ], cta: "Отправить требования к поставке", products: "Наша продукция", footer: "Подготовка по согласованной спецификации" },
    export: { label: "Экспортные услуги", title: "Торговая координация для международных рынков", intro: "Перед подтверждением экспортного заказа необходимо проверить спецификацию, объем, страну назначения, условия поставки и требования к документам.", blocks: [
      { title: "Запрос и спецификация", text: "Покупатель сообщает продукт, калибр, количество, упаковку и страну назначения для проверки поставки и условий." },
      { title: "Образец и согласование качества", text: "При необходимости образцы и критерии приемки согласуются до подтверждения заказа." },
      { title: "Коммерческие условия и поставка", text: "Цена, валюта сделки, условия поставки, график и ответственность сторон согласуются отдельно и фиксируются в контракте." },
      { title: "Документы и логистика", text: "Документы происхождения, сертификаты, упаковка и перевозка проверяются с учетом требований страны назначения и применимых правил." }
    ], cta: "Обсудить экспортный запрос", products: "Наша продукция", footer: "Экспортное сотрудничество по соглашению и правилам страны назначения" },
    contact: { label: "Контакты", title: "Ищете оптового поставщика или торгового партнера?", intro: "Отправьте название продукта, необходимое количество, требования к качеству и страну назначения, чтобы начать диалог.", blocks: [
      { title: "WhatsApp", text: "Свяжитесь с нами напрямую в WhatsApp и отправьте детали заказа." },
      { title: "Instagram", text: "Подписывайтесь на Peste Online, чтобы смотреть фотографии и видео продукции и нашей деятельности." },
      { title: "Данные для запроса", text: "Укажите компанию, страну назначения, продукт, калибр, количество, упаковку и желаемые сроки." }
    ], cta: "Написать в WhatsApp", products: "Наша продукция", footer: "Оптовые и экспортные запросы" }
  },
  zh: {
    about: { label: "关于我们", title: "连接伊朗开心果产地与全球买家", intro: "Peste Online 面向批发及国际买家介绍伊朗开心果和果仁，注重产品知识、规格透明和订单协调。", blocks: [
      { title: "了解产地产品", text: "了解伊朗不同品种及其特点，有助于买家根据目标市场选择产品。" },
      { title: "供应协调", text: "我们根据品种、规格、质量要求和采购数量评估每项询盘。" },
      { title: "清晰合作", text: "订单确认前，与买家沟通规格、样品、包装、交货条件及所需文件。" }
    ], cta: "沟通采购需求", products: "查看产品", footer: "伊朗开心果批发与贸易" },
    quality: { label: "质量控制", title: "规格清晰，采购决策更有依据", intro: "每批产品应依据样品和买卖双方认可的标准进行评估。最终规格取决于产品、粒度、目的市场和订单条件。", blocks: [
      { title: "样品与外观检查", text: "可根据均匀度、外观、粒度及双方约定的产品特征检查样品。" },
      { title: "技术指标", text: "采购规格可包括开口率、闭口率、缺陷、含水量和果仁特征，具体数值需按每批货物确认。" },
      { title: "检测与文件", text: "经双方约定，可通过实验室安排黄曲霉毒素及其他所需检测，并提供对应批次的结果。" },
      { title: "发货前确认", text: "发货前与买家确认样品、最终规格、包装和相关文件。" }
    ], cta: "咨询产品规格", products: "查看产品", footer: "依据样品和约定标准进行质量审核" },
    sourcing: { label: "采购与加工准备", title: "从产品选择到订单准备", intro: "供应流程始于了解买方需求。品种、粒度、质量、数量和最终用途共同决定产品选择与准备方式。", blocks: [
      { title: "明确采购需求", text: "确认品种、粒度或盎司、开口率、质量指标、数量和目的地。" },
      { title: "匹配产品", text: "根据所需规格评估可供选择的产品，必要时可协调提供样品。" },
      { title: "分选与准备", text: "可根据双方确认的订单规格协调分选、分级和加工准备。" },
      { title: "包装", text: "根据目的市场要求协商包装形式、净重、托盘方式和标签。" }
    ], cta: "提交采购需求", products: "查看产品", footer: "按照双方确认的规格准备产品" },
    export: { label: "出口服务", title: "面向国际市场的贸易协调", intro: "确认出口订单前，应核对产品规格、数量、目的地、交货条件和文件要求。", blocks: [
      { title: "询盘与规格", text: "买方提供产品、粒度、数量、包装和目的地，以便评估供应方案及贸易条件。" },
      { title: "样品与质量确认", text: "如有需要，在确认订单前约定样品和验收标准。" },
      { title: "商务与交货条件", text: "价格、交易货币、交货条件、时间安排及双方责任逐单协商并写入合同。" },
      { title: "文件与物流", text: "根据目的地要求及适用法规审核原产地文件、证书、包装和运输方式。" }
    ], cta: "咨询出口合作", products: "查看产品", footer: "出口合作以双方约定及目的地法规为准" },
    contact: { label: "联系我们", title: "寻找批发供应商或贸易合作伙伴？", intro: "请发送产品名称、采购数量、质量要求和目的地国家，以便开始沟通。", blocks: [
      { title: "WhatsApp", text: "通过 WhatsApp 直接联系我们并发送订单信息。" },
      { title: "Instagram", text: "关注 Peste Online，查看产品及业务活动的图片和视频。" },
      { title: "询盘信息", text: "请提供公司、目的地、产品、粒度、数量、包装和期望交货时间。" }
    ], cta: "发送 WhatsApp 消息", products: "查看产品", footer: "批发与出口业务咨询" }
  }
};

const sectionOrder: Section[] = ["about", "quality", "sourcing", "export", "contact"];
const icons = [Leaf, Microscope, Boxes, Truck];

export default function CorporatePage({ language, section }: { language: Language; section: Section }) {
  const fallback = copy[language][section];
  const [publishedCopy, setPublishedCopy] = useState<PageCopy | null>(null);
  useEffect(() => {
    let active = true;
    setPublishedCopy(null);
    supabase.from("site_content")
      .select("title,intro,blocks,cta,products_label,footer_text,hero_image_url,gallery_urls,video_url")
      .eq("page_key", section).eq("language_code", language).eq("is_published", true)
      .maybeSingle()
      .then(({ data }) => {
        if (!active || !data) return;
        const blocks = Array.isArray(data.blocks) ? data.blocks as Block[] : [];
        setPublishedCopy({
          label: fallback.label,
          title: data.title || fallback.title,
          intro: data.intro || fallback.intro,
          blocks: blocks.length ? blocks : fallback.blocks,
          cta: data.cta || fallback.cta,
          products: data.products_label || fallback.products,
          footer: data.footer_text || fallback.footer,
          heroImage: data.hero_image_url || undefined,
          gallery: Array.isArray(data.gallery_urls) ? data.gallery_urls : [],
          video: data.video_url || undefined,
        });
      });
    return () => { active = false; };
  }, [fallback, language, section]);
  const t = publishedCopy || fallback;
  const gallery = t.gallery?.length ? t.gallery : section === "about" ? [media.portrait, media.akbari, media.shell1, media.shell2] : section === "quality" ? [media.lab, media.kernel1, media.kernel2] : section === "sourcing" ? [media.shell1, media.akbari, media.shell2] : section === "export" ? [media.shell2, media.kernel1, media.akbari] : [media.akbari, media.kernel1];
  const heroImage = t.heroImage || (section === "quality" ? media.lab : section === "about" ? media.akbari : media.shell1);
  const rtl = language === "fa" || language === "ar";
  const prefix = language === "fa" ? "" : `/${language}`;
    const labels = copy[language];
  useEffect(() => {
    document.title = corporateMetaTitles[language][section];
    document.documentElement.lang = language;
    document.documentElement.dir = rtl ? "rtl" : "ltr";
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute("content", corporateMetaDescriptions[language][section]);
    if (!meta.parentElement) document.head.appendChild(meta);
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) { canonical = document.createElement("link"); canonical.rel = "canonical"; document.head.appendChild(canonical); }
    const canonicalPath = `${prefix}/${paths[section]}/`;
    canonical.href = `${SITE_URL}${canonicalPath}`;
    const setMeta = (attribute: "name" | "property", key: string, value: string) => {
      let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
      if (!tag) { tag = document.createElement("meta"); tag.setAttribute(attribute, key); document.head.appendChild(tag); }
      tag.content = value;
    };
    setMeta("property", "og:title", `${t.title} | Peste Online`);
    setMeta("property", "og:description", t.intro);
    setMeta("property", "og:url", `${SITE_URL}${canonicalPath}`);
    setMeta("property", "og:type", "website");
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", `${t.title} | Peste Online`);
    setMeta("name", "twitter:description", t.intro);
    document.querySelectorAll('link[data-corporate-hreflang="true"]').forEach((item) => item.remove());
    (["fa", "en", "ar", "ru", "zh"] as const).forEach((code) => {
      const link = document.createElement("link"); link.rel = "alternate"; link.hreflang = code;
      link.href = `${SITE_URL}${code === "fa" ? "" : `/${code}`}/${paths[section]}/`;
      link.dataset.corporateHreflang = "true"; document.head.appendChild(link);
    });
    const fallback = document.createElement("link"); fallback.rel = "alternate"; fallback.hreflang = "x-default";
    fallback.href = `${SITE_URL}/${paths[section]}/`; fallback.dataset.corporateHreflang = "true"; document.head.appendChild(fallback);
    return () => { document.querySelectorAll('link[data-corporate-hreflang="true"]').forEach((item) => item.remove()); document.documentElement.lang = "fa"; document.documentElement.dir = "rtl"; };
  }, [language, prefix, rtl, section, t]);
  const message = encodeURIComponent(`Peste Online inquiry\nTopic: ${t.label}\nPlease share more information.`);
  return <main dir={rtl ? "rtl" : "ltr"} className="min-h-screen bg-[#f7faf7] text-[#173c2c]">
    <div className="border-b border-[#e1eae3] bg-white"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs text-[#52695b]">
      <Link to={prefix || "/"} className="font-black tracking-wide text-[#174d39]">PESTE<span className="text-[#176341]">ONLINE</span></Link>
      <div className="flex flex-wrap items-center gap-2">{languages.map((item) => <Link key={item.code} to={item.code === "fa" ? `/${paths[section]}` : `/${item.code}/${paths[section]}`} className={`rounded-full px-3 py-1.5 ${item.code === language ? "bg-[#174d39] text-white" : "bg-[#eef4ef] hover:bg-[#dfece2]"}`}>{item.label}</Link>)}</div>
    </div></div>
    <header className="sticky top-0 z-30 border-b border-[#e1eae3] bg-white/90 backdrop-blur"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4">
      <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[#405d4c]">{sectionOrder.map((key) => <Link key={key} to={`${prefix}/${paths[key]}`} className={key === section ? "font-black text-[#176341]" : "hover:text-[#176341]"}>{labels[key].label}</Link>)}</nav>
      <Link to={prefix || "/"} className="text-xs font-bold text-[#176341]">{t.products} <ArrowLeft className="inline" size={14}/></Link>
    </div></header>
    <section className="relative isolate overflow-hidden bg-[#12271d] px-4 py-20 text-white md:py-28">
      <img src={heroImage} alt="" aria-hidden="true" width={1600} height={900} className="absolute inset-0 -z-20 h-full w-full object-cover opacity-25"/><div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#12271d]/95 via-[#12271d]/85 to-[#12271d]/65"/>
      <div className="absolute -left-24 -top-32 h-96 w-96 rounded-full border border-[#d7b86e]/20"/><div className="absolute -left-10 -top-16 h-64 w-64 rounded-full border border-[#d7b86e]/15"/>
      <div className="relative mx-auto max-w-7xl"><p className="text-xs font-black tracking-[.25em] text-[#a8d1b3]">{t.label.toUpperCase()} · PESTE ONLINE</p><h1 className="mt-6 max-w-4xl text-4xl font-black leading-tight md:text-6xl">{t.title}</h1><p className="mt-7 max-w-3xl text-base leading-9 text-white/70 md:text-lg">{t.intro}</p>
        <div className="mt-9 flex flex-wrap gap-3"><a href={`${whatsapp}?text=${message}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-3 rounded-full bg-[#a8d1b3] px-7 py-4 font-black text-[#143b2a]">{t.cta}<MessageCircle size={18}/></a><Link to={`${prefix || ""}/shop`} className="inline-flex items-center gap-3 rounded-full border border-white/25 px-7 py-4 font-bold text-white">{t.products}<ArrowUpRight size={17}/></Link></div>
      </div>
    </section>
    <section className="mx-auto max-w-7xl px-4 py-16 md:py-24"><div className="grid gap-5 md:grid-cols-2">{t.blocks.map((block, index) => { const Icon = icons[index % icons.length]; return <article key={block.title} className="rounded-3xl border border-[#e0eae3] bg-white p-7 shadow-[0_8px_28px_rgba(16,54,36,.045)] md:p-9"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#edf5ef] text-[#176341]"><Icon size={23}/></span><h2 className="mt-6 text-xl font-black">{block.title}</h2><p className="mt-4 text-sm leading-8 text-[#52675b]">{block.text}</p></article>; })}</div></section>
    <section className="mx-auto max-w-7xl px-4 pb-16"><div className="rounded-3xl border border-[#dce8de] bg-white p-7 md:p-10"><p className="text-xs font-black tracking-[.18em] text-[#176341]">PESTE ONLINE · BUSINESS DETAILS</p><h2 className="mt-3 text-2xl font-black">{operationalDetails[language][section].heading}</h2><ul className="mt-6 grid gap-3 md:grid-cols-2">{operationalDetails[language][section].items.map((item) => <li key={item} className="flex gap-3 text-sm leading-8 text-[#52675b]"><span className="mt-3 h-2 w-2 shrink-0 rounded-full bg-[#a8c8a9]"/><span>{item}</span></li>)}</ul><p className="mt-6 border-t border-[#e7eee8] pt-5 text-sm leading-8 text-[#52675b]">{corporateNotes[language][section]}</p></div></section>
    {section === "about" && gallery[0] && <section className="mx-auto max-w-7xl px-4 pb-16">
      <div className="grid items-center gap-8 overflow-hidden rounded-[2rem] border border-[#e0eae3] bg-white p-6 shadow-[0_8px_28px_rgba(16,54,36,.045)] md:grid-cols-[280px_1fr] md:p-9">
        <img src={gallery[0]} alt="Saeed Pourali, Founder and Managing Director of Peste Online" width={600} height={750} loading="lazy" className="aspect-[4/5] w-full rounded-2xl object-cover object-top"/>
        <div>
          <p className="text-xs font-black tracking-[.2em] text-[#176341]">FOUNDER & MANAGING DIRECTOR</p>
          <h2 className="mt-3 text-3xl font-black">Saeed Pourali</h2>
          <p className="mt-4 text-sm leading-8 text-[#52675b]">{language === "fa" ? "سعید پورعلی، مدیر Peste Online، در زمینه تأمین و تجارت پسته ایرانی فعالیت می‌کند. تأمین مجموعه مستقیماً از کشاورزان منطقه خراسان انجام می‌شود و ظرفیت تأمین هر یک از چهار رقم اصلی تا ۱۰۰ تن در ماه است." : language === "ar" ? "سعيد بورعلي، مدير Peste Online، يعمل في مجال توريد وتجارة الفستق الإيراني. يتم التوريد مباشرة من مزارعي منطقة خراسان، وتصل القدرة التوريدية إلى 100 طن شهريًا لكل صنف من الأصناف الأربعة الرئيسية." : language === "ru" ? "Саид Пурали, руководитель Peste Online, занимается поставками и торговлей иранскими фисташками. Продукция закупается напрямую у фермеров региона Хорасан; мощность поставок каждого из четырех основных сортов — до 100 тонн в месяц." : language === "zh" ? "Saeed Pourali 是 Peste Online 负责人。该独立企业直接从呼罗珊地区农户采购伊朗开心果，四个主要品种的每个品种月供应能力最高可达100公吨。" : "Saeed Pourali leads Peste Online, an independent Iranian pistachio sourcing and trading business. Products are sourced directly from farmers in Khorasan, with supply capacity of up to 100 metric tons per month for each of the four main varieties."}</p>
          <div className="mt-5 flex flex-wrap gap-3 text-xs font-bold text-[#176341]"><span className="rounded-full bg-[#edf5ef] px-4 py-2">Kashmar, Iran</span><span className="rounded-full bg-[#edf5ef] px-4 py-2">Up to 100 MT / variety / month</span></div>
        </div>
      </div>
    </section>}
    {t.video && <section className="mx-auto max-w-5xl px-4 pb-16"><div className="overflow-hidden rounded-3xl border border-[#e0eae3] bg-black shadow-lg"><video src={t.video} controls playsInline preload="metadata" className="max-h-[560px] w-full"/></div></section>}
    {gallery.length > 0 && <section className="mx-auto max-w-7xl px-4 pb-16"><div className="mb-6"><p className="text-xs font-black tracking-widest text-[#176341]">PESTE ONLINE · GALLERY</p><h2 className="mt-2 text-2xl font-black">{t.label}</h2></div><div className="grid grid-cols-2 gap-4 md:grid-cols-3">{(section === "about" ? gallery.slice(1) : gallery).map((url, index) => <img key={url} src={url} alt={`${t.label} ${index + 1}`} width={800} height={600} loading="lazy" className="h-52 w-full rounded-2xl object-cover md:h-64"/> )}</div></section>}
    <section className="mx-auto max-w-7xl px-4 pb-16"><div className="flex flex-col items-start justify-between gap-6 rounded-[2rem] bg-[#eaf3ec] p-8 md:flex-row md:items-center md:p-12"><div><p className="text-xs font-black tracking-widest text-[#176341]">PESTE ONLINE · WHOLESALE</p><h2 className="mt-3 text-2xl font-black">{t.cta}</h2><p className="mt-3 max-w-2xl text-sm leading-7 text-[#52675b]">{t.intro}</p></div><a href={`${whatsapp}?text=${message}`} target="_blank" rel="noreferrer" className="inline-flex shrink-0 items-center gap-3 rounded-full bg-[#176341] px-7 py-4 text-sm font-black text-white"><MessageCircle size={18}/>{t.cta}</a></div></section>
    <footer className="border-t border-[#e0eae3] bg-white px-4 py-9"><div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 text-xs text-[#53675b]"><div><p className="text-lg font-black text-[#174d39]">PESTE<span className="text-[#176341]">ONLINE</span></p><p className="mt-2">{t.footer}</p></div><div className="flex gap-5"><a href={whatsapp} target="_blank" rel="noreferrer">WhatsApp</a><a href={instagram} target="_blank" rel="noreferrer">Instagram</a><Link to={prefix || "/"}>{t.products}</Link></div></div></footer>
  </main>;
}
