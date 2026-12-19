export interface NewsArticle {
  id: number;
  title: string;
  summary: string;
  content: string;
  category: string;
  date: string;
  source: string;
  slug: string;
  relatedTypes: string[];
  imageQuery: string;
}

export const allNewsArticles: NewsArticle[] = [
  {
    id: 2,
    title: "صادرات پسته ایران به اروپا؛ فرصت‌های بازار و الزامات ورود",
    summary: "نگاهی به بازارهای اروپایی، الزامات کیفی و مسیرهای توسعه صادرات پسته ایرانی.",
    content: "بازار اروپا برای عرضه پسته ایرانی فرصت‌هایی در بخش خرده‌فروشی، صنایع غذایی و محصولات ممتاز ایجاد می‌کند. ورود پایدار به این بازار نیازمند شناخت الزامات واردات، استانداردهای ایمنی غذایی، ردیابی محموله و ارائه مستندات کیفی است.\n\nانتخاب رقم مناسب، یکنواختی محصول، بسته‌بندی متناسب با بازار مقصد و همکاری با واردکنندگان معتبر از عوامل مهم توسعه همکاری هستند.\n\nتأمین‌کننده باید پیش از ارسال، مشخصات فنی محصول و مدارک موردنیاز خریدار را به‌صورت شفاف هماهنگ کند.",
    category: "صادرات",
    date: "۲۲ خرداد ۱۴۰۵",
    source: "تحریریه PesteOnline",
    slug: "saderat-peste-iran-be-orupa-12-darsad-roshd",
    relatedTypes: ["akbari", "kaleh-ghouchi"],
    imageQuery: "Iranian pistachios in export packaging on shipping pallets, industrial warehouse setting with natural light, professional logistics photography",
  },
  {
    id: 3,
    title: "از باغ تا برداشت؛ عوامل مؤثر بر کیفیت محصول پسته",
    summary: "مروری بر نقش شرایط باغ، مدیریت آبیاری، تغذیه و زمان برداشت در کیفیت پسته.",
    content: "کیفیت پسته از باغ آغاز می‌شود. مدیریت صحیح آبیاری و تغذیه، کنترل آفات، پایش سلامت درختان و انتخاب زمان مناسب برداشت می‌توانند بر ظاهر، طعم و سلامت محصول اثر بگذارند.\n\nپس از برداشت نیز سرعت انتقال محصول، جداسازی، خشک‌کردن اصولی و نگهداری در شرایط کنترل‌شده اهمیت زیادی دارد.\n\nثبت اطلاعات هر مرحله به تولیدکننده و تأمین‌کننده کمک می‌کند تا کیفیت محصول را بهتر ارزیابی و برای بازار هدف آماده کند.",
    category: "تولید",
    date: "۲۱ خرداد ۱۴۰۵",
    source: "تحریریه PesteOnline",
    slug: "pishbini-tolid-300-hezar-ton-peste",
    relatedTypes: ["akbari", "ahmad-aghaei", "fandoghi"],
    imageQuery: "Iranian pistachio orchard in Kerman province at golden hour, rows of mature pistachio trees with clusters of ripening nuts, documentary agricultural photography",
  },
  {
    id: 7,
    title: "پسته احمدآقایی در بازارهای آسیایی؛ کاربردها و سلیقه مصرف‌کنندگان",
    summary: "آشنایی با کاربرد پسته احمدآقایی در آجیل، شیرینی‌های سنتی و صنایع غذایی بازارهای آسیایی.",
    content: "پسته احمدآقایی به دلیل فرم کشیده و ظاهر روشن در بازارهای مختلف شناخته می‌شود. این رقم می‌تواند برای بسته‌بندی آجیل، مصرف مستقیم و برخی کاربردهای صنایع غذایی مورد توجه قرار گیرد.\n\nشناخت سلیقه مصرف‌کننده، نوع فرآوری، درجه‌بندی و شیوه بسته‌بندی در انتخاب محصول برای هر بازار اهمیت دارد.\n\nبرای خرید عمده یا صادراتی، بهتر است مشخصات فنی، نمونه محصول و شرایط بسته‌بندی پیش از نهایی‌کردن سفارش بررسی شود.",
    category: "صادرات",
    date: "۱۷ خرداد ۱۴۰۵",
    source: "تحریریه PesteOnline",
    slug: "hend-bozorgtarin-kharidar-peste-ahmad-aghaei",
    relatedTypes: ["ahmad-aghaei"],
    imageQuery: "Premium Ahmad Aghaei Iranian pistachios displayed in a refined food retail setting, international nut trade photography",
  },
  {
    id: 8,
    title: "فناوری‌های نوین در فرآوری و سورتینگ پسته",
    summary: "چگونه تجهیزات جداسازی و کنترل کیفیت به یکنواختی و آماده‌سازی بهتر محصول کمک می‌کنند.",
    content: "فرآوری اصولی پسته شامل دریافت محصول، جداسازی اولیه، خشک‌کردن، پاک‌سازی، سورتینگ و بسته‌بندی است. استفاده از تجهیزات مناسب می‌تواند دقت جداسازی و یکنواختی محصول نهایی را افزایش دهد.\n\nدر خطوط مدرن، فناوری‌های نوری و سامانه‌های کنترل کیفیت برای شناسایی تفاوت‌های رنگ، اندازه و برخی عیوب ظاهری به کار می‌روند.\n\nانتخاب فرآیند باید با نوع محصول، استاندارد بازار مقصد و مشخصات سفارش هماهنگ باشد.",
    category: "صنعت",
    date: "۱۶ خرداد ۱۴۰۵",
    source: "تحریریه PesteOnline",
    slug: "technology-jadid-faravari-peste-rafsanjan",
    relatedTypes: ["akbari", "kaleh-ghouchi"],
    imageQuery: "Modern pistachio processing facility interior with optical sorting machines, clean food processing environment and conveyor belts of pistachios",
  },
  {
    id: 10,
    title: "صادرات پسته ایران به چین؛ شناخت بازار و انتخاب محصول",
    summary: "نکاتی درباره انتخاب رقم، بسته‌بندی و آماده‌سازی اسناد برای همکاری با واردکنندگان چینی.",
    content: "بازار چین برای پسته ایرانی فرصت همکاری در بخش آجیل، خرده‌فروشی و صنایع غذایی دارد. انتخاب رقم مناسب باید بر اساس کاربرد محصول، مشخصات مورد انتظار واردکننده و سلیقه مصرف‌کننده انجام شود.\n\nپیش از ارسال محموله، هماهنگی درباره کشور مبدأ، الزامات بهداشتی، مدارک گمرکی، نوع بسته‌بندی و روش کنترل کیفیت ضروری است.\n\nارائه نمونه و مشخصات فنی دقیق، فرآیند ارزیابی تأمین‌کننده را برای خریدار ساده‌تر می‌کند.",
    category: "صادرات",
    date: "۱۴ خرداد ۱۴۰۵",
    source: "تحریریه PesteOnline",
    slug: "saderat-peste-iran-be-chin-18-darsad-roshd",
    relatedTypes: ["ahmad-aghaei", "fandoghi"],
    imageQuery: "Modern Asian wholesale food market with Iranian pistachio products, international trade and nut import photography",
  },
];

export const newsCategories = [
  { key: "all", label: "همه مقالات" },
  { key: "صادرات", label: "صادرات" },
  { key: "تولید", label: "تولید و باغداری" },
  { key: "صنعت", label: "فرآوری و صنعت" },
];
