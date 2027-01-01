import { useCallback, useEffect, useState, type ReactNode } from "react";
import FloatingWhatsApp from "@/components/FloatingWhatsApp";
import { supabase } from "@/lib/supabase";
import {
  DEFAULT_SITE_DESIGN,
  SiteDesignContext,
  applySiteDesignToDocument,
  normalizeSiteDesign,
  type SiteDesignSettings,
} from "@/lib/site-design";

const SETTING_KEY = "site_design";

export default function SiteDesignRuntime({ children }: { children: ReactNode }) {
  const [design, setDesign] = useState<SiteDesignSettings>(DEFAULT_SITE_DESIGN);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    const { data, error } = await supabase
      .from("site_settings")
      .select("setting_value")
      .eq("setting_key", SETTING_KEY)
      .eq("is_public", true)
      .maybeSingle();

    if (error) {
      console.error("Loading public site design failed", error);
      setLoading(false);
      return;
    }

    const next = normalizeSiteDesign(data?.setting_value ?? DEFAULT_SITE_DESIGN);
    setDesign(next);
    applySiteDesignToDocument(next);
    setLoading(false);
  }, []);

  useEffect(() => {
    applySiteDesignToDocument(DEFAULT_SITE_DESIGN);
    void reload();
  }, [reload]);

  useEffect(() => {
    const trackWhatsAppClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href*="wa.me/"]') : null;
      if (!target) return;
      const params = {
        link_url: target.href,
        link_text: (target.innerText || target.getAttribute("aria-label") || "WhatsApp").trim().slice(0, 100),
        cta_type: target.dataset.ctaType || "whatsapp_link",
        page_path: window.location.pathname,
        page_title: document.title,
        language: document.documentElement.lang || "unknown",
      };
      const analyticsWindow = window as Window & { gtag?: (...args: unknown[]) => void; dataLayer?: unknown[] };
      if (typeof analyticsWindow.gtag === "function") {
        analyticsWindow.gtag("event", "whatsapp_click", params);
      } else {
        analyticsWindow.dataLayer = analyticsWindow.dataLayer || [];
        analyticsWindow.dataLayer.push({ event: "whatsapp_click", ...params });
      }
    };
    document.addEventListener("click", trackWhatsAppClick, true);
    return () => document.removeEventListener("click", trackWhatsAppClick, true);
  }, []);

  useEffect(() => {
    const handleUpdate = (event: Event) => {
      const next = normalizeSiteDesign(
        (event as CustomEvent<SiteDesignSettings>).detail,
      );
      setDesign(next);
      applySiteDesignToDocument(next);
    };

    window.addEventListener("site-design-updated", handleUpdate);
    return () => window.removeEventListener("site-design-updated", handleUpdate);
  }, []);

  return (
    <SiteDesignContext.Provider value={{ design, loading, reload }}>
      {children}
      <FloatingWhatsApp />
    </SiteDesignContext.Provider>
  );
}
