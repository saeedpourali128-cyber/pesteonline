import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { structuredDataScript } from "@/components/feature/StructuredData";
import { optimizedImageUrl, optimizedImageSrcSet } from "@/lib/optimizedImage";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpLeft,
  BadgeCheck,
  Boxes,
  Globe2,
  Instagram,
  Leaf,
  MessageCircle,
  MapPin,
  Menu,
  X,
  Microscope,
  PackageCheck,
  Truck,
} from "lucide-react";

const whatsapp = "https://wa.me/989300299373";
const instagram = "https://instagram.com/saeedpourali10";

const media = {
  portrait: "/images/optimized/saeed-pourali.webp",
  lab: "/images/optimized/laboratory.webp",
  shell1: "/images/optimized/in-shell-pistachio-01.webp",
  shell2: "/images/optimized/in-shell-pistachio-02.webp",
  kernel1: "/images/optimized/kernel-bowl-01.webp",
  kernel2: "/images/optimized/kernel-bowl-02.webp",
  akbari: "/images/optimized/akbari-pistachio.webp",
};

type HomeCatalogProduct = {
  id?: string;
  slug: string;
  name: string;
  category: string;
  short_description: string;
  cover_image: string | null;
  gallery_urls: string[];
};

const fallbackProducts: HomeCatalogProduct[] = [
  { slug: "akbari", name: "پسته اکبری", category: "akbari", short_description: "دانه‌های کشیده و درشت برای بازارهای ممتاز", cover_image: media.akbari, gallery_urls: [] },
  { slug: "ahmad-aghaei", name: "پسته احمدآقایی", category: "ahmad-aghaei", short_description: "ظاهر کشیده و روشن با درجات قابل عرضه متنوع", cover_image: media.shell1, gallery_urls: [media.shell2] },
  { slug: "fandoghi", name: "پسته فندقی", category: "fandoghi", short_description: "گزینه‌ای پرکاربرد برای سفارش‌های عمده", cover_image: "/images/optimized/fandoghi.webp", gallery_urls: [media.shell1] },
  { slug: "kaleh-ghouchi", name: "پسته کله‌قوچی", category: "kaleh-ghouchi", short_description: "دانه‌های درشت و گرد با سایزبندی متنوع", cover_image: media.shell2, gallery_urls: [media.shell1] },
  { slug: "badami-pistachio", name: "پسته بادامی", category: "badami", short_description: "فرم کشیده برای مصارف و بازارهای گوناگون", cover_image: media.shell1, gallery_urls: [media.shell2] },
  { slug: "pistachio-kernels", name: "مغز پسته", category: "pistachio-kernels", short_description: "برای صنایع غذایی و فرآوری", cover_image: media.kernel1, gallery_urls: [media.kernel2] },
];

const englishCategoryNames: Record<string, string> = {
  akbari: "AKBARI",
  "ahmad-aghaei": "AHMAD AGHAEI",
  fandoghi: "FANDOGHI",
  "kaleh-ghouchi": "KALEH GHOUCHI",
  badami: "BADAMI",
  "pistachio-kernels": "PISTACHIO KERNELS",
  other: "PISTACHIO PRODUCTS",
};

const categoryFallbackImage = (category: string) => {
  if (category === "akbari") return media.akbari;
  if (category === "pistachio-kernels") return media.kernel1;
  if (category === "fandoghi") return "/images/optimized/fandoghi.webp";
  return media.shell1;
};

const services = [
  { icon: Leaf, number: "01", title: "تأمین از مبدأ", text: "تأمین مستقیم از کشاورزان خراسان؛ چهار رقم اصلی با ظرفیت تا ۱۰۰ تن در ماه برای هر رقم و امکان برنامه تأمین مستمر." },
  { icon: Microscope, number: "02", title: "کنترل و بررسی کیفیت", text: "تفکیک پسته خام و شور بر اساس درصد خندانی و دهان‌بستگی؛ آزمایش آفلاتوکسین در آزمایشگاه مرجعان خاتم تهران و ارائه گواهی به خریدار." },
  { icon: PackageCheck, number: "03", title: "آماده‌سازی و بسته‌بندی", text: "پسته خام و شور، پنج نوع مغز پسته، بسته‌بندی فله و کارتنی و بسته‌بندی اختصاصی با برند خریدار (Private Label)." },
  { icon: Truck, number: "04", title: "هماهنگی صادرات", text: "هماهنگی حمل صادراتی و امور گمرکی از طریق شرکت حمل‌ونقل همکار، متناسب با مقصد و توافق سفارش." },
];

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [heroSlide, setHeroSlide] = useState(0);
  const [catalogProducts, setCatalogProducts] = useState<HomeCatalogProduct[]>(fallbackProducts);
  const [uploadedBanners, setUploadedBanners] = useState<Array<{ id: string; url: string; name: string }>>([]);

  useEffect(() => {
    const title = "تأمین عمده پسته ایرانی و صادرات | Peste Online";
    const description = "تأمین عمده پسته اکبری، احمدآقایی، فندقی و مغز پسته از کاشمر ایران؛ بررسی نمونه، مشخصات فنی، سورتینگ، بسته‌بندی و هماهنگی صادرات.";
    document.title = title;
    document.documentElement.lang = "fa";
    document.documentElement.dir = "rtl";
    const setMeta = (attribute: "name" | "property", key: string, value: string) => {
      let tag = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
      if (!tag) { tag = document.createElement("meta"); tag.setAttribute(attribute, key); document.head.appendChild(tag); }
      tag.content = value;
    };
    setMeta("name", "description", description);
    setMeta("name", "robots", "index,follow,max-image-preview:large");
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", "https://www.pesteonline.com/");
    setMeta("property", "og:type", "website");
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement("link"); canonical.rel = "canonical"; document.head.appendChild(canonical); }
    canonical.href = "https://www.pesteonline.com/";
    document.querySelectorAll('link[data-home-hreflang="true"]').forEach((item) => item.remove());
    ([["fa", "/"], ["en", "/en"], ["ar", "/ar"], ["ru", "/ru"], ["zh", "/zh"]] as const).forEach(([code, route]) => {
      const link = document.createElement("link"); link.rel = "alternate"; link.hreflang = code;
      link.href = "https://www.pesteonline.com" + (route === "/" ? "/" : route + "/"); link.dataset.homeHreflang = "true"; document.head.appendChild(link);
    });
    const fallback = document.createElement("link"); fallback.rel = "alternate"; fallback.hreflang = "x-default";
    fallback.href = "https://www.pesteonline.com/en/"; fallback.dataset.homeHreflang = "true"; document.head.appendChild(fallback);
    return () => document.querySelectorAll('link[data-home-hreflang="true"]').forEach((item) => item.remove());
  }, []);

  useEffect(() => {
    let active = true;
    void supabase
      .from("site_settings")
      .select("setting_value")
      .eq("setting_key", "banner_gallery")
      .maybeSingle()
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          console.error("Homepage banner gallery could not be loaded:", error);
          return;
        }
        const items = Array.isArray(data?.setting_value) ? data.setting_value : [];
        setUploadedBanners(items.filter((item: any) => typeof item?.url === "string" && item.url.startsWith("https://")).map((item: any) => ({ id: String(item.id ?? item.url), url: item.url, name: String(item.name ?? "Peste Online banner") })));
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    void supabase
      .from("shop_products")
      .select("id,name,slug,category,short_description,cover_image,gallery_urls")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) {
          console.error("Homepage product catalogue could not be loaded:", error);
          return;
        }
        setHeroSlide(0);
        setCatalogProducts((data || []) as HomeCatalogProduct[]);
      });
    return () => { active = false; };
  }, []);

  const heroSlides = uploadedBanners.length > 0
    ? uploadedBanners.map((banner) => ({ image: banner.url, label: banner.name }))
    : catalogProducts.map((product) => ({
        image: optimizedImageUrl(product.cover_image || product.gallery_urls?.[0] || categoryFallbackImage(product.category)),
        label: product.name,
      }));
  const activeHeroSlide = heroSlides[heroSlide] || heroSlides[0];

  useEffect(() => {
    if (heroSlides.length <= 1) return;
    const timer = window.setInterval(() => {
      setHeroSlide((current) => (current + 1) % heroSlides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [heroSlides.length]);

  return (
    <main dir="rtl" className="min-h-screen overflow-hidden bg-[#f7f8f4] text-[#17372b]">\n      <script type="application/ld+json" dangerouslySetInnerHTML={{__html:structuredDataScript({
        "@context":"https://schema.org",
        "@type":"WebPage",
        name:"تأمین عمده پسته ایرانی و صادرات | Peste Online",
        description:"تأمین عمده پسته ایرانی از کاشمر، بررسی نمونه و مشخصات فنی، سورتینگ، بسته‌بندی و هماهنگی صادرات.",
        url:"https://www.pesteonline.com/",
        inLanguage:"fa",
        isPartOf:{"@type":"WebSite",name:"Peste Online",url:"https://www.pesteonline.com"},
      })}} />

      <div className="bg-[#123b2d] text-white">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-5 py-2.5 text-[11px] md:px-10">
          <span className="tracking-wide text-white/75">تأمین و تجارت عمده پسته ایرانی</span>
          <div className="flex items-center gap-5">
            <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 transition hover:text-[#d8c18a]"><MessageCircle size={13} /> ارتباط با واحد فروش</a>
            <a href={instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="transition hover:text-[#d8c18a]"><Instagram size={14} /></a>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-[#e5e9e1] bg-[#fbfcf9]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-5 px-5 py-4 md:px-10">
          <Link to="/" className="shrink-0 leading-none">
            <span className="text-[22px] font-black tracking-[-.06em] text-[#153c2e]">PESTE<span className="text-[#65946b]">ONLINE</span></span>
            <span className="mt-1.5 block text-[8px] font-semibold tracking-[.28em] text-[#52675b]">IRANIAN PISTACHIO SUPPLY</span>
          </Link>
          <nav className="hidden items-center gap-7 text-[12px] font-semibold text-[#52675b] xl:flex">
            <a href="#who-we-are" className="transition hover:text-[#75591f]">درباره ما</a>
            <a href="#what-we-do" className="transition hover:text-[#75591f]">فعالیت‌های ما</a>
            <a href="#products" className="transition hover:text-[#75591f]">محصولات</a>
            <Link to="/quality" className="transition hover:text-[#75591f]">کنترل کیفیت</Link>
            <Link to="/export-services" className="transition hover:text-[#75591f]">خدمات صادرات</Link>
            <Link to="/contact" className="transition hover:text-[#75591f]">تماس</Link>
          </nav>
          <div className="hidden items-center gap-3 text-[10px] font-bold text-[#65786b] lg:flex" aria-label="Language">
            <Link to="/" className="text-[#1b6246]">FA</Link><span className="text-[#d5ddd5]">/</span>
            <Link to="/en">EN</Link><span className="text-[#d5ddd5]">/</span>
            <Link to="/ar">AR</Link><span className="text-[#d5ddd5]">/</span>
            <Link to="/ru">RU</Link><span className="text-[#d5ddd5]">/</span>
            <Link to="/zh">中文</Link>
          </div>
          <button type="button" onClick={() => setMobileMenuOpen((open) => !open)} aria-label={mobileMenuOpen ? "بستن منو" : "باز کردن منو"} aria-expanded={mobileMenuOpen} className="inline-flex h-10 w-10 items-center justify-center border border-[#dce4da] text-[#1d6245] xl:hidden">
            {mobileMenuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex shrink-0 items-center gap-2 bg-[#1d6245] px-4 py-3 text-[11px] font-bold text-white transition hover:bg-[#70551e] md:px-5">
            <MessageCircle size={15} /> <span className="hidden sm:inline">درخواست همکاری</span><span className="sm:hidden">تماس</span>
          </a>
        </div>
        {mobileMenuOpen && (
          <nav className="border-t border-[#e5e9e1] bg-[#fbfcf9] px-5 py-5 xl:hidden" aria-label="منوی اصلی">
            <div className="grid gap-4 text-sm font-semibold text-[#52675b]">
              <a href="#who-we-are" onClick={() => setMobileMenuOpen(false)}>درباره ما</a>
              <a href="#what-we-do" onClick={() => setMobileMenuOpen(false)}>فعالیت‌های ما</a>
              <a href="#products" onClick={() => setMobileMenuOpen(false)}>محصولات</a>
              <Link to="/quality" onClick={() => setMobileMenuOpen(false)}>کنترل کیفیت</Link>
              <Link to="/export-services" onClick={() => setMobileMenuOpen(false)}>خدمات صادرات</Link>
              <Link to="/contact" onClick={() => setMobileMenuOpen(false)}>تماس</Link>
            </div>
            <div className="mt-5 flex items-center gap-4 border-t border-[#e5e9e1] pt-4 text-[11px] font-bold text-[#65786b]" aria-label="زبان">
              <Link to="/" onClick={() => setMobileMenuOpen(false)}>FA</Link>
              <Link to="/en" onClick={() => setMobileMenuOpen(false)}>EN</Link>
              <Link to="/ar" onClick={() => setMobileMenuOpen(false)}>AR</Link>
              <Link to="/ru" onClick={() => setMobileMenuOpen(false)}>RU</Link>
              <Link to="/zh" onClick={() => setMobileMenuOpen(false)}>中文</Link>
            </div>
          </nav>
        )}
      </header>

      <section className="relative isolate min-h-[620px] overflow-hidden bg-[#132b22] md:min-h-[690px]">
        <div className="absolute inset-0 -z-20">
          {activeHeroSlide && (
            <img
              key={activeHeroSlide.image}
              src={optimizedImageUrl(activeHeroSlide.image)}
              srcSet={optimizedImageSrcSet(activeHeroSlide.image)}
              sizes="100vw"
              width="1200"
              height="1200"
              alt={activeHeroSlide.label}
              loading="eager"
              fetchPriority="high"
              decoding="async"
              className="absolute inset-0 h-full w-full object-cover"
            />
          )}
        </div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-l from-[#10271f]/95 via-[#10271f]/75 to-[#10271f]/20" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#10271f]/55 via-transparent to-[#10271f]/15" />
        <div className="mx-auto flex min-h-[620px] max-w-[1440px] items-center px-5 py-24 md:min-h-[690px] md:px-10">
          <div className="max-w-[780px] text-white">
            <div className="mb-8 flex items-center gap-3 text-[10px] font-bold tracking-[.32em] text-[#d7c18d]"><span className="h-px w-10 bg-[#d7c18d]" /> FROM IRAN TO GLOBAL MARKETS</div>
            <h1 className="max-w-[760px] text-4xl font-black leading-[1.55] tracking-tight md:text-6xl lg:text-7xl">از باغات خراسان تا بازارهای جهانی</h1>
            <p className="mt-7 max-w-[620px] text-sm leading-9 text-white/75 md:text-base md:leading-10">Peste Online یک کسب‌وکار مستقل برای تأمین عمده پسته و مغز پسته ایرانی است. با تأمین مستقیم از کشاورزان منطقه خراسان، سفارش‌ها را بر اساس رقم، سایز، درصد خندانی و دهان‌بستگی، نوع فرآوری و بسته‌بندی آماده می‌کنیم.</p>
            <div className="mt-10 flex flex-wrap gap-3">
              <a href="#who-we-are" className="inline-flex items-center gap-3 bg-[#d5bf8b] px-7 py-4 text-xs font-black text-[#18392c] transition hover:bg-white">آشنایی با مجموعه <ArrowLeft size={17} /></a>
              <a href="#products" className="inline-flex items-center gap-3 border border-white/45 px-7 py-4 text-xs font-bold text-white transition hover:bg-white/10">مشاهده محصولات <ArrowLeft size={17} /></a>
            </div>
            <div className="mt-16 flex flex-wrap gap-x-10 gap-y-4 border-t border-white/20 pt-6 text-[10px] font-semibold tracking-wide text-white/65">
              <span className="inline-flex items-center gap-2"><Leaf size={14} className="text-[#d7c18d]" /> تأمین پسته ایرانی</span>
              <span className="inline-flex items-center gap-2"><BadgeCheck size={14} className="text-[#d7c18d]" /> مشخصات قابل بررسی</span>
              <span className="inline-flex items-center gap-2"><Globe2 size={14} className="text-[#d7c18d]" /> همکاری بین‌المللی</span>
            </div>
          </div>
        </div>
        <div className="absolute bottom-7 right-1/2 z-10 flex translate-x-1/2 items-center gap-2 rounded-full border border-white/20 bg-[#10271f]/55 px-4 py-2.5 backdrop-blur-md" aria-label="اسلایدهای بنر اصلی">
          {heroSlides.map((slide, index) => (
            <button key={slide.image} type="button" onClick={() => setHeroSlide(index)} aria-label={`نمایش ${slide.label}`} aria-pressed={heroSlide === index} className="inline-flex h-[44px] w-[44px] min-h-[44px] min-w-[44px] items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"><span aria-hidden="true" className={`block h-2 rounded-full transition-all ${heroSlide === index ? "w-8 bg-[#d7c18d]" : "w-2 bg-white/75 hover:bg-white"}`} /></button>
          ))}
          <span className="mr-2 border-r border-white/25 pr-3 text-[10px] font-bold text-white/75">{String(heroSlide + 1).padStart(2, "0")} / {String(heroSlides.length).padStart(2, "0")}</span>
        </div>
        <div className="absolute bottom-0 left-0 hidden border-t border-r border-white/20 bg-[#173b2d]/80 px-8 py-5 text-left text-[9px] font-semibold tracking-[.25em] text-white/65 backdrop-blur-sm md:block">PESTE ONLINE <span className="mx-3 text-[#d7c18d]">/</span> IRANIAN PISTACHIO</div>
      </section>

      <section id="who-we-are" className="scroll-mt-24 bg-[#fbfcf9]">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-24 md:grid-cols-[.8fr_1.2fr] md:gap-20 md:px-10 md:py-32">
          <div className="relative min-h-[330px] overflow-hidden bg-[#dfe8dc] md:min-h-[480px]">
            <img src={media.akbari} alt="پسته ایرانی برای عرضه عمده" width="1200" height="1200" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
            <div className="absolute bottom-0 right-0 bg-[#173b2d] px-6 py-5 text-white"><span className="block text-[9px] tracking-[.25em] text-[#d7c18d]">OUR APPROACH</span><span className="mt-2 block text-sm font-bold">شناخت محصول از مبدأ</span></div>
          </div>
          <div className="flex flex-col justify-center">
            <p className="text-[10px] font-black tracking-[.3em] text-[#75591f]">WHO WE ARE</p>
            <h2 className="mt-5 max-w-[700px] text-3xl font-black leading-[1.7] text-[#173b2d] md:text-5xl">تخصص در محصول؛ ارتباط روشن در تجارت</h2>
            <p className="mt-7 max-w-[700px] text-sm leading-9 text-[#4e6256] md:text-base md:leading-10">Peste Online یک کسب‌وکار مستقل در زمینه تأمین و تجارت عمده پسته ایرانی است. ما پسته را مستقیماً از کشاورزان منطقه خراسان تأمین می‌کنیم و مشخصات هر سفارش را با نیاز خریدار تطبیق می‌دهیم.</p>
            <p className="mt-4 max-w-[700px] text-sm leading-9 text-[#5d6f63]">چهار رقم اصلی فندقی، اکبری، احمدآقایی و کله‌قوچی با ظرفیت تأمین تا ۱۰۰ تن در ماه برای هر رقم قابل بررسی است. سفارش‌های مستمر ماهانه، پسته خام و شور، انواع مغز پسته و بسته‌بندی اختصاصی نیز بر اساس توافق قابل تأمین هستند.</p>
            <Link to="/about" className="mt-8 inline-flex w-fit items-center gap-3 border-b border-[#75591f] pb-3 text-xs font-black text-[#1d6245] transition hover:gap-5">بیشتر درباره ما <ArrowUpLeft size={16} /></Link>
          </div>
        </div>
      </section>

      <section id="what-we-do" className="scroll-mt-24 bg-[#f0f3ed]">
        <div className="mx-auto max-w-[1440px] px-5 py-20 md:px-10 md:py-28">
          <div className="mb-12 grid gap-6 md:grid-cols-[1fr_420px] md:items-end">
            <div>
              <p className="text-[10px] font-black tracking-[.3em] text-[#75591f]">OUR CAPABILITIES</p>
              <h2 className="mt-5 max-w-3xl text-3xl font-black leading-[1.55] text-[#173b2d] md:text-5xl">خدمات ما برای تأمین مطمئن پسته</h2>
            </div>
            <p className="text-sm leading-8 text-[#5d6f63]">تأمین مستقیم از کشاورزان خراسان، آماده‌سازی محصول، سورتینگ، بسته‌بندی و هماهنگی حمل؛ امور گمرکی سفارش‌های صادراتی از طریق شرکت حمل‌ونقل همکار انجام می‌شود.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {services.map(({ icon: Icon, number, title, text }) => (
              <article key={number} className="group relative min-h-[270px] overflow-hidden rounded-2xl border border-[#e1e8df] bg-white p-7 shadow-[0_12px_35px_rgba(25,55,39,.045)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_42px_rgba(25,55,39,.10)]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black tracking-[.22em] text-[#70551e]">{number}</span>
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-[#edf3eb] text-[#1d6245] transition group-hover:bg-[#1d6245] group-hover:text-white"><Icon size={23} strokeWidth={1.7} /></span>
                </div>
                <h3 className="mt-8 text-lg font-black text-[#173b2d]">{title}</h3>
                <p className="mt-3 text-xs leading-8 text-[#5d6f63]">{text}</p>
                <span className="absolute bottom-0 right-0 h-1 w-0 bg-[#70551e] transition-all duration-300 group-hover:w-full" />
              </article>
            ))}
          </div>
          <div className="mt-9 flex flex-wrap gap-x-7 gap-y-3 text-xs font-bold text-[#1d6245]">
            <Link to="/sourcing" className="inline-flex items-center gap-2 hover:text-[#75591f]">تأمین و آماده‌سازی <ArrowUpLeft size={14} /></Link>
            <Link to="/quality" className="inline-flex items-center gap-2 hover:text-[#75591f]">کنترل کیفیت <ArrowUpLeft size={14} /></Link>
            <Link to="/export-services" className="inline-flex items-center gap-2 hover:text-[#75591f]">خدمات صادرات <ArrowUpLeft size={14} /></Link>
          </div>
        </div>
      </section>

      <section aria-label="اعتماد و زیرساخت تأمین" className="bg-white border-y border-[#e4ebe2]">
        <div className="mx-auto grid max-w-[1440px] gap-4 px-5 py-10 sm:grid-cols-2 lg:grid-cols-4 md:px-10">
          <div className="flex items-start gap-3 rounded-xl bg-[#f5f8f3] p-5"><Leaf className="mt-1 shrink-0 text-[#1d6245]" size={22}/><div><h3 className="font-black text-[#173b2d]">تأمین از کشاورزان خراسان</h3><p className="mt-2 text-xs leading-7 text-[#5d6f63]">تطبیق رقم، سایز و مشخصات سفارش با نیاز خریدار؛ ظرفیت و موجودی هر محموله پیش از تأیید بررسی می‌شود.</p></div></div>
          <div className="flex items-start gap-3 rounded-xl bg-[#f5f8f3] p-5"><Microscope className="mt-1 shrink-0 text-[#1d6245]" size={22}/><div><h3 className="font-black text-[#173b2d]">آزمایش و کنترل کیفیت</h3><p className="mt-2 text-xs leading-7 text-[#5d6f63]">امکان آزمایش آفلاتوکسین در آزمایشگاه مرجعان خاتم تهران و ارائه گواهی مربوط به نمونه یا محموله آزمون‌شده.</p></div></div>
          <div className="flex items-start gap-3 rounded-xl bg-[#f5f8f3] p-5"><PackageCheck className="mt-1 shrink-0 text-[#1d6245]" size={22}/><div><h3 className="font-black text-[#173b2d]">سورتینگ و بسته‌بندی</h3><p className="mt-2 text-xs leading-7 text-[#5d6f63]">بسته‌بندی فله، کیسه، کارتن و بسته‌بندی اختصاصی با برند خریدار، طبق توافق سفارش.</p></div></div>
          <div className="flex items-start gap-3 rounded-xl bg-[#f5f8f3] p-5"><MapPin className="mt-1 shrink-0 text-[#1d6245]" size={22}/><div><h3 className="font-black text-[#173b2d]">انبار و پایگاه آماده‌سازی</h3><p className="mt-2 text-xs leading-7 text-[#5d6f63]">کاشمر، کیلومتر ۳ جاده کاشمر به خلیل‌آباد، ایران؛ امکان هماهنگی بررسی نمونه و مشخصات پیش از سفارش.</p></div></div>
        </div>
      </section>

      <section id="products" className="scroll-mt-24 bg-[#fbfcf9]">
        <div className="mx-auto max-w-[1440px] px-5 py-24 md:px-10 md:py-32">
          <div className="mb-14 flex flex-wrap items-end justify-between gap-6">
            <div><p className="text-[10px] font-black tracking-[.3em] text-[#75591f]">OUR PRODUCTS</p><h2 className="mt-5 text-3xl font-black text-[#173b2d] md:text-5xl">محصولات قابل تأمین</h2><p className="mt-5 max-w-[580px] text-sm leading-8 text-[#5d6f63]">برای مشاهده معرفی، تصاویر، ویدیو و مشخصات هر محصول وارد صفحه اختصاصی آن شوید.</p></div>
            <Link to="/shop" className="inline-flex items-center gap-3 border-b border-[#75591f] pb-3 text-xs font-black text-[#1d6245]">مشاهده کاتالوگ کامل <ArrowLeft size={16} /></Link>
          </div>
          {catalogProducts.length === 0 ? (
            <div className="rounded-2xl border border-[#dfe5dc] bg-white p-10 text-center text-sm text-[#52675b]">در حال حاضر محصولی برای نمایش منتشر نشده است.</div>
          ) : (
            <div className="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {catalogProducts.map((product, index) => {
                const image = product.cover_image || product.gallery_urls?.[0] || categoryFallbackImage(product.category);
                return (
                  <Link key={product.id || product.slug} to={`/shop/${product.slug}`} className="group block">
                    <div className="relative aspect-square overflow-hidden bg-[#e8ede5]">
                      <img src={optimizedImageUrl(image)} srcSet={optimizedImageSrcSet(image)} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" alt={product.name} width="640" height="640" loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]" />
                      <span className="absolute right-4 top-4 bg-[#fbfcf9]/95 px-3 py-2 text-[9px] font-black tracking-[.2em] text-[#1d6245]">{String(index + 1).padStart(2, "0")} / {String(catalogProducts.length).padStart(2, "0")}</span>
                    </div>
                    <div className="flex items-start justify-between gap-4 border-b border-[#dfe5dc] py-5">
                      <div><span className="text-[9px] font-bold tracking-[.24em] text-[#75591f]">{englishCategoryNames[product.category] || "PISTACHIO PRODUCTS"}</span><h3 className="mt-2 text-xl font-black text-[#173b2d]">{product.name}</h3><p className="mt-2 text-xs leading-7 text-[#5d6e62]">{product.short_description}</p></div>
                      <span className="mt-3 grid h-10 w-10 shrink-0 place-items-center border border-[#d4ddd2] text-[#1d6245] transition group-hover:border-[#1d6245] group-hover:bg-[#1d6245] group-hover:text-white"><ArrowLeft size={17} /></span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <section className="bg-[#173b2d] text-white">
        <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-20 md:grid-cols-[1fr_auto] md:items-center md:px-10 md:py-24">
          <div><p className="text-[10px] font-black tracking-[.3em] text-[#d7c18d]">LET'S WORK TOGETHER</p><h2 className="mt-5 max-w-[800px] text-3xl font-black leading-[1.6] md:text-5xl">برای تأمین عمده و همکاری صادراتی گفتگو کنیم.</h2><p className="mt-5 max-w-[650px] text-sm leading-8 text-white/65">نوع محصول، حجم موردنیاز، مشخصات کیفی و کشور مقصد را ارسال کنید تا درخواست شما بررسی شود.</p></div>
          <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-flex w-fit items-center gap-3 bg-[#d7c18d] px-7 py-4 text-xs font-black text-[#173b2d] transition hover:bg-white"><MessageCircle size={17} /> ارتباط با واحد فروش <ArrowUpLeft size={16} /></a>
        </div>
      </section>

      <section className="border-t border-[#e5e9e1] bg-white px-5 py-14 md:px-10">
        <div className="mx-auto max-w-[1440px]">
          <p className="text-[10px] font-black tracking-[.25em] text-[#28704e]">EXPORT MARKETS</p>
          <h2 className="mt-3 text-2xl font-black text-[#17372b] md:text-3xl">صفحات اختصاصی بازارهای هدف صادرات</h2>
          <p className="mt-3 max-w-3xl text-sm leading-8 text-[#64736a]">اطلاعات تأمین، مشخصات محصول و الزامات بررسی سفارش برای خریداران کشورهای مختلف.</p>
          <div className="mt-6 flex flex-wrap gap-3 text-sm font-bold">
            <Link to="/ru/markets/russia/" className="rounded-full border border-[#d4ddd2] px-5 py-3 hover:border-[#28704e]">روسیه</Link>
            <Link to="/markets/turkey/" className="rounded-full border border-[#d4ddd2] px-5 py-3 hover:border-[#28704e]">ترکیه</Link>
            <Link to="/zh/markets/china/" className="rounded-full border border-[#d4ddd2] px-5 py-3 hover:border-[#28704e]">چین</Link>
            <Link to="/en/markets/india/" className="rounded-full border border-[#d4ddd2] px-5 py-3 hover:border-[#28704e]">هند</Link>
            <Link to="/en/markets/europe/" className="rounded-full border border-[#d4ddd2] px-5 py-3 hover:border-[#28704e]">اروپا</Link>
          </div>
        </div>
      </section>

      <footer className="bg-[#102d23] text-white/70">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-8 px-5 py-10 md:px-10">
          <div><span className="text-xl font-black tracking-[-.06em] text-white">PESTE<span className="text-[#8eae88]">ONLINE</span></span><p className="mt-2 text-[10px] tracking-wide text-white/60">Iranian Pistachio Supply • Wholesale & Export</p></div>
          <div className="flex flex-wrap gap-x-6 gap-y-3 text-xs"><Link to="/about" className="hover:text-[#d7c18d]">درباره ما</Link><Link to="/quality" className="hover:text-[#d7c18d]">کیفیت</Link><Link to="/export-services" className="hover:text-[#d7c18d]">صادرات</Link><Link to="/contact" className="hover:text-[#d7c18d]">تماس</Link><a href={instagram} target="_blank" rel="noopener noreferrer" className="hover:text-[#d7c18d]">اینستاگرام</a><a href={whatsapp} target="_blank" rel="noopener noreferrer" className="hover:text-[#d7c18d]">واتساپ</a></div>
          <div className="max-w-sm text-[10px] leading-7 text-white/65"><p>کاشمر، کیلومتر ۳ جاده کاشمر به خلیل‌آباد، ایران</p><p><a href="mailto:saeedpourali128@gmail.com" className="hover:text-white">saeedpourali128@gmail.com</a></p><p>© ۱۴۰۵ Peste Online</p></div>
        </div>
      </footer>
    </main>
  );
}
