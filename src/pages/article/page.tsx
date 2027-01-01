import { SITE_URL } from "@/lib/site";
import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import BreadcrumbNav from "@/components/feature/BreadcrumbNav";
import RelatedContentLinks from "@/components/feature/RelatedContentLinks";
import {
  generateArticleJsonLd,
  generateBreadcrumbJsonLd,
  structuredDataScript,
} from "@/components/feature/StructuredData";
import ScrollReveal from "@/components/base/ScrollReveal";
import { allNewsArticles } from "@/mocks/newsArticles";
import { allAnalysisArticles } from "@/mocks/analysisArticles";
import {
  articleTypeLabel,
  formatPersianDate,
  getPublishedArticleBySlug,
  type ArticleContentType,
  type ArticleRecord,
} from "@/lib/articles";

type DisplayArticle = {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
  contentType: ArticleContentType;
  publishedLabel: string;
  publishedIso: string | null;
  author: string;
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  isIndexable: boolean;
  language: "fa" | "en";
};

function setMeta(name: string, content: string) {
  let tag = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.name = name;
    document.head.appendChild(tag);
  }
  tag.content = content;
}

function setCanonical(url: string) {
  let tag = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!tag) {
    tag = document.createElement("link");
    tag.rel = "canonical";
    document.head.appendChild(tag);
  }
  tag.href = url;
}

function normalizeCanonical(
  customUrl: string | null,
  slug: string,
): string {
  const fallback = `${SITE_URL}/articles/${encodeURIComponent(slug)}/`;
  if (!customUrl) return fallback;
  try {
    const url = new URL(customUrl);
    if (url.hostname === "pesteonline.com" || url.hostname === "www.pesteonline.com") {
      url.protocol = "https:";
      url.hostname = "www.pesteonline.com";
      if (!url.pathname.endsWith("/")) url.pathname += "/";
    }
    return url.toString();
  } catch {
    return customUrl;
  }
}
function databaseToDisplay(article: ArticleRecord): DisplayArticle {
  const canonical = normalizeCanonical(article.canonical_url, article.slug);

  return {
    title: article.title,
    slug: article.slug,
    excerpt: article.excerpt ?? "",
    content: article.content ?? "",
    coverImage: article.cover_image,
    contentType: article.content_type,
    publishedLabel: article.slug.startsWith("en-")
      ? new Intl.DateTimeFormat("en-GB", { year: "numeric", month: "long", day: "numeric" }).format(new Date(article.published_at ?? article.created_at))
      : formatPersianDate(article.published_at ?? article.created_at),
    publishedIso: article.published_at ?? article.created_at,
    author: "تحریریه PesteOnline",
    metaTitle: article.meta_title || `${article.title} | PesteOnline`,
    metaDescription: article.meta_description || article.excerpt || article.title,
    canonicalUrl: canonical,
    isIndexable: article.is_indexable,
    language: article.slug.startsWith("en-") ? "en" : "fa",
  };
}

const ARTICLE_MEDIA = {
  shell: "https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/pistachio-in-shell/in-shell-pistachio-01.webp",
  akbari: "https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/akbari/akbari-pistachio.webp",
  kernels: "https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/03-products/pistachio-kernels/kernel-bowl-01.webp",
  quality: "https://dgaknvzguxrdfgtrrtis.supabase.co/storage/v1/object/public/site-assets/peste%20online/New%20folder/02-quality/laboratory.webp",
};

function getArticleCoverImage(id: string, title: string): string {
  const descriptor = `${id} ${title}`.toLowerCase();
  if (/kernel|moghz|مغز|مغز پسته/u.test(descriptor)) return ARTICLE_MEDIA.kernels;
  if (/quality|aflatoxin|lab|test|آزمایش|کیفیت|آفلاتوکسین/u.test(descriptor)) return ARTICLE_MEDIA.quality;
  if (/akbari|اکبری/u.test(descriptor)) return ARTICLE_MEDIA.akbari;
  return ARTICLE_MEDIA.shell;
}

const articleTitleOverrides: Record<string, string> = {
  "hend-bozorgtarin-kharidar-peste-ahmad-aghaei": "پسته احمدآقایی در بازارهای آسیایی | Peste Online",
  "pishbini-tolid-300-hezar-ton-peste": "کیفیت پسته؛ از باغ تا برداشت | Peste Online",
  "saderat-peste-iran-be-chin-18-darsad-roshd": "صادرات پسته ایران به چین | Peste Online",
  "saderat-peste-iran-be-orupa-12-darsad-roshd": "صادرات پسته ایران به اروپا | Peste Online",
};

function getBuiltInArticle(slug: string): DisplayArticle | null {
  const news = allNewsArticles.find((article) => article.slug === slug);
  if (news) {
    return {
      title: news.title,
      slug: news.slug,
      excerpt: news.summary,
      content: news.content,
      coverImage: getArticleCoverImage(String(news.id), news.title),
      contentType: "news",
      publishedLabel: news.date,
      publishedIso: null,
      author: news.source,
      metaTitle: articleTitleOverrides[news.slug] || `${news.title} | Peste Online`,
      metaDescription: news.summary,
      canonicalUrl: `${SITE_URL}/articles/${encodeURIComponent(news.slug)}`,
      isIndexable: true,
      language: "fa",
    };
  }

  const analysis = allAnalysisArticles.find((article) => article.slug === slug);
  if (analysis) {
    const headline = `${analysis.analyst}: ${analysis.title}`;
    return {
      title: headline,
      slug: analysis.slug,
      excerpt: analysis.content,
      content: analysis.content,
      coverImage: getArticleCoverImage(String(analysis.id), analysis.title),
      contentType: "analysis",
      publishedLabel: analysis.date,
      publishedIso: null,
      author: analysis.analyst,
      metaTitle: `${headline} | PesteOnline`,
      metaDescription: analysis.content.slice(0, 165),
      canonicalUrl: `${SITE_URL}/articles/${encodeURIComponent(analysis.slug)}`,
      isIndexable: false,
      language: "fa",
    };
  }

  return null;
}

export default function ArticlePage() {
  const { slug = "" } = useParams();
  const [article, setArticle] = useState<DisplayArticle | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setNotFound(false);

    void getPublishedArticleBySlug(slug)
      .then((record) => {
        if (!active) return;
        const result = record ? databaseToDisplay(record) : getBuiltInArticle(slug);
        setArticle(result);
        setNotFound(!result);
      })
      .catch((error) => {
        console.error("Loading article failed", error);
        if (!active) return;
        const fallback = getBuiltInArticle(slug);
        setArticle(fallback);
        setNotFound(!fallback);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (!article) return;
    document.title = article.metaTitle;
    setMeta("description", article.metaDescription);
    setMeta("robots", article.isIndexable ? "index,follow" : "noindex,nofollow");
    setCanonical(article.canonicalUrl);
    document.documentElement.lang = article.language;
    document.documentElement.dir = article.language === "en" ? "ltr" : "rtl";
  }, [article]);

  const paragraphs = useMemo(
    () => article?.content.split(/\n\s*\n/).filter(Boolean) ?? [],
    [article],
  );

  if (loading) {
    return (
      <main dir="rtl" className="min-h-screen grid place-items-center bg-background-50">
        <div className="text-sm text-foreground-500">در حال دریافت مقاله...</div>
      </main>
    );
  }

  if (notFound || !article) {
    return (
      <main dir="rtl" className="min-h-screen grid place-items-center bg-background-50 px-4">
        <div className="max-w-md text-center rounded-3xl bg-white border border-background-200 p-8">
          <div className="text-5xl font-black text-primary-500">۴۰۴</div>
          <h1 className="mt-4 text-xl font-black text-foreground-950">مقاله پیدا نشد</h1>
          <p className="mt-3 text-sm text-foreground-500 leading-7">
            ممکن است این محتوا حذف شده، هنوز منتشر نشده یا آدرس آن تغییر کرده باشد.
          </p>
          <a
            href="/news"
            className="mt-6 inline-flex rounded-full bg-primary-500 px-5 py-2.5 text-sm font-bold text-white"
          >
            بازگشت به اخبار
          </a>
        </div>
      </main>
    );
  }

  const isEnglish = article.language === "en";
  const breadcrumbLd = generateBreadcrumbJsonLd([
    { name: isEnglish ? "Home" : "صفحه اصلی", item: isEnglish ? "/en/" : "/" },
    {
      name: isEnglish ? "Pistachio articles" : article.contentType === "analysis" ? "تحلیل بازار" : "اخبار و مقالات",
      item: isEnglish ? "/en/" : article.contentType === "analysis" ? "/analysis" : "/news",
    },
    { name: article.title },
  ]);

  const articleLd = article.publishedIso
    ? generateArticleJsonLd({
        headline: article.title,
        description: article.metaDescription,
        datePublished: article.publishedIso,
        authorName: article.author,
        publisherName: "PesteOnline",
        url: article.canonicalUrl,
        imageUrl: article.coverImage ?? undefined,
        keywords: isEnglish ? ["Iranian pistachios", "wholesale pistachio supplier", "pistachio kernels"] : ["پسته", "بازار پسته", articleTypeLabel(article.contentType)],
      })
    : null;

  const archiveHref = isEnglish ? "/en/" : article.contentType === "analysis" ? "/analysis" : "/news";
  const archiveLabel = isEnglish ? "Pistachio articles" : article.contentType === "analysis" ? "تحلیل‌های بازار" : "اخبار و مقالات";
  const productLinks = isEnglish ? [
    { text: "Fandoghi pistachios", href: "/en/shop/fandoghi/", title: "Wholesale Fandoghi pistachio specifications" },
    { text: "Akbari pistachios", href: "/en/shop/akbari/", title: "Wholesale Akbari pistachio specifications" },
    { text: "Ahmad Aghaei pistachios", href: "/en/shop/ahmad-aghaei/", title: "Wholesale Ahmad Aghaei pistachio specifications" },
    { text: "Kaleh Ghouchi pistachios", href: "/en/shop/kaleh-ghouchi/", title: "Wholesale Kaleh Ghouchi pistachio specifications" },
    { text: "Pistachio kernels", href: "/en/shop/pistachio-kernels/", title: "Wholesale Iranian pistachio kernel grades" },
  ] : [
    { text: "پسته فندقی", href: "/shop/fandoghi/", title: "مشخصات و خرید عمده پسته فندقی" },
    { text: "پسته اکبری", href: "/shop/akbari/", title: "مشخصات و خرید عمده پسته اکبری" },
    { text: "پسته احمدآقایی", href: "/shop/ahmad-aghaei/", title: "مشخصات و خرید عمده پسته احمدآقایی" },
    { text: "پسته کله‌قوچی", href: "/shop/kaleh-ghouchi/", title: "مشخصات و خرید عمده پسته کله‌قوچی" },
    { text: "مغز پسته", href: "/shop/pistachio-kernels/", title: "گریدها و خرید عمده مغز پسته ایرانی" },
  ];
  const relatedProductLinks = article.slug.includes("kernels")
    ? [productLinks[4], productLinks[0]]
    : article.slug.includes("aflatoxin")
      ? [productLinks[0], productLinks[1], productLinks[4], { text: "کنترل کیفیت", href: "/quality/", title: "کنترل کیفیت و آزمایش پسته" }]
      : article.slug.includes("varieties")
        ? productLinks.slice(0, 4)
        : productLinks.slice(0, 3);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: structuredDataScript(breadcrumbLd) }}
      />
      {articleLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: structuredDataScript(articleLd) }}
        />
      )}

      <main lang={article.language} dir={isEnglish ? "ltr" : "rtl"} className="min-h-screen bg-background-50">
        <BreadcrumbNav
          items={[
            { label: isEnglish ? "Home" : "صفحه اصلی", href: isEnglish ? "/en/" : "/" },
            { label: archiveLabel, href: archiveHref },
            { label: article.title },
          ]}
        />

        <article>
          <section className="bg-white border-b border-background-200/60 px-4 md:px-6 py-10 md:py-16">
            <div className="max-w-4xl mx-auto">
              <ScrollReveal>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <span className="rounded-full bg-primary-100 px-3 py-1 font-bold text-primary-700">
                    {isEnglish ? "Article" : articleTypeLabel(article.contentType)}
                  </span>
                  <span className="text-foreground-400">{article.publishedLabel}</span>
                  <span className="text-foreground-300">•</span>
                  <span className="text-foreground-400">{article.author}</span>
                </div>
                <h1 className="mt-5 text-2xl md:text-5xl font-black text-foreground-950 leading-[1.35]">
                  {article.title}
                </h1>
                <p className="mt-5 text-base md:text-lg text-foreground-500 leading-9 font-light">
                  {article.excerpt}
                </p>
              </ScrollReveal>
            </div>
          </section>

          <section className="px-4 md:px-6 py-8 md:py-12">
            <div className="max-w-4xl mx-auto">
              {article.coverImage && (
                <ScrollReveal>
                  <img
                    src={article.coverImage}
                    width={1200}
                    height={800}
                    alt={article.title}
                    className="w-full max-h-[520px] object-cover rounded-2xl md:rounded-3xl border border-background-200 bg-white"
                  />
                </ScrollReveal>
              )}

              <ScrollReveal delay={100}>
                <div className="mt-7 md:mt-10 rounded-2xl md:rounded-3xl bg-white border border-background-200/70 p-5 md:p-10 text-foreground-700 text-base md:text-lg leading-[2.15] shadow-sm">
                  {paragraphs.map((paragraph, index) =>
                    paragraph.startsWith("## ") ? (
                      <h2 key={index} className="mb-4 mt-8 first:mt-0 text-xl md:text-2xl font-black text-foreground-950">
                        {paragraph.slice(3)}
                      </h2>
                    ) : (
                      <p key={index} className="mb-6 last:mb-0 whitespace-pre-line">
                        {paragraph}
                      </p>
                    ),
                  )}
                </div>
              </ScrollReveal>

              <ScrollReveal delay={140}>
                <section className="my-8 rounded-2xl border border-[#d8e8dc] bg-[#edf6ef] p-6 md:p-8">
                  <p className="text-xs font-black tracking-[.18em] text-[#176341]">WHOLESALE PISTACHIO SUPPLY</p>
                  <h2 className="mt-3 text-xl font-black text-[#173c2d]">{isEnglish ? "Discuss a wholesale quotation or sample request" : "برای استعلام قیمت عمده یا درخواست نمونه گفتگو کنیم"}</h2>
                  <p className="mt-3 text-sm leading-8 text-[#52675b]">{isEnglish ? "Share the variety, target quantity, quality specification, packaging and destination country. Sample coordination and laboratory testing can be discussed for the agreed lot." : "رقم محصول، مقدار موردنیاز، مشخصات کیفی، نوع بسته‌بندی و کشور مقصد را ارسال کنید. امکان هماهنگی نمونه و بررسی آزمایش آفلاتوکسین برای محموله مورد توافق وجود دارد."}</p>
                  <a data-cta-type="article-whatsapp" href={"https://wa.me/989300299373?text="+encodeURIComponent(isEnglish ? "Hello, I read the article \""+article.title+"\" on Peste Online. Please share wholesale supply details and sample options.\nProduct:\nQuantity:\nDestination country:" : "سلام، مقاله «"+article.title+"» را در سایت Peste Online مطالعه کردم. برای دریافت اطلاعات تأمین عمده، قیمت و امکان درخواست نمونه پیام می‌دهم.\nمحصول موردنظر:\nمقدار:\nکشور مقصد:")} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex min-h-12 items-center justify-center rounded-xl bg-[#176341] px-6 py-3 text-sm font-black text-white transition hover:bg-[#124b32]">{isEnglish ? "Request a quotation or sample on WhatsApp" : "استعلام قیمت و درخواست نمونه در واتساپ"}</a>
                </section>
              </ScrollReveal>

              <ScrollReveal delay={180}>
                <RelatedContentLinks
                  variant="light"
                  links={[
                    { text: isEnglish ? "Wholesale catalogue" : "کاتالوگ عمده‌فروشی", href: isEnglish ? "/en/shop/" : "/shop/", title: isEnglish ? "Iranian pistachio wholesale catalogue" : "مشاهده کاتالوگ عمده‌فروشی پسته ایرانی" },
                    ...relatedProductLinks,
                    { text: isEnglish ? "Contact and request a quote" : "تماس و درخواست قیمت", href: isEnglish ? "/en/contact/" : "/contact/", title: isEnglish ? "Contact Peste Online for a quotation and sample" : "تماس برای استعلام قیمت و نمونه" },
                    { text: isEnglish ? "More pistachio articles" : "آرشیو اخبار", href: isEnglish ? "/en/" : "/news/", title: isEnglish ? "More information about Iranian pistachios" : "آخرین اخبار و مقالات بازار پسته" },
                  ]}
                />
              </ScrollReveal>
            </div>
          </section>
        </article>
      </main>
    </>
  );
}
