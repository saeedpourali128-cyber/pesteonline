import { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import BreadcrumbNav from "@/components/feature/BreadcrumbNav";
import RelatedContentLinks from "@/components/feature/RelatedContentLinks";
import {
  generateBreadcrumbJsonLd, generateCollectionPageJsonLd, structuredDataScript,
} from "@/components/feature/StructuredData";
import { allNewsArticles, newsCategories } from "@/mocks/newsArticles";
import { pistachioTypes } from "@/mocks/pistachioTypeData";
import ScrollReveal from "@/components/base/ScrollReveal";
import { formatPersianDate, getPublishedArticles, type ArticleRecord } from "@/lib/articles";

const ITEMS_PER_PAGE = 9;

interface DisplayNewsArticle {
  id: string;
  title: string;
  summary: string;
  content: string;
  category: string;
  date: string;
  source: string;
  slug: string;
  relatedTypes: string[];
  coverImage?: string | null;
}


const newsImages: Record<number, string> = {
  1: "/images/optimized/akbari-pistachio-800.webp",
  2: "/images/optimized/in-shell-pistachio-01-800.webp",
  3: "/images/optimized/in-shell-pistachio-02-800.webp",
  4: "/images/optimized/in-shell-pistachio-01-800.webp",
  5: "/images/optimized/kernel-bowl-01-800.webp",
  6: "/images/optimized/akbari-pistachio-800.webp",
  7: "/images/optimized/in-shell-pistachio-02-800.webp",
  8: "/images/optimized/laboratory-800.webp",
  9: "/images/optimized/in-shell-pistachio-01-800.webp",
  10: "/images/optimized/kernel-bowl-02-800.webp",
};

const newsImageStem = (article: DisplayNewsArticle, index: number) => {
  const source = article.coverImage || newsImages[(index % 10) + 1] || newsImages[1];
  const filename = source.split("?")[0].split("/").pop() || "";
  const stem = filename.replace(/-(480|800|1000)\\.webp$/u, "").replace(/\\.webp$/u, "");
  return new Set([
    "akbari-pistachio",
    "in-shell-pistachio-01",
    "in-shell-pistachio-02",
    "kernel-bowl-01",
    "kernel-bowl-02",
    "laboratory",
  ]).has(stem) ? stem : null;
};

const getNewsImageSource = (article: DisplayNewsArticle, index: number) => {
  const source = article.coverImage || newsImages[(index % 10) + 1] || newsImages[1];
  const stem = newsImageStem(article, index);
  return stem ? `/images/optimized/${stem}-800.webp` : source;
};

const getNewsImageSrcSet = (article: DisplayNewsArticle, index: number) => {
  const stem = newsImageStem(article, index);
  return stem
    ? `/images/optimized/${stem}-480.webp 480w, /images/optimized/${stem}-800.webp 800w, /images/optimized/${stem}-1000.webp 1000w`
    : undefined;
};

export default function NewsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [databaseArticles, setDatabaseArticles] = useState<ArticleRecord[]>([]);
  const currentPage = Number(searchParams.get("page")) || 1;
  const activeCategory = searchParams.get("category") || "all";

  useEffect(() => {
    document.title = "اخبار و مقالات پسته ایرانی | Peste Online";
    document.documentElement.lang = "fa"; document.documentElement.dir = "rtl";
    let description = document.head.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (!description) { description = document.createElement("meta"); description.name = "description"; document.head.appendChild(description); }
    description.content = "مقالات و اطلاعات تخصصی درباره ارقام پسته ایرانی، تأمین عمده، فرآوری، کنترل کیفیت و تجارت پسته.";
    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement("link"); canonical.rel = "canonical"; document.head.appendChild(canonical); }
    canonical.href = "https://www.pesteonline.com/news/";

    let active = true;
    void getPublishedArticles(["news", "article"])
      .then((rows) => {
        if (active) setDatabaseArticles(rows);
      })
      .catch((error) => console.error("Loading published news failed", error));

    return () => {
      active = false;
    };
  }, []);

  const displayArticles = useMemo<DisplayNewsArticle[]>(() => {
    const liveArticles = databaseArticles.map((article) => ({
      id: `db-${article.id}`,
      title: article.title,
      summary: article.excerpt ?? "",
      content: article.content ?? "",
      category: article.content_type === "article" ? "صنعت" : "بازار داخلی",
      date: formatPersianDate(article.published_at ?? article.created_at),
      source: "تحریریه PesteOnline",
      slug: article.slug,
      relatedTypes: [],
      coverImage: article.cover_image,
    }));

    const builtInArticles = allNewsArticles.map((article) => ({
      ...article,
      id: `mock-${article.id}`,
      coverImage: newsImages[article.id] || newsImages[1],
    }));

    return [...liveArticles, ...builtInArticles];
  }, [databaseArticles]);

  const filteredArticles = useMemo(() => {
    if (activeCategory === "all") return displayArticles;
    return displayArticles.filter((a) => a.category === activeCategory);
  }, [activeCategory, displayArticles]);

  const totalPages = Math.ceil(filteredArticles.length / ITEMS_PER_PAGE);
  const safePage = Math.min(Math.max(currentPage, 1), totalPages || 1);
  const paginatedArticles = filteredArticles.slice((safePage - 1) * ITEMS_PER_PAGE, safePage * ITEMS_PER_PAGE);

  const handleCategoryChange = (cat: string) => {
    setSearchParams(cat !== "all" ? { category: cat } : {});
  };

  const handlePageChange = (page: number) => {
    const params: Record<string, string> = {};
    if (page > 1) params.page = String(page);
    if (activeCategory !== "all") params.category = activeCategory;
    setSearchParams(params);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const breadcrumbLd = generateBreadcrumbJsonLd([{ name: "صفحه اصلی", item: "/" }, { name: "اخبار بازار پسته" }]);
  const collectionLd = generateCollectionPageJsonLd(
    "اخبار بازار پسته | PesteOnline",
    "مقالات و اخبار صنعت پسته ایران درباره تولید، فرآوری، کیفیت، بسته‌بندی و صادرات.",
    "/news"
  );

  const relatedLinks = [
    { text: "پسته اکبری", href: "/akbari", title: "معرفی پسته اکبری" },
    { text: "پسته کله قوچی", href: "/kaleh-ghouchi", title: "معرفی پسته کله قوچی" },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredDataScript(breadcrumbLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: structuredDataScript(collectionLd) }} />

      <main className="min-h-screen bg-background-50">
        <BreadcrumbNav items={[{ label: "صفحه اصلی", href: "/" }, { label: "اخبار" }]} />

        <section className="w-full bg-white border-b border-background-200/60 py-10 md:py-16 px-4 md:px-6">
          <div className="max-w-7xl mx-auto">
            <ScrollReveal>
              <span className="inline-block bg-accent-100 text-accent-700 text-xs font-medium rounded-full px-3 py-1 mb-3">
                مرکز اخبار
              </span>
              <h1 className="text-2xl md:text-5xl font-black text-foreground-950 leading-[1.15] mb-3">
                <strong>اخبار بازار پسته</strong>
              </h1>
              <p className="text-sm md:text-base text-foreground-500 font-light max-w-xl leading-relaxed">
                مقالات و اخبار <strong>تولید</strong>، <strong>فرآوری</strong>، <strong>صادرات</strong> و <strong>صنعت پسته ایران</strong> — معرفی محصولات و دانش تخصصی صنعت پسته
              </p>
            </ScrollReveal>
          </div>
        </section>

        <section className="w-full py-10 md:py-14 px-4 md:px-6">
          <div className="max-w-7xl mx-auto">
            {/* Category Filter */}
            <div className="flex items-center gap-1.5 flex-wrap mb-8 overflow-x-auto pb-2">
              {newsCategories.map((cat) => (
                <button
                  key={cat.key}
                  onClick={() => handleCategoryChange(cat.key)}
                  className={`rounded-full px-4 py-1.5 text-xs md:text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    activeCategory === cat.key
                      ? "bg-primary-500 text-white"
                      : "bg-white text-foreground-600 hover:bg-background-100 border border-background-200/60"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* News Grid */}
            {paginatedArticles.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-foreground-400 text-sm">مقاله‌ای در این دسته‌بندی یافت نشد.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-5">
                {paginatedArticles.map((article, idx) => (
                  <ScrollReveal key={article.id} delay={idx * 60} direction="up">
                    <article className="bg-white rounded-xl border border-background-200/70 overflow-hidden h-full flex flex-col group cursor-pointer">
                      <div className="relative h-48 overflow-hidden">
                        <a href={`/articles/${article.slug}`} aria-label={article.title}>
                          <img
                            src={article.coverImage || newsImages[1]}
                            width="640"
                            height="480"
                            srcSet={getNewsImageSrcSet(article, idx)}
                            sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                            alt={article.id.startsWith("mock-") ? "تصویر نمونه از محصولات پسته ایرانی" : article.title}
                            title={article.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                            loading={idx === 0 ? "eager" : "lazy"}
                            fetchPriority={idx === 0 ? "high" : "auto"}
                            decoding="async"
                          />
                        </a>
                        <div className="absolute top-3 right-3">
                          <span className="text-xs bg-white/90 backdrop-blur-sm text-foreground-700 rounded-full px-2.5 py-1 font-medium">
                            {article.category}
                          </span>
                        </div>
                      </div>
                      <div className="p-4 md:p-5 flex-1 flex flex-col">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs text-foreground-400">{article.date}</span>
                          <span className="text-xs text-foreground-300">{article.source}</span>
                        </div>
                        <h2 className="text-sm md:text-base font-bold text-foreground-950 mb-2 leading-[1.5] group-hover:text-primary-600 transition-colors">
                          <a href={`/articles/${article.slug}`}>{article.title}</a>
                        </h2>
                        <p className="text-xs md:text-sm text-foreground-500 leading-[1.9] font-light flex-1">
                          {article.summary}
                        </p>
                        {article.relatedTypes.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-4 pt-3 border-t border-background-100">
                            {article.relatedTypes.map((typeKey) => {
                              const typeData = pistachioTypes[typeKey as keyof typeof pistachioTypes];
                              if (!typeData) return null;
                              return (
                                <a
                                  key={typeKey}
                                  href={`/${typeData.slug}`}
                                  className="text-xs text-primary-600 hover:text-primary-700 font-medium cursor-pointer whitespace-nowrap"
                                >
                                  {typeData.name}
                                </a>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </article>
                  </ScrollReveal>
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <ScrollReveal delay={300}>
                <nav aria-label="صفحه‌بندی" className="mt-10 md:mt-14 flex justify-center">
                  <div className="flex items-center gap-1.5 bg-white rounded-full border border-background-200/70 p-1">
                    <button
                      onClick={() => handlePageChange(safePage - 1)}
                      disabled={safePage <= 1}
                      className="w-9 h-9 rounded-full flex items-center justify-center text-foreground-400 hover:text-primary-600 hover:bg-primary-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
                      aria-label="صفحه قبل"
                    >
                      <i className="ri-arrow-right-s-line w-5 h-5 flex items-center justify-center"></i>
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                      <button
                        key={p}
                        onClick={() => handlePageChange(p)}
                        className={`w-9 h-9 rounded-full text-sm font-semibold transition-all duration-200 cursor-pointer whitespace-nowrap ${
                          safePage === p ? "bg-primary-500 text-white" : "text-foreground-500 hover:bg-primary-50 hover:text-primary-600"
                        }`}
                        aria-label={`صفحه ${p}`}
                        aria-current={safePage === p ? "page" : undefined}
                      >
                        {p}
                      </button>
                    ))}
                    <button
                      onClick={() => handlePageChange(safePage + 1)}
                      disabled={safePage >= totalPages}
                      className="w-9 h-9 rounded-full flex items-center justify-center text-foreground-400 hover:text-primary-600 hover:bg-primary-50 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
                      aria-label="صفحه بعد"
                    >
                      <i className="ri-arrow-left-s-line w-5 h-5 flex items-center justify-center"></i>
                    </button>
                  </div>
                </nav>
              </ScrollReveal>
            )}

            <ScrollReveal delay={400}>
              <RelatedContentLinks links={relatedLinks} variant="light" />
            </ScrollReveal>
          </div>
        </section>
      </main>
    </>
  );
}