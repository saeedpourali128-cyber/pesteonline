import { MessageCircle } from "lucide-react";

const COPY = {
  fa: { label: "استعلام و نمونه", message: "سلام، از طریق وب‌سایت Peste Online با شما آشنا شدم. لطفاً برای تأمین عمده پسته ایرانی، اطلاعات محصولات، مشخصات، قیمت و امکان دریافت نمونه را ارسال کنید.\nمحصول موردنظر:\nمقدار:\nکشور مقصد:" },
  en: { label: "Wholesale inquiry", message: "Hello, I found Peste Online through your website. Please share your wholesale pistachio range, specifications, quotation and sample options.\nProduct:\nQuantity:\nDestination country:" },
  ar: { label: "استفسار وعينة", message: "مرحباً، تعرفت على Peste Online من خلال موقعكم. يرجى إرسال المنتجات المتاحة بالجملة والمواصفات والأسعار وإمكانية الحصول على عينة.\nالمنتج:\nالكمية:\nبلد الوجهة:" },
  ru: { label: "Запрос цены и образца", message: "Здравствуйте! Я нашёл Peste Online через ваш сайт. Пришлите, пожалуйста, ассортимент фисташек оптом, спецификации, цены и условия получения образца.\nПродукт:\nКоличество:\nСтрана назначения:" },
  zh: { label: "批发询价与样品", message: "您好，我通过贵公司网站了解到 Peste Online。请发送伊朗开心果批发产品、规格、报价及样品申请方式。\n产品：\n数量：\n目的国家：" },
} as const;

function currentLanguage() {
  const segment = window.location.pathname.split("/").filter(Boolean)[0];
  return segment === "en" || segment === "ar" || segment === "ru" || segment === "zh" ? segment : "fa";
}

export default function FloatingWhatsApp() {
  if (typeof window !== "undefined" && window.location.pathname.startsWith("/admin")) return null;
  const language = typeof window === "undefined" ? "fa" : currentLanguage();
  const copy = COPY[language];
  const href = "https://wa.me/989300299373?text=" + encodeURIComponent(copy.message);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-cta-type="floating-whatsapp"
      aria-label={copy.label}
      title={copy.label}
      className="fixed bottom-5 right-4 z-[70] inline-flex min-h-14 items-center gap-2 rounded-full bg-[#1fa968] px-4 py-3 text-sm font-black text-white shadow-[0_8px_28px_rgba(0,0,0,.22)] transition hover:bg-[#168653] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#176341] sm:bottom-7 sm:right-7"
    >
      <MessageCircle size={22} aria-hidden="true" />
      <span className="hidden sm:inline">{copy.label}</span>
    </a>
  );
}
